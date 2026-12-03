// Pengaturan dasar sesi, format, toast, modal, dan paginasi (Terhubung dengan pesanan PJBL)
const KEY_SESI = "admin_os_v3_session";
let aksiForm = null;
let aksiKonfirmasi = null;
let dataPerHalaman = 5;
let halamanSekarang = 1;
let tabAktif = "semua";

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
    const wadah = document.getElementById("paginasiPesanan");
    const info = document.getElementById("infoPesanan");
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
        tampilkanPesanan();
    });
    for (let i = 1; i <= totalHal; i++) {
        tambahBtn(i, i === halamanSekarang, false, function () {
            halamanSekarang = i;
            tampilkanPesanan();
        });
    }
    tambahBtn("Berikutnya", false, halamanSekarang >= totalHal, function () {
        halamanSekarang++;
        tampilkanPesanan();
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
                return '<option value="' + KarsaBridge.escapeHtml(o) + '"' + (o === f.value ? " selected" : "") + ">" + KarsaBridge.escapeHtml(o) + "</option>";
            }).join("");
            inputHtml = '<select id="' + f.id + '" class="form-control">' + opts + "</select>";
        } else {
            inputHtml = '<input type="' + (f.type || "text") + '" id="' + f.id + '" class="form-control" value="' + KarsaBridge.escapeHtml(f.value != null ? f.value : "") + '">';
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
    if (window.KarsaBridge) KarsaBridge.injectCommonNav("pesanan");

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
            tutupDetail();
            tutupForm();
            tutupKonfirmasi();
        }
    });
    updateTampilanSesi();
}

// Fitur Kelola Pesanan (Terhubung ke karsa_all_orders)
function hitungBadgeTab(semua) {
    let cPenuh = 0, cKirim = 0, cBayar = 0, cSelesai = 0;
    semua.forEach(function (o) {
        if (o.pemenuhan === "Belum Diproses") cPenuh++;
        if (o.pemenuhan === "Sedang Dikirim") cKirim++;
        if (o.pembayaran === "Belum Bayar") cBayar++;
        if (o.pemenuhan === "Selesai") cSelesai++;
    });
    document.getElementById("countSemua").textContent = semua.length;
    document.getElementById("countPemenuhan").textContent = cPenuh;
    document.getElementById("countPengiriman").textContent = cKirim;
    document.getElementById("countPembayaran").textContent = cBayar;
    document.getElementById("countSelesai").textContent = cSelesai;
}

