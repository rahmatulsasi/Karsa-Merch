// Pengaturan dasar sesi, format, toast, modal, dan paginasi (Terhubung dengan pesanan PJBL + catatan manual)
const KEY_SESI = "admin_os_v3_session";
const METODE_BAYAR = ["QRIS", "Virtual Account", "Transfer Bank", "Bayar di Tempat"];
let aksiForm = null;
let aksiKonfirmasi = null;
let dataPerHalaman = 5;
let halamanSekarang = 1;

const ADMIN_EMAIL = "admin@adminos.id";
const ADMIN_PASS = "admin123";

function ambilSesi() {
    try {
        const raw = localStorage.getItem(KEY_SESI);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && parsed.loggedIn === true && String(parsed.email || "").trim().toLowerCase() === ADMIN_EMAIL) {
                return parsed;
            }
        }
    } catch (e) {}
    return { loggedIn: false, nama: "Operator Admin", email: "", id: "#77218" };
}

function simpanSesi(sesi) {
    try {
        localStorage.setItem(KEY_SESI, JSON.stringify(sesi));
    } catch (e) {}
}

function formatRupiah(n) {
    const num = Number(n) || 0;
    return (num < 0 ? "-Rp " : "Rp ") + Math.abs(num).toLocaleString("id-ID");
}

function formatSingkat(n) {
    const num = Number(n) || 0;
    if (num >= 1000000) return "Rp " + (num / 1000000).toFixed(1).replace(".0", "").replace(".", ",") + " jt";
    if (num >= 1000) return "Rp " + Math.round(num / 1000) + " rb";
    return "Rp " + num;
}

function tampilToast(pesan) {
    const wadah = document.getElementById("toastContainer");
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = pesan;
    wadah.appendChild(el);
    setTimeout(function () {
        el.remove();
    }, 3000);
}

