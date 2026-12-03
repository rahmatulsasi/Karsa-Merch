// Pengaturan dasar sesi, format, toast, modal, dan paginasi (Terhubung dengan PJBL Karsa Merch)
const KEY_SESI = "admin_os_v3_session";
const KATEGORI_LIST = ["Pakaian", "Tas & Aksesoris", "Peralatan Minum & Makanan", "ATK"];
const GAMBAR_PRESET = [
    { value: "../asset/logo.png", label: "Default (Logo Karsa)" },
    { value: "../asset/kipas.jpg", label: "Kipas Tangan Lipat" },
    { value: "../asset/bolpoin.jpg", label: "Bulpoin Metal" },
    { value: "../asset/kantong.jpg", label: "Kantong Serbaguna" },
    { value: "../asset/handuk.jpg", label: "Handuk" },
    { value: "../asset/kaos-polos.jpeg", label: "Kaos Polos" },
    { value: "../asset/gantungan-kunci.jpg", label: "Gantungan Kunci" },
    { value: "../asset/buku.jpg", label: "Buku Catatan" },
    { value: "../asset/mug.jpeg", label: "Mug Enamel" }
];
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
    const wadah = document.getElementById("paginasiProduk");
    const info = document.getElementById("infoProduk");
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
        tampilkanProduk();
    });
    for (let i = 1; i <= totalHal; i++) {
        tambahBtn(i, i === halamanSekarang, false, function () {
            halamanSekarang = i;
            tampilkanProduk();
        });
    }
    tambahBtn("Berikutnya", false, halamanSekarang >= totalHal, function () {
        halamanSekarang++;
        tampilkanProduk();
    });
}

function ambilDaftarPresetDariHtml() {
    const sel = document.getElementById("f_gambar_preset");
    if (!sel) return GAMBAR_PRESET.slice();
    const list = [];
    Array.from(sel.options).forEach(function (opt) {
        list.push({ value: opt.value, label: opt.textContent });
    });
    GAMBAR_PRESET.forEach(function (g) {
        if (!list.some(function (item) { return item.value === g.value; })) {
            const opt = document.createElement("option");
            opt.value = g.value;
            opt.textContent = g.label;
            sel.appendChild(opt);
            list.push(g);
        }
    });
    return list;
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
    if (window.KarsaBridge) KarsaBridge.injectCommonNav("produk");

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
    updateTampilanSesi();
}

// Fitur Kelola Produk (Terhubung ke karsa_produk_list)
function buatKodeBaru(daftar) {
    let max = 900;
    daftar.forEach(function (p) {
        const angka = parseInt(String(p.kode || "").replace("PRD-", ""), 10);
        if (!isNaN(angka) && angka > max) max = angka;
    });
    return "PRD-" + (max + 1);
}

function muatFilterKategori() {
    const sel = document.getElementById("filterKategoriProduk");
    if (!sel) return;
    const prev = sel.value || "semua";
    sel.innerHTML = '<option value="semua">Kategori: Semua</option>' +
        KATEGORI_LIST.map(function (k) {
            return '<option value="' + KarsaBridge.escapeHtml(k) + '">Kategori: ' + KarsaBridge.escapeHtml(k) + "</option>";
        }).join("");
    sel.value = prev;
}

