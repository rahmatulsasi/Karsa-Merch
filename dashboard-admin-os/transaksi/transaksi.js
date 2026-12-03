// Pengaturan dasar sesi, format, toast, modal, dan paginasi (Terhubung dengan transaksi PJBL)
const KEY_SESI = "admin_os_v3_session";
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

function formatAngka(n) {
    return (Number(n) || 0).toLocaleString("id-ID");
}

function formatRupiah(n) {
    const num = Number(n) || 0;
    return (num < 0 ? "-Rp " : "Rp ") + Math.abs(num).toLocaleString("id-ID");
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
    const wadah = document.getElementById("paginasiTransaksi");
    const info = document.getElementById("infoTransaksi");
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
        tampilkanTransaksi();
    });
    for (let i = 1; i <= totalHal; i++) {
        tambahBtn(i, i === halamanSekarang, false, function () {
            halamanSekarang = i;
            tampilkanTransaksi();
        });
    }
    tambahBtn("Berikutnya", false, halamanSekarang >= totalHal, function () {
        halamanSekarang++;
        tampilkanTransaksi();
    });
}

function bukaDetail(judul, daftar) {
    document.getElementById("detailTitle").textContent = judul;
    const body = document.getElementById("detailBody");
    body.innerHTML = "";
    daftar.forEach(function (d) {
        const row = document.createElement("div");
        row.className = "detail-item";
        row.innerHTML = "<strong>" + KarsaBridge.escapeHtml(d.label) + "</strong><span>" + KarsaBridge.escapeHtml(d.nilai) + "</span>";
        body.appendChild(row);
    });
    document.getElementById("detailModal").classList.add("show");
}

function tutupDetail() {
    document.getElementById("detailModal").classList.remove("show");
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
    if (window.KarsaBridge) KarsaBridge.injectCommonNav("transaksi");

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

    document.getElementById("btnTutupDetail").onclick = tutupDetail;
    document.getElementById("btnOkDetail").onclick = tutupDetail;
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
            tutupDetail();
            tutupKonfirmasi();
        }
    });
    updateTampilanSesi();
}

// Fitur Kelola Transaksi (Terhubung ke karsa_all_orders)
function hitungKPI(semua) {
    let jSukses = 0, tSukses = 0, jTunggu = 0, tTunggu = 0, jRefund = 0, tRefund = 0;
    semua.forEach(function (o) {
        const total = Number(o.total) || 0;
        if (o.statusTransaksi === "Selesai") {
            jSukses++;
            tSukses += total;
        } else if (o.statusTransaksi === "Menunggu") {
            jTunggu++;
            tTunggu += total;
        } else if (o.statusTransaksi === "Refund") {
            jRefund++;
            tRefund += total;
        }
    });
    document.getElementById("kpiTxSukses").textContent = formatAngka(jSukses) + " Transaksi";
    document.getElementById("badgeTxSukses").textContent = formatRupiah(tSukses);
    document.getElementById("kpiTxMenunggu").textContent = formatAngka(jTunggu) + " Transaksi";
    document.getElementById("badgeTxMenunggu").textContent = formatRupiah(tTunggu);
    document.getElementById("kpiTxRefund").textContent = formatAngka(jRefund) + " Kasus";
    document.getElementById("badgeTxRefund").textContent = formatRupiah(tRefund);
}

function muatOpsiFilterMetode() {
    const sel = document.getElementById("filterMetodeTransaksi");
    if (!sel) return;
    sel.innerHTML =
        '<option value="semua">Metode: Semua</option>' +
        '<option value="QRIS">Metode: QRIS</option>' +
        '<option value="Virtual Account">Metode: Virtual Account</option>' +
        '<option value="Transfer Bank">Metode: Transfer Bank</option>' +
        '<option value="Bayar di Tempat">Metode: Bayar di Tempat</option>';
}