function buatPaginasi(totalData) {
    const wadah = document.getElementById("paginasiKeuangan");
    const info = document.getElementById("infoKeuangan");
    const totalHal = Math.max(1, Math.ceil(totalData / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = totalData === 0 ? 0 : (halamanSekarang - 1) * dataPerHalaman + 1;
    const akhir = Math.min(halamanSekarang * dataPerHalaman, totalData);
    info.textContent = totalData === 0
        ? "Menampilkan 0 dari 0 entri"
        : "Menampilkan " + mulai + "–" + akhir + " dari " + totalData + " entri";

    wadah.innerHTML = "";
    function tambahBtn(teks, aktif, mati, klik) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "page-btn" + (aktif ? " active" : "");
        b.textContent = teks;
        b.disabled = mati;
        b.onclick = klik;
        wadah.appendChild(b);
    }

    tambahBtn("Sebelumnya", false, halamanSekarang <= 1, function () {
        halamanSekarang--;
        tampilkanKeuangan();
    });
    for (let i = 1; i <= totalHal; i++) {
        tambahBtn(i, i === halamanSekarang, false, function () {
            halamanSekarang = i;
            tampilkanKeuangan();
        });
    }
    tambahBtn("Berikutnya", false, halamanSekarang >= totalHal, function () {
        halamanSekarang++;
        tampilkanKeuangan();
    });
}

function bukaForm(judul, fields, onSubmit) {
    document.getElementById("formModalTitle").textContent = judul;
    const body = document.getElementById("formModalBody");
    const err = document.getElementById("formModalError");
    err.classList.remove("show");
    body.innerHTML = "";

    fields.forEach(function (f) {
        const grup = document.createElement("div");
        grup.className = "form-group";
        let inputHtml = "";
        if (f.type === "select") {
            const opts = f.options.map(function (o) {
                const val = typeof o === "object" ? o.value : o;
                const lbl = typeof o === "object" ? o.label : o;
                return '<option value="' + KarsaBridge.escapeHtml(val) + '"' + (val === f.value ? " selected" : "") + ">" + KarsaBridge.escapeHtml(lbl) + "</option>";
            }).join("");
            inputHtml = '<select id="' + f.id + '" class="form-control">' + opts + "</select>";
        } else {
            const ph = f.placeholder ? ' placeholder="' + KarsaBridge.escapeHtml(f.placeholder) + '"' : "";
            inputHtml = '<input type="' + (f.type || "text") + '" id="' + f.id + '" class="form-control" value="' + KarsaBridge.escapeHtml(f.value != null ? f.value : "") + '"' + ph + ">";
        }
        grup.innerHTML = '<label for="' + f.id + '">' + f.label + "</label>" + inputHtml;
        body.appendChild(grup);
    });

    aksiForm = function () {
        const vals = {};
        fields.forEach(function (f) {
            vals[f.id] = document.getElementById(f.id).value;
        });
        const pesanErr = onSubmit(vals);
        if (pesanErr) {
            err.textContent = pesanErr;
            err.classList.add("show");
        } else {
            tutupForm();
        }
    };
    document.getElementById("formModal").classList.add("show");
}

function tutupForm() {
    document.getElementById("formModal").classList.remove("show");
    aksiForm = null;
}

function bukaKonfirmasi(judul, pesan, tombolOk, onOk) {
    document.getElementById("confirmTitle").textContent = judul;
    document.getElementById("confirmMessage").textContent = pesan;
    document.getElementById("btnOkConfirm").textContent = tombolOk || "Ya";
    aksiKonfirmasi = onOk;
    document.getElementById("confirmModal").classList.add("show");
}

function tutupKonfirmasi() {
    document.getElementById("confirmModal").classList.remove("show");
    aksiKonfirmasi = null;
}

function updateTampilanSesi() {
    const sesi = ambilSesi();
    document.getElementById("namaOperator").textContent = sesi.nama;
    document.getElementById("idOperator").textContent = "ID: " + sesi.id;
    const modal = document.getElementById("loginModal");
    const btnTutup = document.getElementById("btnTutupLogin");
    modal.classList.toggle("show", !sesi.loggedIn);
    btnTutup.classList.toggle("hidden", !sesi.loggedIn);
    document.body.classList.toggle("login-open", !sesi.loggedIn);
}

function setupUI() {
    if (window.KarsaBridge) KarsaBridge.injectCommonNav("keuangan");

    const panel = document.getElementById("sidebarPanel");
    const overlay = document.getElementById("sidebarOverlay");
    const tutupSidebar = function () {
        panel.classList.remove("open");
        overlay.classList.remove("show");
    };
    document.getElementById("btnMenuMobile").onclick = function () {
        panel.classList.add("open");
        overlay.classList.add("show");
    };
    document.getElementById("btnCloseSidebarMobile").onclick = tutupSidebar;
    overlay.onclick = tutupSidebar;

    document.getElementById("btnTutupFormModal").onclick = tutupForm;
    document.getElementById("btnBatalFormModal").onclick = tutupForm;
    document.getElementById("dynamicModalForm").onsubmit = function (e) {
        e.preventDefault();
        if (aksiForm) aksiForm();
    };

    document.getElementById("btnTutupConfirm").onclick = tutupKonfirmasi;
    document.getElementById("btnBatalConfirm").onclick = tutupKonfirmasi;
    document.getElementById("btnOkConfirm").onclick = function () {
        const fn = aksiKonfirmasi;
        tutupKonfirmasi();
        if (fn) fn();
    };

    document.getElementById("btnBukaLogin").onclick = function () {
        const sesi = ambilSesi();
        document.getElementById("loginEmail").value = sesi.email;
        document.getElementById("loginPassword").value = "";
        document.getElementById("loginFeedback").textContent = "";
        document.getElementById("loginModal").classList.add("show");
    };
    document.getElementById("btnTutupLogin").onclick = function () {
        if (ambilSesi().loggedIn) document.getElementById("loginModal").classList.remove("show");
    };
    document.getElementById("btnLogout").onclick = function () {
        const sesi = ambilSesi();
        bukaKonfirmasi("Keluar dari Sesi", "Yakin ingin keluar dari akun " + sesi.nama + "?", "Keluar", function () {
            sesi.loggedIn = false;
            simpanSesi(sesi);
            updateTampilanSesi();
            tampilToast("Anda telah keluar dari sesi.");
        });
    };
    document.getElementById("btnTogglePassword").onclick = function () {
        const pwd = document.getElementById("loginPassword");
        pwd.type = pwd.type === "password" ? "text" : "password";
        this.textContent = pwd.type === "password" ? "Tampilkan" : "Sembunyikan";
    };
    document.getElementById("formLogin").onsubmit = function (e) {
        e.preventDefault();
        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const pass = document.getElementById("loginPassword").value;
        const fb = document.getElementById("loginFeedback");
        if (!email || !pass) {
            fb.style.color = "#B43C25";
            fb.textContent = "Email dan password wajib diisi.";
            return;
        }
        if (email !== ADMIN_EMAIL || pass !== ADMIN_PASS) {
            fb.style.color = "#B43C25";
            fb.textContent = "Email atau password salah! Hanya akun admin yang dapat masuk.";
            return;
        }
        simpanSesi({ loggedIn: true, nama: "Operator Admin", email: ADMIN_EMAIL, id: "#77218" });
        fb.style.color = "#104E52";
        fb.textContent = "Login berhasil...";
        setTimeout(function () {
            updateTampilanSesi();
            tampilToast("Selamat datang, Operator Admin.");
        }, 300);
    };

    document.addEventListener("keydown", function (e) {
        if (e.key === "Escape") {
            tutupForm();
            tutupKonfirmasi();
        }
    });

    /* Add "+ Tambah Catatan" button in action bar */
    const actionBar = document.querySelector(".action-bar");
    if (actionBar && !document.getElementById("btnTambahKeuangan")) {
        const right = document.createElement("div");
        right.className = "right-actions";
        right.innerHTML = '<button type="button" id="btnTambahKeuangan" class="btn-primary">+ Tambah Catatan</button>';
        actionBar.appendChild(right);
        document.getElementById("btnTambahKeuangan").onclick = function () {
            bukaForm("Tambah Catatan Keuangan Manual", [
                { id: "f_deskripsi", label: "Deskripsi", placeholder: "Contoh: Pembelian Bahan Sablon / Biaya Operasional" },
                { id: "f_kategori", label: "Kategori", type: "select", value: "Pengeluaran", options: ["Pemasukan", "Pengeluaran"] },
                { id: "f_metode", label: "Metode Pembayaran", type: "select", value: "Transfer Bank", options: METODE_BAYAR },
                { id: "f_jumlah", label: "Jumlah (Rp)", type: "number", placeholder: "Contoh: 250000" },
                { id: "f_periode", label: "Periode", type: "select", value: "hari-ini", options: [
                    { value: "hari-ini", label: "Hari Ini" },
                    { value: "minggu-ini", label: "Minggu Ini" },
                    { value: "bulan-ini", label: "Bulan Ini" }
                ] }
            ], function (vals) {
                const jumlah = parseInt(vals.f_jumlah, 10);
                if (!vals.f_deskripsi.trim()) return "Deskripsi wajib diisi.";
                if (isNaN(jumlah) || jumlah <= 0) return "Jumlah Rupiah harus lebih dari 0.";
                const manual = KarsaBridge.getKeuanganManual();
                const now = new Date();
                const tgl = now.toLocaleDateString("id-ID", { day: "2-digit", month: "short", year: "numeric" }) + ", " +
                            now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });
                manual.unshift({
                    id: "MAN-" + String(Date.now()).slice(-5),
                    tanggal: tgl,
                    deskripsi: vals.f_deskripsi.trim(),
                    kategori: vals.f_kategori,
                    metode: vals.f_metode,
                    jumlah: jumlah,
                    periode: vals.f_periode
                });
                KarsaBridge.saveKeuanganManual(manual);
                halamanSekarang = 1;
                tampilkanKeuangan();
                tampilToast("Catatan keuangan berhasil ditambahkan.");
                return null;
            });
        };
    }

    updateTampilanSesi();
}