function tampilkanProduk() {
    const tbody = document.getElementById("tbodyProduk");
    const barisKosong = document.getElementById("barisKosongProduk");
    const semua = KarsaBridge.getProdukList();

    const cari = document.getElementById("searchProduk").value.trim().toLowerCase();
    const kategori = document.getElementById("filterKategoriProduk").value;
    const filterStok = document.getElementById("filterStokProduk").value;
    const urut = document.getElementById("sortProduk").value;

    const cocok = semua.filter(function (p) {
        const stok = parseInt(p.stok, 10) || 0;
        const statusStok = stok > 0 ? "Tersedia" : "Habis";
        const matchCari = (p.nama || "").toLowerCase().includes(cari) || (p.kode || "").toLowerCase().includes(cari);
        const matchKat = kategori === "semua" || p.kategori === kategori;
        const matchStok = filterStok === "semua" || statusStok === filterStok;
        return matchCari && matchKat && matchStok;
    });

    if (urut === "nama-asc") cocok.sort(function (a, b) { return (a.nama || "").localeCompare(b.nama || ""); });
    if (urut === "nama-desc") cocok.sort(function (a, b) { return (b.nama || "").localeCompare(a.nama || ""); });
    if (urut === "harga-asc") cocok.sort(function (a, b) { return Number(a.harga) - Number(b.harga); });
    if (urut === "harga-desc") cocok.sort(function (a, b) { return Number(b.harga) - Number(a.harga); });
    if (urut === "stok-desc") cocok.sort(function (a, b) { return Number(b.stok) - Number(a.stok); });
    if (urut === "stok-asc") cocok.sort(function (a, b) { return Number(a.stok) - Number(b.stok); });

    /* Clear existing dynamic rows */
    Array.from(tbody.querySelectorAll("tr.data-row")).forEach(function (tr) { tr.remove(); });

    const totalHal = Math.max(1, Math.ceil(cocok.length / dataPerHalaman));
    if (halamanSekarang > totalHal) halamanSekarang = totalHal;

    const mulai = (halamanSekarang - 1) * dataPerHalaman;
    const akhir = Math.min(mulai + dataPerHalaman, cocok.length);

    for (let i = mulai; i < akhir; i++) {
        const p = cocok[i];
        const stok = Number(p.stok) || 0;
        const tr = document.createElement("tr");
        tr.className = "data-row";
        tr.dataset.id = p.id || p.kode;
        tr.dataset.kode = p.kode || "";
        tr.innerHTML =
            '<td class="col-no">' + (i + 1) + "</td>" +
            '<td class="text-left cell-primary num-cell col-kode">' + KarsaBridge.escapeHtml(p.kode || "-") + "</td>" +
            '<td class="text-left cell-semibold col-nama">' + KarsaBridge.escapeHtml(p.nama) + "</td>" +
            '<td class="text-left cell-muted col-kategori">' + KarsaBridge.escapeHtml(p.kategori || "-") + "</td>" +
            '<td class="text-right ' + (stok === 0 ? "col-stok-habis" : "cell-muted") + ' num-cell col-stok">' + formatAngka(stok) + " Unit</td>" +
            '<td class="text-right cell-semibold num-cell col-harga">' + formatRupiah(p.harga) + "</td>" +
            '<td class="text-center col-status"><span class="status-pill ' + (stok > 0 ? "pill-positive" : "pill-negative") + '">' + (stok > 0 ? "Tersedia" : "Habis") + "</span></td>" +
            '<td class="text-right"><div class="action-group"><button type="button" class="btn-outline btn-edit">Edit</button><button type="button" class="btn-outline-danger btn-hapus">Hapus</button></div></td>';
        tbody.insertBefore(tr, barisKosong);
    }

    barisKosong.style.display = cocok.length === 0 ? "" : "none";
    buatPaginasi(cocok.length);
}