function tampilkanTransaksi() {
    const tbody = document.getElementById("tbodyTransaksi");
    const barisKosong = document.getElementById("barisKosongTransaksi");
    const semua = KarsaBridge.getAllOrders();
    hitungKPI(semua);

    const cari = document.getElementById("searchTransaksi").value.trim().toLowerCase();
    const tanggal = document.getElementById("filterTanggalTransaksi").value;
    const metode = document.getElementById("filterMetodeTransaksi").value;
    const urut = document.getElementById("sortTransaksi").value;

    const cocok = semua.filter(function (o) {
        const pelanggan = (o.penerima || o.email || "Pelanggan").toLowerCase();
        const matchCari = (o.id || "").toLowerCase().includes(cari) || pelanggan.includes(cari);
        const matchTgl = tanggal === "semua" || (o.waktu || "").includes(tanggal);
        const matchMetode = metode === "semua" || KarsaBridge.normalizeMetode(o.metode) === metode;
        return matchCari && matchTgl && matchMetode;
    });

    if (urut === "total-desc") cocok.sort(function (a, b) { return Number(b.total) - Number(a.total); });
    if (urut === "total-asc") cocok.sort(function (a, b) { return Number(a.total) - Number(b.total); });
    if (urut === "pelanggan-asc") cocok.sort(function (a, b) { return (a.penerima || "").localeCompare(b.penerima || ""); });

    Array.from(tbody.querySelectorAll("tr.data-row")).forEach(function (tr) { tr.remove(); });

    const totalHal = Math.max(1, Math.ceil(cocok.length / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = (halamanSekarang - 1) * dataPerHalaman;
    const akhir = Math.min(mulai + dataPerHalaman, cocok.length);

    for (let i = mulai; i < akhir; i++) {
        const o = cocok[i];
        const st = o.statusTransaksi || "Selesai";
        const pillCls = st === "Selesai" ? "pill-positive" : (st === "Menunggu" ? "pill-warning" : "pill-negative");
        const pelanggan = o.penerima || o.email || "Pelanggan";

        const tr = document.createElement("tr");
        tr.className = "data-row";
        tr.dataset.id = o.id;
        tr.innerHTML =
            '<td class="col-no">' + (i + 1) + "</td>" +
            '<td class="text-left cell-primary num-cell col-id">TX-' + KarsaBridge.escapeHtml(o.id) + "</td>" +
            '<td class="text-left cell-muted num-cell col-waktu">' + KarsaBridge.escapeHtml(o.waktu || "-") + "</td>" +
            '<td class="text-left cell-semibold col-pelanggan">' + KarsaBridge.escapeHtml(pelanggan) + "</td>" +
            '<td class="text-left cell-muted col-metode">' + KarsaBridge.escapeHtml(KarsaBridge.normalizeMetode(o.metode)) + "</td>" +
            '<td class="text-right cell-semibold num-cell col-total">' + formatRupiah(o.total) + "</td>" +
            '<td class="text-center col-status"><span class="status-pill ' + pillCls + '">' + KarsaBridge.escapeHtml(st) + "</span></td>" +
            '<td class="text-right"><div class="action-group">' +
            '  <button type="button" class="btn-outline btn-detail">Detail</button>' +
            (st !== "Refund" ? '  <button type="button" class="btn-outline-danger btn-refund">Refund</button>' : "") +
            "</div></td>";
        tbody.insertBefore(tr, barisKosong);
    }

    if (semua.length === 0) {
        barisKosong.querySelector("td").textContent = "Belum ada transaksi dari toko PJBL Karsa Merch.";
    } else {
        barisKosong.querySelector("td").textContent = "Data transaksi tidak ditemukan.";
    }
    barisKosong.style.display = cocok.length === 0 ? "" : "none";
    buatPaginasi(cocok.length);
}

document.addEventListener("DOMContentLoaded", function () {
    setupUI();
    muatOpsiFilterMetode();

    document.getElementById("searchTransaksi").oninput = function () {
        halamanSekarang = 1;
        tampilkanTransaksi();
    };
    document.getElementById("filterTanggalTransaksi").onchange = function () {
        halamanSekarang = 1;
        tampilkanTransaksi();
    };
    document.getElementById("filterMetodeTransaksi").onchange = function () {
        halamanSekarang = 1;
        tampilkanTransaksi();
    };
    document.getElementById("sortTransaksi").onchange = function () {
        halamanSekarang = 1;
        tampilkanTransaksi();
    };
    document.getElementById("perPageTransaksi").onchange = function () {
        dataPerHalaman = parseInt(this.value, 10) || 5;
        halamanSekarang = 1;
        tampilkanTransaksi();
    };

    document.getElementById("tbodyTransaksi").onclick = function (e) {
        const baris = e.target.closest("tr.data-row");
        if (!baris) return;
        const semua = KarsaBridge.getAllOrders();
        const idx = semua.findIndex(function (o) { return o.id === baris.dataset.id; });
        if (idx === -1) return;
        const o = semua[idx];

        if (e.target.closest(".btn-detail")) {
            bukaDetail("Detail Transaksi TX-" + o.id, [
                { label: "ID Transaksi", nilai: "TX-" + o.id },
                { label: "No. Pesanan", nilai: o.id },
                { label: "Tanggal & Waktu", nilai: o.waktu || "-" },
                { label: "Pelanggan", nilai: (o.penerima || "-") + (o.email ? " (" + o.email + ")" : "") },
                { label: "Metode Pembayaran", nilai: KarsaBridge.normalizeMetode(o.metode) },
                { label: "Subtotal + Ongkir", nilai: formatRupiah(o.subtotal || o.total) + " + " + formatRupiah(o.ongkir || 0) },
                { label: "Total Nominal", nilai: formatRupiah(o.total) },
                { label: "Status Transaksi", nilai: o.statusTransaksi || "Selesai" }
            ]);
        } else if (e.target.closest(".btn-refund")) {
            const id = o.id;
            bukaKonfirmasi("Konfirmasi Refund", "Ajukan status Refund untuk transaksi TX-" + id + " atas nama " + (o.penerima || "Pelanggan") + "?", "Proses Refund", function () {
                semua[idx].statusTransaksi = "Refund";
                semua[idx].pemenuhan = "Ditangguhkan";
                semua[idx].status = "Refund";
                KarsaBridge.saveAllOrders(semua);
                tampilkanTransaksi();
                tampilToast("Transaksi TX-" + id + " diubah ke status Refund.");
            });
        }
    };

    window.addEventListener("storage", function (ev) {
        if (ev.key === "karsa_all_orders" || (ev.key && ev.key.indexOf("karsa_orders_") === 0)) {
            tampilkanTransaksi();
        }
    });

    tampilkanTransaksi();
});