function muatOpsiFilterMetode() {
    const sel = document.getElementById("filterMetodeKeuangan");
    if (!sel) return;
    sel.innerHTML =
        '<option value="semua">Metode: Semua</option>' +
        METODE_BAYAR.map(function (m) {
            return '<option value="' + m + '">Metode: ' + m + "</option>";
        }).join("");
}

function gambarGrafik(dataCocok) {
    const box = document.getElementById("chartKeuanganContainer");
    if (dataCocok.length === 0) {
        box.innerHTML = '<div class="chart-empty">Belum ada data transaksi keuangan untuk ditampilkan pada grafik.</div>';
        return;
    }

    const grup = {};
    const urutan = [];
    dataCocok.forEach(function (item) {
        const parts = String(item.tanggal || "").split(" ");
        const tgl = parts.length >= 2 ? parts[0] + " " + parts[1] : (item.tanggal || "Hari ini");
        if (!grup[tgl]) {
            grup[tgl] = { label: tgl, masuk: 0, keluar: 0 };
            urutan.push(tgl);
        }
        const jml = Number(item.jumlah) || 0;
        if (item.kategori === "Pengeluaran") grup[tgl].keluar += jml;
        else grup[tgl].masuk += jml;
    });

    const data = urutan.reverse().map(function (k) { return grup[k]; });
    let maxVal = 100000;
    data.forEach(function (d) {
        if (d.masuk > maxVal) maxVal = d.masuk;
        if (d.keluar > maxVal) maxVal = d.keluar;
    });

    const yTicks = [maxVal, (maxVal * 2) / 3, maxVal / 3, 0];
    let yAxisHtml = '<div class="chart-y-axis">';
    yTicks.forEach(function (val) {
        yAxisHtml += '<span class="chart-y-label">' + formatSingkat(val) + "</span>";
    });
    yAxisHtml += "</div>";

    let barsHtml = '<div class="chart-bars-area">';
    data.forEach(function (d) {
        const pctIn = Math.max(2, Math.round((d.masuk / maxVal) * 100));
        const pctOut = Math.max(2, Math.round((d.keluar / maxVal) * 100));
        barsHtml +=
            '<div class="chart-group">' +
            '  <div class="chart-bar-pair">' +
            '    <div class="chart-bar chart-bar-in" style="height:' + (d.masuk > 0 ? pctIn : 1) + '%;" data-label="' + KarsaBridge.escapeHtml(d.label) + " — Pemasukan: " + formatRupiah(d.masuk) + '"></div>' +
            '    <div class="chart-bar chart-bar-out" style="height:' + (d.keluar > 0 ? pctOut : 1) + '%;" data-label="' + KarsaBridge.escapeHtml(d.label) + " — Pengeluaran: " + formatRupiah(d.keluar) + '"></div>' +
            '  </div>' +
            '  <span class="chart-x-label">' + KarsaBridge.escapeHtml(d.label) + "</span>" +
            "</div>";
    });
    barsHtml += "</div>";

    box.innerHTML = '<div class="chart-grid">' + yAxisHtml + barsHtml + '</div><div id="chartTooltip" class="chart-tooltip"></div>';

    const tip = document.getElementById("chartTooltip");
    box.querySelectorAll(".chart-bar").forEach(function (bar) {
        bar.onmousemove = function (e) {
            const rect = box.getBoundingClientRect();
            tip.textContent = bar.dataset.label;
            tip.style.display = "block";
            tip.style.left = Math.min(e.clientX - rect.left + 12, rect.width - tip.offsetWidth - 8) + "px";
            tip.style.top = Math.max(4, e.clientY - rect.top - 30) + "px";
        };
        bar.onmouseleave = function () {
            tip.style.display = "none";
        };
    });
}