function bukaFormProduk(produkEdit) {
    const isEdit = Boolean(produkEdit);
    const semua = KarsaBridge.getProdukList();
    const kode = isEdit ? produkEdit.kode : buatKodeBaru(semua);
    const daftarPreset = ambilDaftarPresetDariHtml();

    const gambarSaatIni = isEdit ? (produkEdit.gambar || "../asset/logo.png") : "../asset/logo.png";
    const isPreset = daftarPreset.some(function (g) { return g.value === gambarSaatIni; });

    document.getElementById("formModalTitle").textContent = isEdit
        ? "Edit Produk (" + kode + ")"
        : "Tambah Produk Baru";

    const err = document.getElementById("formModalError");
    err.classList.remove("show");
    err.textContent = "";

    document.getElementById("f_nama").value = isEdit ? (produkEdit.nama || "") : "";
    document.getElementById("f_kategori").value = isEdit ? (produkEdit.kategori || "Tas & Aksesoris") : "Tas & Aksesoris";
    document.getElementById("f_stok").value = isEdit ? (produkEdit.stok != null ? produkEdit.stok : 0) : 25;
    document.getElementById("f_harga").value = isEdit ? (produkEdit.harga || "") : "";
    document.getElementById("f_gambar_preset").value = isPreset ? gambarSaatIni : "../asset/logo.png";
    document.getElementById("f_deskripsi").value = isEdit ? (produkEdit.deskripsi || "") : "";

    aksiForm = function () {
        const nama = document.getElementById("f_nama").value.trim();
        const kategori = document.getElementById("f_kategori").value;
        const stok = parseInt(document.getElementById("f_stok").value, 10);
        const harga = parseInt(document.getElementById("f_harga").value, 10);
        const gambarFinal = document.getElementById("f_gambar_preset").value || "../asset/logo.png";
        const deskripsi = document.getElementById("f_deskripsi").value.trim();

        let pesanErr = null;
        if (!nama) pesanErr = "Nama produk wajib diisi.";
        else if (isNaN(stok) || stok < 0) pesanErr = "Stok tidak boleh negatif.";
        else if (isNaN(harga) || harga <= 0) pesanErr = "Harga produk harus lebih dari 0.";

        if (pesanErr) {
            err.textContent = pesanErr;
            err.classList.add("show");
            return;
        }

        const daftar = KarsaBridge.getProdukList();
        const slugKat = KarsaBridge.kategoriToSlug(kategori);

        if (isEdit) {
            const idx = daftar.findIndex(function (p) { return (p.id || p.kode) === (produkEdit.id || produkEdit.kode); });
            if (idx !== -1) {
                daftar[idx].nama = nama;
                daftar[idx].kategori = kategori;
                daftar[idx].kategoriSlug = slugKat;
                daftar[idx].stok = stok;
                daftar[idx].harga = harga;
                daftar[idx].gambar = gambarFinal;
                daftar[idx].deskripsi = deskripsi;
                KarsaBridge.saveProdukList(daftar);
            }
            tampilToast("Produk " + nama + " diperbarui & tersinkron ke toko.");
        } else {
            const idBaru = nama.toLowerCase().replace(/[^a-z0-9]+/g, "-") + "-" + String(Date.now()).slice(-4);
            daftar.unshift({
                id: idBaru,
                kode: kode,
                nama: nama,
                harga: harga,
                stok: stok,
                kategori: kategori,
                kategoriSlug: slugKat,
                gambar: gambarFinal,
                detailUrl: "../produk/detail_produk.html?id=" + encodeURIComponent(idBaru),
                deskripsi: deskripsi || "Merchandise custom berkualitas tinggi dari Karsa Merch Malang.",
                isCustomAdmin: true
            });
            KarsaBridge.saveProdukList(daftar);
            halamanSekarang = 1;
            tampilToast("Produk " + nama + " ditambahkan & langsung tampil di toko!");
        }

        tutupForm();
        tampilkanProduk();
    };

    document.getElementById("formModal").classList.add("show");
}

document.addEventListener("DOMContentLoaded", function () {
    setupUI();
    muatFilterKategori();

    document.getElementById("searchProduk").oninput = function () {
        halamanSekarang = 1;
        tampilkanProduk();
    };
    document.getElementById("filterKategoriProduk").onchange = function () {
        halamanSekarang = 1;
        tampilkanProduk();
    };
    document.getElementById("filterStokProduk").onchange = function () {
        halamanSekarang = 1;
        tampilkanProduk();
    };
    document.getElementById("sortProduk").onchange = function () {
        halamanSekarang = 1;
        tampilkanProduk();
    };
    document.getElementById("perPageProduk").onchange = function () {
        dataPerHalaman = parseInt(this.value, 10) || 5;
        halamanSekarang = 1;
        tampilkanProduk();
    };
    document.getElementById("btnTambahProduk").onclick = function () {
        bukaFormProduk(null);
    };

    document.getElementById("tbodyProduk").onclick = function (e) {
        const baris = e.target.closest("tr.data-row");
        if (!baris) return;
        const daftar = KarsaBridge.getProdukList();
        const produk = daftar.find(function (p) { return (p.id || p.kode) === baris.dataset.id; });
        if (!produk) return;

        if (e.target.closest(".btn-edit")) {
            bukaFormProduk(produk);
        } else if (e.target.closest(".btn-hapus")) {
            const nama = produk.nama;
            bukaKonfirmasi("Hapus Produk", "Yakin ingin menghapus produk " + nama + " (" + produk.kode + ")? Produk juga akan hilang dari katalog toko.", "Hapus", function () {
                const baru = daftar.filter(function (p) { return (p.id || p.kode) !== (produk.id || produk.kode); });
                KarsaBridge.saveProdukList(baru);
                tampilkanProduk();
                tampilToast("Produk " + nama + " telah dihapus.");
            });
        }
    };

    window.addEventListener("storage", function (ev) {
        if (ev.key === "karsa_produk_list") tampilkanProduk();
    });

    tampilkanProduk();
});
