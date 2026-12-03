// Pengaturan dasar sesi, toast, modal, paginasi, dan manajemen Ulasan Pelanggan (Terhubung ke karsa_ulasan_list PJBL)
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

function renderBintang(rating) {
    const r = Math.max(0, Math.min(5, Number(rating) || 0));
    return "★".repeat(r) + "☆".repeat(5 - r);
}

function buatPaginasi(totalData) {
    const wadah = document.getElementById("paginasiUlasan");
    const info = document.getElementById("infoUlasan");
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
        tampilkanUlasan();
    });
    for (let i = 1; i <= totalHal; i++) {
        tambahBtn(i, i === halamanSekarang, false, function () {
            halamanSekarang = i;
            tampilkanUlasan();
        });
    }
    tambahBtn("Berikutnya", false, halamanSekarang >= totalHal, function () {
        halamanSekarang++;
        tampilkanUlasan();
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
        if (f.type === "textarea") {
            inputHtml = '<textarea id="' + f.id + '" class="form-control" rows="4" placeholder="' + KarsaBridge.escapeHtml(f.placeholder || "") + '">' + KarsaBridge.escapeHtml(f.value || "") + "</textarea>";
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
    if (window.KarsaBridge) KarsaBridge.injectCommonNav("ulasan");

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

function hitungKpiUlasan(semua) {
    const total = semua.length;
    let sumRating = 0;
    let dibalas = 0;
    semua.forEach(function (u) {
        sumRating += Number(u.rating) || 0;
        if (u.balasanAdmin && u.balasanAdmin.trim()) dibalas++;
    });
    const rata = total > 0 ? (sumRating / total).toFixed(1).replace(".", ",") : "0,0";
    const belum = total - dibalas;

    document.getElementById("kpiTotalUlasan").textContent = total + " Ulasan";
    document.getElementById("kpiRataRating").textContent = rata + " / 5";
    document.getElementById("kpiSudahDibalas").textContent = dibalas + " Ulasan";
    document.getElementById("badgeBelumDibalas").textContent = belum + " Belum Dibalas";
}

function tampilkanUlasan() {
    const tbody = document.getElementById("tbodyUlasan");
    const barisKosong = document.getElementById("barisKosongUlasan");
    const semua = KarsaBridge.getUlasan();
    hitungKpiUlasan(semua);

    const cari = document.getElementById("searchUlasan").value.trim().toLowerCase();
    const filterRating = document.getElementById("filterRatingUlasan").value;
    const urut = document.getElementById("sortUlasan").value;

    const cocok = semua.filter(function (u) {
        const matchCari = (u.nama || "").toLowerCase().includes(cari) ||
                          (u.teks || "").toLowerCase().includes(cari) ||
                          (u.email || "").toLowerCase().includes(cari);
        const matchRating = filterRating === "semua" || String(u.rating) === filterRating;
        return matchCari && matchRating;
    });

    if (urut === "rating-desc") cocok.sort(function (a, b) { return (Number(b.rating) || 0) - (Number(a.rating) || 0); });
    if (urut === "rating-asc") cocok.sort(function (a, b) { return (Number(a.rating) || 0) - (Number(b.rating) || 0); });

    Array.from(tbody.querySelectorAll("tr.data-row")).forEach(function (tr) { tr.remove(); });

    const totalHal = Math.max(1, Math.ceil(cocok.length / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = (halamanSekarang - 1) * dataPerHalaman;
    const akhir = Math.min(mulai + dataPerHalaman, cocok.length);

    for (let i = mulai; i < akhir; i++) {
        const u = cocok[i];
        const sudahBalas = Boolean(u.balasanAdmin && u.balasanAdmin.trim());
        const tr = document.createElement("tr");
        tr.className = "data-row";
        tr.dataset.id = u.id;
        tr.innerHTML =
            '<td class="col-no">' + (i + 1) + "</td>" +
            '<td class="text-left cell-muted num-cell">' + KarsaBridge.escapeHtml(u.waktu || "-") + "</td>" +
            '<td class="text-left cell-semibold">' + KarsaBridge.escapeHtml(u.nama || "Pelanggan") +
            (u.email ? '<div class="cell-muted" style="font-size:11px;font-weight:400;">' + KarsaBridge.escapeHtml(u.email) + "</div>" : "") + "</td>" +
            '<td class="text-center"><span class="rating-stars" title="' + (Number(u.rating) || 0) + ' dari 5">' + renderBintang(u.rating) + "</span></td>" +
            '<td class="text-left ulasan-preview">' + KarsaBridge.escapeHtml(u.teks || "-") +
            (sudahBalas ? '<div><span class="balasan-badge">Balasan: ' + KarsaBridge.escapeHtml(u.balasanAdmin) + "</span></div>" : "") + "</td>" +
            '<td class="text-center"><span class="status-pill ' + (sudahBalas ? "pill-positive" : "pill-warning") + '">' + (sudahBalas ? "Sudah Dibalas" : "Belum Dibalas") + "</span></td>" +
            '<td class="text-right"><div class="action-group">' +
            '  <button type="button" class="btn-outline btn-detail">Detail</button>' +
            '  <button type="button" class="btn-outline btn-balas">' + (sudahBalas ? "Edit Balasan" : "Balas") + "</button>" +
            '  <button type="button" class="btn-outline-danger btn-hapus">Hapus</button>' +
            "</div></td>";
        tbody.insertBefore(tr, barisKosong);
    }

    if (semua.length === 0) {
        barisKosong.querySelector("td").textContent = "Belum ada ulasan dari pelanggan di toko PJBL Karsa Merch.";
    } else {
        barisKosong.querySelector("td").textContent = "Ulasan tidak ditemukan.";
    }
    barisKosong.style.display = cocok.length === 0 ? "" : "none";
    buatPaginasi(cocok.length);
}

document.addEventListener("DOMContentLoaded", function () {
    setupUI();

    document.getElementById("searchUlasan").oninput = function () {
        halamanSekarang = 1;
        tampilkanUlasan();
    };
    document.getElementById("filterRatingUlasan").onchange = function () {
        halamanSekarang = 1;
        tampilkanUlasan();
    };
    document.getElementById("sortUlasan").onchange = function () {
        halamanSekarang = 1;
        tampilkanUlasan();
    };
    document.getElementById("perPageUlasan").onchange = function () {
        dataPerHalaman = parseInt(this.value, 10) || 5;
        halamanSekarang = 1;
        tampilkanUlasan();
    };

    document.getElementById("tbodyUlasan").onclick = function (e) {
        const baris = e.target.closest("tr.data-row");
        if (!baris) return;
        const list = KarsaBridge.getUlasan();
        const idx = list.findIndex(function (u) { return u.id === baris.dataset.id; });
        if (idx === -1) return;
        const u = list[idx];

        if (e.target.closest(".btn-detail")) {
            bukaDetail("Detail Ulasan Pelanggan", [
                { label: "Nama Pelanggan", nilai: u.nama || "Pelanggan" },
                { label: "Email", nilai: u.email || "-" },
                { label: "Tanggal", nilai: u.waktu || "-" },
                { label: "Rating", nilai: renderBintang(u.rating) + " (" + (Number(u.rating) || 0) + "/5)" },
                { label: "Isi Ulasan", nilai: u.teks || "-" },
                { label: "Balasan Admin", nilai: u.balasanAdmin || "Belum dibalas" }
            ]);
        } else if (e.target.closest(".btn-balas")) {
            bukaForm("Balas Ulasan " + (u.nama || "Pelanggan"), [
                { id: "f_balasan", label: "Balasan Admin (akan tampil di halaman Ulasan pelanggan)", type: "textarea", value: u.balasanAdmin || "", placeholder: "Terima kasih atas ulasan Anda..." }
            ], function (vals) {
                if (!vals.f_balasan.trim()) return "Balasan tidak boleh kosong.";
                list[idx].balasanAdmin = vals.f_balasan.trim();
                KarsaBridge.saveUlasan(list);
                tampilkanUlasan();
                tampilToast("Balasan terkirim & tampil di akun pelanggan.");
                return null;
            });
        } else if (e.target.closest(".btn-hapus")) {
            bukaKonfirmasi("Hapus Ulasan", "Yakin ingin menghapus ulasan dari " + (u.nama || "Pelanggan") + "?", "Hapus", function () {
                list.splice(idx, 1);
                KarsaBridge.saveUlasan(list);
                tampilkanUlasan();
                tampilToast("Ulasan telah dihapus.");
            });
        }
    };

    window.addEventListener("storage", function (ev) {
        if (ev.key === "karsa_ulasan_list") tampilkanUlasan();
    });

    tampilkanUlasan();
});