function tampilkanKeuangan() {
    const tbody = document.getElementById("tbodyKeuangan");
    const barisKosong = document.getElementById("barisKosongKeuangan");
    const semua = KarsaBridge.getAllKeuanganRows();

    const cari = document.getElementById("searchKeuangan").value.trim().toLowerCase();
    const periode = document.getElementById("filterPeriodeKeuangan").value;
    const metode = document.getElementById("filterMetodeKeuangan").value;
    const kategori = document.getElementById("filterKategoriKeuangan").value;
    const urut = document.getElementById("sortKeuangan").value;

    let totalMasuk = 0, totalKeluar = 0, jMasuk = 0, jKeluar = 0;
    const cocok = semua.filter(function (item) {
        const matchCari = (item.id || "").toLowerCase().includes(cari) || (item.deskripsi || "").toLowerCase().includes(cari);
        const matchMetode = metode === "semua" || item.metode === metode;
        const matchKat = kategori === "semua" || item.kategori === kategori;
        const matchPeriode = periode === "bulan-ini" ||
            (periode === "minggu-ini" && (item.periode === "minggu-ini" || item.periode === "hari-ini")) ||
            (periode === "hari-ini" && item.periode === "hari-ini");
        if (matchCari && matchMetode && matchKat && matchPeriode) {
            const jml = Number(item.jumlah) || 0;
            if (item.kategori === "Pengeluaran") {
                totalKeluar += jml;
                jKeluar++;
            } else {
                totalMasuk += jml;
                jMasuk++;
            }
            return true;
        }
        return false;
    });

    const laba = totalMasuk - totalKeluar;
    const margin = totalMasuk > 0 ? ((laba / totalMasuk) * 100).toFixed(1).replace(".", ",") : "0";
    document.getElementById("kpiPemasukan").textContent = formatRupiah(totalMasuk);
    document.getElementById("badgePemasukan").textContent = jMasuk + " entri";
    document.getElementById("kpiPengeluaran").textContent = formatRupiah(totalKeluar);
    document.getElementById("badgePengeluaran").textContent = jKeluar + " entri";
    document.getElementById("kpiLabaBersih").textContent = formatRupiah(laba);
    const badgeLaba = document.getElementById("badgeLabaBersih");
    badgeLaba.textContent = laba >= 0 ? "Margin " + margin + "%" : "Defisit";
    badgeLaba.className = "kpi-badge " + (laba >= 0 ? "badge-positive" : "badge-negative");

    gambarGrafik(cocok);

    if (urut === "jumlah-desc") cocok.sort(function (a, b) { return Number(b.jumlah) - Number(a.jumlah); });
    if (urut === "jumlah-asc") cocok.sort(function (a, b) { return Number(a.jumlah) - Number(b.jumlah); });
    if (urut === "deskripsi-asc") cocok.sort(function (a, b) { return (a.deskripsi || "").localeCompare(b.deskripsi || ""); });
    if (urut === "id-asc") cocok.sort(function (a, b) { return (a.id || "").localeCompare(b.id || ""); });

    Array.from(tbody.querySelectorAll("tr.data-row")).forEach(function (tr) { tr.remove(); });

    const totalHal = Math.max(1, Math.ceil(cocok.length / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = (halamanSekarang - 1) * dataPerHalaman;
    const akhir = Math.min(mulai + dataPerHalaman, cocok.length);

    for (let i = mulai; i < akhir; i++) {
        const item = cocok[i];
        const isManual = item.source === "manual";
        const tr = document.createElement("tr");
        tr.className = "data-row";
        tr.dataset.id = item.id;
        tr.dataset.source = item.source;
        tr.innerHTML =
            '<td class="col-no">' + (i + 1) + "</td>" +
            '<td class="text-left cell-primary num-cell col-id">' + KarsaBridge.escapeHtml(item.id) + "</td>" +
            '<td class="text-left cell-muted num-cell col-tanggal">' + KarsaBridge.escapeHtml(item.tanggal || "-") + "</td>" +
            '<td class="text-left cell-semibold col-deskripsi">' + KarsaBridge.escapeHtml(item.deskripsi) + "</td>" +
            '<td class="text-center col-kategori"><span class="status-pill ' + (item.kategori === "Pemasukan" ? "pill-positive" : "pill-negative") + '">' + KarsaBridge.escapeHtml(item.kategori) + "</span></td>" +
            '<td class="text-left cell-muted col-metode">' + KarsaBridge.escapeHtml(item.metode || "-") + "</td>" +
            '<td class="text-right cell-semibold num-cell col-jumlah">' + formatRupiah(item.jumlah) + "</td>" +
            '<td class="text-right"><div class="action-group">' +
            (isManual
                ? '<button type="button" class="btn-outline btn-edit">Edit</button><button type="button" class="btn-outline-danger btn-hapus">Hapus</button>'
                : '<span class="cell-muted" style="font-size:12px;">Otomatis (Toko)</span>') +
            "</div></td>";
        tbody.insertBefore(tr, barisKosong);
    }

    if (semua.length === 0) {
        barisKosong.querySelector("td").textContent = "Belum ada transaksi dari toko PJBL atau catatan keuangan manual.";
    } else {
        barisKosong.querySelector("td").textContent = "Data keuangan tidak ditemukan.";
    }
    barisKosong.style.display = cocok.length === 0 ? "" : "none";
    buatPaginasi(cocok.length);
}

document.addEventListener("DOMContentLoaded", function () {
    setupUI();
    muatOpsiFilterMetode();

    document.getElementById("searchKeuangan").oninput = function () {
        halamanSekarang = 1;
        tampilkanKeuangan();
    };
    document.getElementById("filterPeriodeKeuangan").onchange = function () {
        halamanSekarang = 1;
        tampilkanKeuangan();
    };
    document.getElementById("filterMetodeKeuangan").onchange = function () {
        halamanSekarang = 1;
        tampilkanKeuangan();
    };
    document.getElementById("filterKategoriKeuangan").onchange = function () {
        halamanSekarang = 1;
        tampilkanKeuangan();
    };
    document.getElementById("sortKeuangan").onchange = function () {
        halamanSekarang = 1;
        tampilkanKeuangan();
    };
    document.getElementById("perPageKeuangan").onchange = function () {
        dataPerHalaman = parseInt(this.value, 10) || 5;
        halamanSekarang = 1;
        tampilkanKeuangan();
    };

    document.getElementById("tbodyKeuangan").onclick = function (e) {
        const baris = e.target.closest("tr.data-row");
        if (!baris || baris.dataset.source !== "manual") return;

        const manual = KarsaBridge.getKeuanganManual();
        const idx = manual.findIndex(function (m) { return m.id === baris.dataset.id; });
        if (idx === -1) return;
        const item = manual[idx];

        if (e.target.closest(".btn-edit")) {
            bukaForm("Edit Catatan Keuangan (" + item.id + ")", [
                { id: "f_deskripsi", label: "Deskripsi", value: item.deskripsi },
                { id: "f_kategori", label: "Kategori", type: "select", value: item.kategori, options: ["Pemasukan", "Pengeluaran"] },
                { id: "f_metode", label: "Metode Pembayaran", type: "select", value: item.metode, options: METODE_BAYAR },
                { id: "f_jumlah", label: "Jumlah (Rp)", type: "number", value: item.jumlah },
                { id: "f_periode", label: "Periode", type: "select", value: item.periode, options: [
                    { value: "hari-ini", label: "Hari Ini" },
                    { value: "minggu-ini", label: "Minggu Ini" },
                    { value: "bulan-ini", label: "Bulan Ini" }
                ] }
            ], function (vals) {
                const jumlah = parseInt(vals.f_jumlah, 10);
                if (!vals.f_deskripsi.trim()) return "Deskripsi wajib diisi.";
                if (isNaN(jumlah) || jumlah <= 0) return "Jumlah Rupiah harus lebih dari 0.";
                manual[idx].deskripsi = vals.f_deskripsi.trim();
                manual[idx].kategori = vals.f_kategori;
                manual[idx].metode = vals.f_metode;
                manual[idx].jumlah = jumlah;
                manual[idx].periode = vals.f_periode;
                KarsaBridge.saveKeuanganManual(manual);
                tampilkanKeuangan();
                tampilToast("Catatan " + item.id + " berhasil diperbarui.");
                return null;
            });
        } else if (e.target.closest(".btn-hapus")) {
            const id = item.id;
            bukaKonfirmasi("Hapus Catatan Keuangan", "Hapus catatan " + id + " (" + item.deskripsi + ")?", "Hapus", function () {
                manual.splice(idx, 1);
                KarsaBridge.saveKeuanganManual(manual);
                tampilkanKeuangan();
                tampilToast("Catatan " + id + " telah dihapus.");
            });
        }
    };

    window.addEventListener("storage", function (ev) {
        if (ev.key === "karsa_all_orders" || ev.key === "karsa_keuangan_manual") {
            tampilkanKeuangan();
        }
    });

    tampilkanKeuangan();
});
