// Pengaturan dasar sesi, toast, modal, dan paginasi (Terhubung dengan karsa_users PJBL)
const KEY_SESI = "admin_os_v3_session";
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
    const wadah = document.getElementById("paginasiPelanggan");
    const info = document.getElementById("infoPelanggan");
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
        tampilkanPelanggan();
    });
    for (let i = 1; i <= totalHal; i++) {
        tambahBtn(i, i === halamanSekarang, false, function () {
            halamanSekarang = i;
            tampilkanPelanggan();
        });
    }
    tambahBtn("Berikutnya", false, halamanSekarang >= totalHal, function () {
        halamanSekarang++;
        tampilkanPelanggan();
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
            inputHtml = '<input type="' + (f.type || "text") + '" id="' + f.id + '" class="form-control" value="' + KarsaBridge.escapeHtml(f.value || "") + '">';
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
    if (window.KarsaBridge) KarsaBridge.injectCommonNav("pelanggan");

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

// Fitur Akun Pelanggan (Terhubung ke karsa_users)
function tampilkanPelanggan() {
    const tbody = document.getElementById("tbodyPelanggan");
    const barisKosong = document.getElementById("barisKosongPelanggan");
    const semua = KarsaBridge.getUsers();
    const cari = document.getElementById("searchPelanggan").value.trim().toLowerCase();
    const status = document.getElementById("filterStatusPelanggan").value;
    const urut = document.getElementById("sortPelanggan").value;

    const cocok = semua.filter(function (u) {
        const matchCari = (u.nama || "").toLowerCase().includes(cari) ||
                          (u.email || "").toLowerCase().includes(cari) ||
                          (u.id || "").toLowerCase().includes(cari);
        const matchStatus = status === "semua" || (u.status || "Aktif") === status;
        return matchCari && matchStatus;
    });

    if (urut === "nama-asc") cocok.sort(function (a, b) { return (a.nama || "").localeCompare(b.nama || ""); });
    if (urut === "nama-desc") cocok.sort(function (a, b) { return (b.nama || "").localeCompare(a.nama || ""); });
    if (urut === "id-asc") cocok.sort(function (a, b) { return (a.id || "").localeCompare(b.id || ""); });

    Array.from(tbody.querySelectorAll("tr.data-row")).forEach(function (tr) { tr.remove(); });

    const totalHal = Math.max(1, Math.ceil(cocok.length / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = (halamanSekarang - 1) * dataPerHalaman;
    const akhir = Math.min(mulai + dataPerHalaman, cocok.length);

    for (let i = mulai; i < akhir; i++) {
        const u = cocok[i];
        const st = u.status || "Aktif";
        const tr = document.createElement("tr");
        tr.className = "data-row";
        tr.dataset.email = u.email || "";
        tr.innerHTML =
            '<td class="col-no">' + (i + 1) + "</td>" +
            '<td class="text-left cell-primary num-cell col-id">' + KarsaBridge.escapeHtml(u.id || "-") + "</td>" +
            '<td class="text-left cell-semibold col-nama">' + KarsaBridge.escapeHtml(u.nama || "-") + "</td>" +
            '<td class="text-left cell-muted col-email">' + KarsaBridge.escapeHtml(u.email || "-") + "</td>" +
            '<td class="text-left cell-muted num-cell col-telepon">' + KarsaBridge.escapeHtml(u.telp || "-") + "</td>" +
            '<td class="text-center col-status"><span class="status-pill ' + (st === "Aktif" ? "pill-positive" : "pill-dark") + '">' + KarsaBridge.escapeHtml(st) + "</span></td>" +
            '<td class="text-right"><div class="action-group">' +
            '  <button type="button" class="btn-outline btn-lihat">Lihat</button>' +
            '  <button type="button" class="btn-outline btn-edit">Edit</button>' +
            '  <button type="button" class="btn-outline btn-toggle">' + (st === "Aktif" ? "Nonaktifkan" : "Aktifkan") + "</button>" +
            '  <button type="button" class="btn-outline-danger btn-hapus">Hapus</button>' +
            "</div></td>";
        tbody.insertBefore(tr, barisKosong);
    }

    if (semua.length === 0) {
        barisKosong.querySelector("td").textContent = "Belum ada pelanggan terdaftar dari toko PJBL Karsa Merch.";
    } else {
        barisKosong.querySelector("td").textContent = "Data pelanggan tidak ditemukan.";
    }
    barisKosong.style.display = cocok.length === 0 ? "" : "none";
    buatPaginasi(cocok.length);
}

document.addEventListener("DOMContentLoaded", function () {
    setupUI();

    document.getElementById("searchPelanggan").oninput = function () {
        halamanSekarang = 1;
        tampilkanPelanggan();
    };
    document.getElementById("filterStatusPelanggan").onchange = function () {
        halamanSekarang = 1;
        tampilkanPelanggan();
    };
    document.getElementById("sortPelanggan").onchange = function () {
        halamanSekarang = 1;
        tampilkanPelanggan();
    };
    document.getElementById("perPagePelanggan").onchange = function () {
        dataPerHalaman = parseInt(this.value, 10) || 5;
        halamanSekarang = 1;
        tampilkanPelanggan();
    };

    document.getElementById("tbodyPelanggan").onclick = function (e) {
        const baris = e.target.closest("tr.data-row");
        if (!baris) return;
        const users = KarsaBridge.getUsers();
        const idx = users.findIndex(function (u) { return (u.email || "").toLowerCase() === (baris.dataset.email || "").toLowerCase(); });
        if (idx === -1) return;
        const u = users[idx];

        if (e.target.closest(".btn-lihat")) {
            const orders = KarsaBridge.getAllOrders().filter(function (o) {
                return (o.email || "").toLowerCase() === (u.email || "").toLowerCase();
            });
            const totalBelanja = orders.reduce(function (acc, o) { return acc + (Number(o.total) || 0); }, 0);
            const alamatFull = [u.alamatLengkap, u.kecamatan, u.kota, u.kodepos].filter(Boolean).join(", ") || "-";
            bukaDetail("Detail Akun Pelanggan", [
                { label: "ID Pelanggan", nilai: u.id || "-" },
                { label: "Nama Pelanggan", nilai: u.nama || "-" },
                { label: "Alamat Email", nilai: u.email || "-" },
                { label: "Nomor Telepon", nilai: u.telp || "-" },
                { label: "Alamat Lengkap", nilai: alamatFull },
                { label: "Total Pesanan", nilai: orders.length + " pesanan (" + formatRupiah(totalBelanja) + ")" },
                { label: "Status Akun", nilai: u.status || "Aktif" }
            ]);
        } else if (e.target.closest(".btn-edit")) {
            bukaForm("Edit Pelanggan (" + (u.id || "-") + ")", [
                { id: "f_nama", label: "Nama Lengkap", value: u.nama || "" },
                { id: "f_email", label: "Alamat Email", type: "email", value: u.email || "" },
                { id: "f_telepon", label: "Nomor Telepon", value: u.telp || "" },
                { id: "f_kota", label: "Kota", value: u.kota || "" },
                { id: "f_status", label: "Status Akun", type: "select", value: u.status || "Aktif", options: ["Aktif", "Nonaktif"] }
            ], function (vals) {
                if (!vals.f_nama.trim()) return "Nama pelanggan wajib diisi.";
                if (!vals.f_email.includes("@")) return "Format email tidak valid.";
                users[idx].nama = vals.f_nama.trim();
                users[idx].email = vals.f_email.trim().toLowerCase();
                users[idx].telp = vals.f_telepon.trim();
                users[idx].kota = vals.f_kota.trim();
                users[idx].status = vals.f_status;
                KarsaBridge.saveUsers(users);
                tampilkanPelanggan();
                tampilToast("Data pelanggan " + users[idx].nama + " diperbarui.");
                return null;
            });
        } else if (e.target.closest(".btn-toggle")) {
            const baru = (u.status || "Aktif") === "Aktif" ? "Nonaktif" : "Aktif";
            users[idx].status = baru;
            KarsaBridge.saveUsers(users);
            tampilkanPelanggan();
            tampilToast("Status " + u.nama + " diubah menjadi " + baru + ".");
        } else if (e.target.closest(".btn-hapus")) {
            const nama = u.nama;
            bukaKonfirmasi("Hapus Akun Pelanggan", "Yakin ingin menghapus akun " + nama + " (" + u.email + ")?", "Hapus", function () {
                users.splice(idx, 1);
                KarsaBridge.saveUsers(users);
                tampilkanPelanggan();
                tampilToast("Akun " + nama + " telah dihapus.");
            });
        }
    };

    window.addEventListener("storage", function (ev) {
        if (ev.key === "karsa_users") tampilkanPelanggan();
    });

    tampilkanPelanggan();
});