function tampilkanPesanan() {
    const tbody = document.getElementById("tbodyPesanan");
    const barisKosong = document.getElementById("barisKosongPesanan");
    const semua = KarsaBridge.getAllOrders();
    hitungBadgeTab(semua);

    const cari = document.getElementById("searchPesanan").value.trim().toLowerCase();
    const bayar = document.getElementById("filterPembayaranPesanan").value;
    const urut = document.getElementById("sortPesanan").value;

    const cocok = semua.filter(function (o) {
        const namaPlg = (o.penerima || o.email || "Pelanggan").toLowerCase();
        const matchCari = namaPlg.includes(cari) || (o.id || "").toLowerCase().includes(cari);
        const matchBayar = bayar === "semua" || o.pembayaran === bayar;
        const matchTab = tabAktif === "semua" ||
                         (tabAktif === "Belum Bayar" ? o.pembayaran === "Belum Bayar" : o.pemenuhan === tabAktif);
        return matchCari && matchBayar && matchTab;
    });

    if (urut === "tagihan-desc") cocok.sort(function (a, b) { return Number(b.total) - Number(a.total); });
    if (urut === "tagihan-asc") cocok.sort(function (a, b) { return Number(a.total) - Number(b.total); });
    if (urut === "pelanggan-asc") cocok.sort(function (a, b) { return (a.penerima || "").localeCompare(b.penerima || ""); });
    if (urut === "invoice-asc") cocok.sort(function (a, b) { return (a.id || "").localeCompare(b.id || ""); });

    Array.from(tbody.querySelectorAll("tr.data-row")).forEach(function (tr) { tr.remove(); });

    const totalHal = Math.max(1, Math.ceil(cocok.length / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = (halamanSekarang - 1) * dataPerHalaman;
    const akhir = Math.min(mulai + dataPerHalaman, cocok.length);

    for (let i = mulai; i < akhir; i++) {
        const o = cocok[i];
        const pelanggan = o.penerima || o.email || "Pelanggan";
        const pillBayar = o.pembayaran === "Sudah Bayar" ? "pill-positive" : "pill-warning";
        const pillPenuh = o.pemenuhan === "Selesai" ? "pill-positive" :
                          o.pemenuhan === "Ditangguhkan" ? "pill-negative" : "pill-muted";

        const tr = document.createElement("tr");
        tr.className = "data-row";
        tr.dataset.invoice = o.id;
        tr.innerHTML =
            '<td class="col-no">' + (i + 1) + "</td>" +
            '<td class="text-left cell-primary num-cell col-invoice">' + KarsaBridge.escapeHtml(o.id) + "</td>" +
            '<td class="text-left cell-semibold col-pelanggan">' + KarsaBridge.escapeHtml(pelanggan) + "</td>" +
            '<td class="text-center col-pembayaran"><span class="status-pill ' + pillBayar + '">' + KarsaBridge.escapeHtml(o.pembayaran) + "</span></td>" +
            '<td class="text-center col-pemenuhan"><span class="status-pill ' + pillPenuh + '">' + KarsaBridge.escapeHtml(o.pemenuhan) + "</span></td>" +
            '<td class="text-right cell-semibold num-cell col-tagihan">' + formatRupiah(o.total) + "</td>" +
            '<td class="text-right"><div class="action-group">' +
            '  <button type="button" class="btn-outline btn-detail">Detail</button>' +
            '  <button type="button" class="btn-outline btn-edit">Update</button>' +
            '  <button type="button" class="btn-outline-danger btn-hapus">Hapus</button>' +
            "</div></td>";
        tbody.insertBefore(tr, barisKosong);
    }

    if (semua.length === 0) {
        barisKosong.querySelector("td").textContent = "Belum ada pesanan masuk dari toko PJBL Karsa Merch.";
    } else {
        barisKosong.querySelector("td").textContent = "Pesanan tidak ditemukan.";
    }
    barisKosong.style.display = cocok.length === 0 ? "" : "none";
    buatPaginasi(cocok.length);
}

document.addEventListener("DOMContentLoaded", function () {
    setupUI();

    const tabs = document.querySelectorAll("#pesananTabs .tab-item");
    tabs.forEach(function (tab) {
        tab.onclick = function () {
            tabs.forEach(function (t) { t.classList.remove("active"); });
            tab.classList.add("active");
            tabAktif = tab.dataset.tab;
            halamanSekarang = 1;
            tampilkanPesanan();
        };
    });

    document.getElementById("searchPesanan").oninput = function () {
        halamanSekarang = 1;
        tampilkanPesanan();
    };
    document.getElementById("filterPembayaranPesanan").onchange = function () {
        halamanSekarang = 1;
        tampilkanPesanan();
    };
    document.getElementById("sortPesanan").onchange = function () {
        halamanSekarang = 1;
        tampilkanPesanan();
    };
    document.getElementById("perPagePesanan").onchange = function () {
        dataPerHalaman = parseInt(this.value, 10) || 5;
        halamanSekarang = 1;
        tampilkanPesanan();
    };

    document.getElementById("btnUbahStatusMassal").onclick = function () {
        const semua = KarsaBridge.getAllOrders();
        const belum = semua.filter(function (o) { return o.pemenuhan === "Belum Diproses"; });
        if (belum.length === 0) {
            tampilToast("Tidak ada pesanan berstatus Belum Diproses.");
            return;
        }
        bukaKonfirmasi("Ubah Status Massal", "Perbarui " + belum.length + " pesanan Belum Diproses menjadi Sedang Dikirim?", "Perbarui Semua", function () {
            semua.forEach(function (o) {
                if (o.pemenuhan === "Belum Diproses") {
                    o.pemenuhan = "Sedang Dikirim";
                    o.status = KarsaBridge.mapPemenuhanToCustomerStatus(o.pemenuhan, o.pembayaran);
                }
            });
            KarsaBridge.saveAllOrders(semua);
            tampilkanPesanan();
            tampilToast(belum.length + " pesanan diperbarui menjadi Sedang Dikirim & tersinkron ke pelanggan.");
        });
    };

    document.getElementById("tbodyPesanan").onclick = function (e) {
        const baris = e.target.closest("tr.data-row");
        if (!baris) return;
        const semua = KarsaBridge.getAllOrders();
        const idx = semua.findIndex(function (o) { return o.id === baris.dataset.invoice; });
        if (idx === -1) return;
        const o = semua[idx];

        if (e.target.closest(".btn-detail")) {
            const daftarItem = (Array.isArray(o.items) && o.items.length > 0)
                ? o.items.map(function (it) {
                    let line = (it.nama || "Produk") + " x" + (it.qty || 1) + " (" + formatRupiah((Number(it.harga) || 0) * (Number(it.qty) || 1)) + ")";
                    if (it.modeCetak) line += " [" + it.modeCetak + "]";
                    if (it.catatan) line += " - " + it.catatan;
                    if (it.fileDesain) line += " (File: " + it.fileDesain + ")";
                    return line;
                }).join("; ")
                : "-";

            bukaDetail("Detail Pesanan " + o.id, [
                { label: "No. Invoice", nilai: o.id },
                { label: "Waktu Order", nilai: o.waktu || "-" },
                { label: "Nama Pelanggan", nilai: (o.penerima || "-") + (o.email ? " (" + o.email + ")" : "") },
                { label: "Alamat & Pengiriman", nilai: (o.pengiriman || "-") + " — " + (o.alamat || "-") },
                { label: "Produk Dipesan", nilai: daftarItem },
                { label: "Metode Pembayaran", nilai: o.metode || "-" },
                { label: "Status Pembayaran", nilai: o.pembayaran },
                { label: "Status Pemenuhan", nilai: o.pemenuhan },
                { label: "Total Tagihan", nilai: formatRupiah(o.total) }
            ]);
        } else if (e.target.closest(".btn-edit")) {
            bukaForm("Update Pesanan (" + o.id + ")", [
                { id: "f_pelanggan", label: "Nama Pelanggan", value: o.penerima || "" },
                { id: "f_pembayaran", label: "Status Pembayaran", type: "select", value: o.pembayaran, options: ["Sudah Bayar", "Belum Bayar"] },
                { id: "f_pemenuhan", label: "Status Pemenuhan", type: "select", value: o.pemenuhan, options: ["Belum Diproses", "Sedang Dikirim", "Ditangguhkan", "Selesai"] },
                { id: "f_tagihan", label: "Total Tagihan (Rp)", type: "number", value: o.total }
            ], function (vals) {
                const tagihan = parseInt(vals.f_tagihan, 10);
                if (!vals.f_pelanggan.trim()) return "Nama pelanggan wajib diisi.";
                if (isNaN(tagihan) || tagihan <= 0) return "Total tagihan harus lebih dari 0.";
                semua[idx].penerima = vals.f_pelanggan.trim();
                semua[idx].pembayaran = vals.f_pembayaran;
                semua[idx].pemenuhan = vals.f_pemenuhan;
                semua[idx].total = tagihan;
                semua[idx].status = KarsaBridge.mapPemenuhanToCustomerStatus(vals.f_pemenuhan, vals.f_pembayaran);
                if (semua[idx].statusTransaksi !== "Refund") {
                    semua[idx].statusTransaksi = vals.f_pembayaran === "Sudah Bayar" ? "Selesai" : "Menunggu";
                }
                KarsaBridge.saveAllOrders(semua);
                tampilkanPesanan();
                tampilToast("Pesanan " + o.id + " diperbarui & tersinkron ke pelanggan.");
                return null;
            });
        } else if (e.target.closest(".btn-hapus")) {
            const inv = o.id;
            bukaKonfirmasi("Hapus Pesanan", "Hapus pesanan " + inv + " atas nama " + (o.penerima || "Pelanggan") + "?", "Hapus", function () {
                semua.splice(idx, 1);
                KarsaBridge.saveAllOrders(semua);
                tampilkanPesanan();
                tampilToast("Pesanan " + inv + " telah dihapus.");
            });
        }
    };

    window.addEventListener("storage", function (ev) {
        if (ev.key === "karsa_all_orders" || (ev.key && ev.key.indexOf("karsa_orders_") === 0)) {
            tampilkanPesanan();
        }
    });

    tampilkanPesanan();
});
