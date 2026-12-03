/* Shared Vanilla JS state, auth/session, guest guard, cart, orders, and product asset helpers for Karsa Merch */

var KARSA_KATALOG = [
  {
    id: "kipas-tangan-lipat",
    kode: "PRD-901",
    nama: "Kipas Tangan Lipat",
    harga: 20000,
    stok: 120,
    kategori: "Tas & Aksesoris",
    kategoriSlug: "tas-aksesoris",
    gambar: "../asset/kipas.jpg",
    detailUrl: "../produk_kipas_lipat/produk_kipas_lipat.html",
    deskripsi: "Kipas tangan lipat bernuansa elegan dan desain custom untuk acara outdoor, konser, komunitas, maupun souvenir event."
  },
  {
    id: "bulpoin-metal",
    kode: "PRD-902",
    nama: "Karsa Pulpen Metal / Bulpoin Metal",
    alias: ["Bulpoin Metal", "Pulpen Metal", "Karsa Pulpen Metal"],
    harga: 15000,
    stok: 85,
    kategori: "ATK",
    kategoriSlug: "atk",
    gambar: "../asset/bolpoin.jpg",
    detailUrl: "../produk_bulpoin_metal/produk_bulpoin_metal.html",
    deskripsi: "Pulpen metal premium dengan grafir atau cetak logo custom, cocok untuk seminar kit dan hadiah perusahaan."
  },
  {
    id: "kantong-serbaguna",
    kode: "PRD-903",
    nama: "Kantong Serbaguna",
    alias: ["Kantong serbaguna"],
    harga: 25000,
    stok: 60,
    kategori: "Tas & Aksesoris",
    kategoriSlug: "tas-aksesoris",
    gambar: "../asset/kantong.jpg",
    detailUrl: "../produk_kantong_serbaguna/produk_kantong_serbaguna.html",
    deskripsi: "Kantong serbaguna berbahan kuat dengan cetak custom, ideal untuk goodie bag acara dan kebutuhan harian."
  },
  {
    id: "handuk",
    kode: "PRD-904",
    nama: "Handuk",
    alias: ["Karsa Handuk Terry"],
    harga: 25000,
    stok: 94,
    kategori: "Pakaian",
    kategoriSlug: "pakaian",
    gambar: "../asset/handuk.jpg",
    detailUrl: "../produk_handuk/produk_handuk.html",
    deskripsi: "Handuk lembut berdaya serap tinggi dengan bordir atau sablon custom untuk olahraga dan souvenir."
  },
  {
    id: "kaos-polos",
    kode: "PRD-905",
    nama: "Kaos Polos",
    alias: ["Karsa Kaos Polos"],
    harga: 55000,
    stok: 48,
    kategori: "Pakaian",
    kategoriSlug: "pakaian",
    gambar: "../asset/kaos-polos.jpeg",
    detailUrl: "../produk_kaos_polos/produk_kaos_polos.html",
    deskripsi: "Kaos polos bahan katun combed nyaman dipakai dengan pilihan sablon custom berkualitas tinggi."
  },
  {
    id: "gantungan-kunci",
    kode: "PRD-906",
    nama: "Gantungan Kunci",
    harga: 15000,
    stok: 150,
    kategori: "Tas & Aksesoris",
    kategoriSlug: "tas-aksesoris",
    gambar: "../asset/gantungan-kunci.jpg",
    detailUrl: "../produk_gantungan_kunci/produk_gantungan_kunci.html",
    deskripsi: "Gantungan kunci custom akrilik/metal dengan hasil cetak tajam dan tahan lama."
  },
  {
    id: "buku-catatan-hard-cover",
    kode: "PRD-907",
    nama: "Buku Catatan Hard Cover",
    alias: ["Buku", "Buku Catatan"],
    harga: 35000,
    stok: 70,
    kategori: "ATK",
    kategoriSlug: "atk",
    gambar: "../asset/buku.jpg",
    detailUrl: "../produk_buku_catatan/produk_buku_catatan.html",
    deskripsi: "Buku catatan hardcover eksklusif untuk agenda kantor, seminar, maupun merchandise komunitas."
  },
  {
    id: "mug-enamel",
    kode: "PRD-908",
    nama: "Mug Enamel",
    alias: ["Mug", "Karsa Mug Enamel"],
    harga: 25000,
    stok: 87,
    kategori: "Peralatan Minum & Makanan",
    kategoriSlug: "peralatan-minum-makanan",
    gambar: "../asset/mug.jpeg",
    detailUrl: "../produk_mug_enamel/produk_mug_enamel.html",
    deskripsi: "Mug enamel klasik tahan panas dengan cetak desain custom penuh warna."
  }
];

function karsaParseJson(str, fallback) {
  if (!str) {
    return fallback;
  }
  try {
    return JSON.parse(str);
  } catch (e) {
    return fallback;
  }
}

function karsaFormatWaktuSekarang(denganJam) {
  var sekarang = new Date();
  var daftarBulan = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des"
  ];
  var tgl = sekarang.getDate();
  var strTgl = tgl < 10 ? "0" + tgl : String(tgl);
  var hasil = strTgl + " " + daftarBulan[sekarang.getMonth()] + " " + sekarang.getFullYear();
  if (denganJam) {
    var jam = sekarang.getHours();
    var menit = sekarang.getMinutes();
    var strJam = jam < 10 ? "0" + jam : String(jam);
    var strMenit = menit < 10 ? "0" + menit : String(menit);
    hasil = hasil + ", " + strJam + ":" + strMenit + " WIB";
  }
  return hasil;
}

function karsaCariKartuProduk(elemen) {
  var curr = elemen;
  while (curr && curr !== document.body) {
    if (curr.getAttribute && curr.getAttribute("data-product")) {
      return curr;
    }
    curr = curr.parentNode;
  }
  return null;
}

function karsaFormatRupiah(angka) {
  var nilai = Number(angka) || 0;
  return "Rp " + nilai.toLocaleString("id-ID");
}

function karsaEscapeHtml(teks) {
  return String(teks || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function karsaGetProdukList() {
  var saved = karsaParseJson(localStorage.getItem("karsa_produk_list"), null);
  if (Array.isArray(saved) && saved.length > 0) {
    return saved;
  }
  var copy = [];
  var i;
  for (i = 0; i < KARSA_KATALOG.length; i++) {
    var src = KARSA_KATALOG[i];
    var clone = {};
    var k;
    for (k in src) {
      if (src.hasOwnProperty(k)) {
        clone[k] = src[k];
      }
    }
    copy.push(clone);
  }
  try {
    localStorage.setItem("karsa_produk_list", JSON.stringify(copy));
  } catch (e) {}
  return copy;
}

function karsaSaveProdukList(list) {
  localStorage.setItem("karsa_produk_list", JSON.stringify(Array.isArray(list) ? list : []));
}

function karsaKurangiStokProduk(items) {
  if (!Array.isArray(items) || items.length === 0) {
    return;
  }
  var daftar = karsaGetProdukList();
  var berubah = false;
  var i;
  var j;
  var k;
  for (i = 0; i < items.length; i++) {
    var orderItem = items[i];
    var qty = Number(orderItem.qty) || 1;
    var targetNama = String(orderItem.nama || "").toLowerCase().trim();
    var targetId = String(orderItem.produkId || "").toLowerCase().trim();
    for (j = 0; j < daftar.length; j++) {
      var p = daftar[j];
      var cocok =
        (targetId && (String(p.id || "").toLowerCase() === targetId || String(p.kode || "").toLowerCase() === targetId)) ||
        String(p.nama || "").toLowerCase().trim() === targetNama;
      if (!cocok && Array.isArray(p.alias)) {
        for (k = 0; k < p.alias.length; k++) {
          if (String(p.alias[k] || "").toLowerCase().trim() === targetNama) {
            cocok = true;
            break;
          }
        }
      }
      if (cocok) {
        var stokSekarang = Number(p.stok);
        if (!isNaN(stokSekarang)) {
          p.stok = Math.max(0, stokSekarang - qty);
          berubah = true;
        }
        break;
      }
    }
  }
  if (berubah) {
    karsaSaveProdukList(daftar);
  }
}

function karsaCariProduk(namaProduk) {
  var target = String(namaProduk || "").toLowerCase().trim();
  if (!target) {
    return null;
  }
  var daftar = karsaGetProdukList();
  var i;
  var j;
  for (i = 0; i < daftar.length; i++) {
    var item = daftar[i];
    if (
      String(item.nama || "").toLowerCase() === target ||
      String(item.id || "").toLowerCase() === target ||
      String(item.kode || "").toLowerCase() === target
    ) {
      return item;
    }
    if (Array.isArray(item.alias)) {
      for (j = 0; j < item.alias.length; j++) {
        if (String(item.alias[j] || "").toLowerCase() === target) {
          return item;
        }
      }
    }
  }
  return null;
}

function karsaGetGambarProduk(namaProduk) {
  var produk = karsaCariProduk(namaProduk);
  return produk ? produk.gambar : "../asset/logo.png";
}

function karsaIsLoggedIn() {
  return (
    localStorage.getItem("isLoggedIn") === "true" ||
    localStorage.getItem("karsa_sudah_login") === "ya"
  );
}

function karsaGetUsers() {
  return karsaParseJson(localStorage.getItem("karsa_users"), []);
}

function karsaSaveUsers(users) {
  localStorage.setItem("karsa_users", JSON.stringify(users || []));
}

function karsaGetActiveEmail() {
  return (localStorage.getItem("karsa_email_user") || "").trim().toLowerCase();
}

function karsaSyncLegacyUserKeys(user) {
  if (!user) {
    return;
  }
  localStorage.setItem("karsa_nama_user", user.nama || "");
  localStorage.setItem("karsa_telp_user", user.telp || "");
  localStorage.setItem("karsa_email_user", (user.email || "").trim().toLowerCase());
  localStorage.setItem("karsa_kota", user.kota || "");
  localStorage.setItem("karsa_kecamatan", user.kecamatan || "");
  localStorage.setItem("karsa_kodepos", user.kodepos || "");
  localStorage.setItem("karsa_alamat_lengkap", user.alamatLengkap || "");
  localStorage.setItem("karsa_catatan_kurir", user.catatanKurir || "");
  if (user.fotoProfil) {
    localStorage.setItem("karsa_foto_profil", user.fotoProfil);
  } else {
    localStorage.removeItem("karsa_foto_profil");
  }
}

function karsaSetLoginSession(user) {
  localStorage.setItem("isLoggedIn", "true");
  localStorage.setItem("karsa_sudah_login", "ya");
  if (user) {
    karsaSyncLegacyUserKeys(user);
  }
}

function karsaGetCurrentUser() {
  if (!karsaIsLoggedIn()) {
    return null;
  }
  var emailAktif = karsaGetActiveEmail();
  var users = karsaGetUsers();
  var i;
  for (i = 0; i < users.length; i++) {
    if ((users[i].email || "").toLowerCase() === emailAktif && emailAktif !== "") {
      return users[i];
    }
  }
  return {
    nama: localStorage.getItem("karsa_nama_user") || (emailAktif ? emailAktif.split("@")[0] : "Pelanggan Karsa"),
    telp: localStorage.getItem("karsa_telp_user") || "",
    email: emailAktif || "",
    password: "",
    kota: localStorage.getItem("karsa_kota") || "",
    kecamatan: localStorage.getItem("karsa_kecamatan") || "",
    kodepos: localStorage.getItem("karsa_kodepos") || "",
    alamatLengkap: localStorage.getItem("karsa_alamat_lengkap") || "",
    catatanKurir: localStorage.getItem("karsa_catatan_kurir") || "",
    fotoProfil: localStorage.getItem("karsa_foto_profil") || ""
  };
}

function karsaUpdateCurrentUser(updates) {
  var emailAktif = karsaGetActiveEmail();
  var users = karsaGetUsers();
  var idx = -1;
  var i;
  if (emailAktif) {
    for (i = 0; i < users.length; i++) {
      if ((users[i].email || "").toLowerCase() === emailAktif) {
        idx = i;
        break;
      }
    }
  }
  var userObj = idx !== -1 ? users[idx] : karsaGetCurrentUser();
  if (!userObj) {
    return null;
  }
  var key;
  for (key in updates) {
    if (updates[key] !== undefined) {
      userObj[key] = updates[key];
    }
  }
  var newEmail = (userObj.email || emailAktif || "").trim().toLowerCase();
  if (emailAktif && newEmail && newEmail !== emailAktif) {
    var oldCart = localStorage.getItem("karsa_cart_" + emailAktif);
    if (oldCart && !localStorage.getItem("karsa_cart_" + newEmail)) {
      localStorage.setItem("karsa_cart_" + newEmail, oldCart);
    }
    var oldOrders = localStorage.getItem("karsa_orders_" + emailAktif);
    if (oldOrders && !localStorage.getItem("karsa_orders_" + newEmail)) {
      localStorage.setItem("karsa_orders_" + newEmail, oldOrders);
    }
    userObj.email = newEmail;
  }
  if (userObj.fotoProfil) {
    localStorage.setItem("karsa_foto_profil", userObj.fotoProfil);
  }
  if (idx !== -1) {
    users[idx] = userObj;
  } else if (newEmail) {
    users.push(userObj);
  }
  karsaSaveUsers(users);
  karsaSyncLegacyUserKeys(userObj);
  return userObj;
}

function karsaGetCartKey() {
  if (!karsaIsLoggedIn()) {
    return null;
  }
  var email = karsaGetActiveEmail();
  return email ? "karsa_cart_" + email : "karsa_cart_member";
}

function karsaGetCart() {
  var key = karsaGetCartKey();
  if (!key) {
    return [];
  }
  var items = karsaParseJson(localStorage.getItem(key), null);
  if (!Array.isArray(items)) {
    return [];
  }
  return items;
}

function karsaSaveCart(items) {
  var key = karsaGetCartKey();
  if (!key) {
    return;
  }
  var safeItems = Array.isArray(items) ? items : [];
  localStorage.setItem(key, JSON.stringify(safeItems));
  var totalQty = 0;
  var totalHarga = 0;
  var i;
  for (i = 0; i < safeItems.length; i++) {
    var qty = Number(safeItems[i].qty) || 1;
    var harga = Number(safeItems[i].harga) || 0;
    totalQty += qty;
    totalHarga += qty * harga;
  }
  localStorage.setItem("karsa_jumlah_keranjang", String(totalQty));
  localStorage.setItem("karsa_total_checkout", String(totalHarga));
  karsaUpdateCartBadges();
}

function karsaAddToCart(itemBaru) {
  if (!karsaIsLoggedIn()) {
    return null;
  }
  var cart = karsaGetCart();
  var infoKatalog = karsaCariProduk(itemBaru.nama);
  var namaFinal = infoKatalog ? infoKatalog.nama : (itemBaru.nama || "Produk Karsa Merch");
  var hargaFinal = Number(itemBaru.harga) || (infoKatalog ? infoKatalog.harga : 0);
  var qtyFinal = Number(itemBaru.qty) || 1;
  if (qtyFinal < 1 || isNaN(qtyFinal)) {
    qtyFinal = 1;
  }
  var gambarFinal = itemBaru.gambar || (infoKatalog ? infoKatalog.gambar : "../asset/logo.png");
  var catatanFinal = itemBaru.catatan || "";
  var modeCetakFinal = itemBaru.modeCetak || "";
  var fileDesainFinal = itemBaru.fileDesain || "";

  var i;
  var ketemu = false;
  for (i = 0; i < cart.length; i++) {
    if (
      cart[i].nama === namaFinal &&
      (cart[i].catatan || "") === catatanFinal &&
      (cart[i].modeCetak || "") === modeCetakFinal &&
      (cart[i].fileDesain || "") === fileDesainFinal
    ) {
      cart[i].qty = (Number(cart[i].qty) || 1) + qtyFinal;
      ketemu = true;
      break;
    }
  }

  if (!ketemu) {
    cart.push({
      id: "item-" + Date.now() + "-" + Math.floor(Math.random() * 1000),
      nama: namaFinal,
      harga: hargaFinal,
      qty: qtyFinal,
      gambar: gambarFinal,
      detailUrl: infoKatalog ? infoKatalog.detailUrl : "../produk/produk.html",
      catatan: catatanFinal,
      modeCetak: modeCetakFinal,
      fileDesain: fileDesainFinal
    });
  }

  karsaSaveCart(cart);
  return cart;
}

function karsaGetCartCount() {
  if (!karsaIsLoggedIn()) {
    return 0;
  }
  var cart = karsaGetCart();
  var total = 0;
  var i;
  for (i = 0; i < cart.length; i++) {
    total += Number(cart[i].qty) || 1;
  }
  return total;
}

function karsaUpdateCartBadges() {
  var count = karsaGetCartCount();
  localStorage.setItem("karsa_jumlah_keranjang", String(count));
  var badges = document.querySelectorAll(
    "#berandaCartCount, #berandaLoginCartCount, #produkCartCount, #katalogCartCount, .karsa-cart-badge-sync"
  );
  var i;
  for (i = 0; i < badges.length; i++) {
    badges[i].innerText = String(count);
  }
}

function karsaGetOrdersKey() {
  var email = karsaGetActiveEmail();
  return email ? "karsa_orders_" + email : "karsa_orders_member";
}

function karsaGetOrders() {
  if (!karsaIsLoggedIn()) {
    return [];
  }
  var emailAktif = karsaGetActiveEmail();
  var orders = karsaParseJson(localStorage.getItem(karsaGetOrdersKey()), []);
  if (!Array.isArray(orders)) {
    orders = [];
  }
  /* Sync status updates made by Admin Dashboard in karsa_all_orders */
  var master = karsaParseJson(localStorage.getItem("karsa_all_orders"), []);
  if (Array.isArray(master) && master.length > 0 && emailAktif) {
    var fromMaster = [];
    var i;
    for (i = 0; i < master.length; i++) {
      if (master[i] && String(master[i].email || "").trim().toLowerCase() === emailAktif) {
        fromMaster.push(master[i]);
      }
    }
    if (fromMaster.length > 0 || orders.length > 0) {
      var byId = {};
      var merged = [];
      for (i = 0; i < fromMaster.length; i++) {
        byId[fromMaster[i].id] = true;
        merged.push(fromMaster[i]);
      }
      for (i = 0; i < orders.length; i++) {
        if (orders[i] && !byId[orders[i].id]) {
          /* Only keep if not explicitly deleted from master when master has been initialized */
          if (!localStorage.getItem("karsa_all_orders")) {
            merged.push(orders[i]);
          }
        }
      }
      return merged;
    }
  }
  return orders;
}

function karsaSaveOrder(orderObj) {
  var emailAktif = karsaGetActiveEmail();
  var metodeUpper = String(orderObj.metode || "").toUpperCase();
  var isCod = metodeUpper.indexOf("TEMPAT") !== -1 || metodeUpper.indexOf("COD") !== -1;

  if (!orderObj.email) {
    orderObj.email = emailAktif;
  }
  if (!orderObj.timestamp) {
    orderObj.timestamp = Date.now();
  }
  if (!orderObj.pembayaran) {
    orderObj.pembayaran = isCod ? "Belum Bayar" : "Sudah Bayar";
  }
  if (!orderObj.pemenuhan) {
    orderObj.pemenuhan = "Belum Diproses";
  }
  if (!orderObj.statusTransaksi) {
    orderObj.statusTransaksi = isCod ? "Menunggu" : "Selesai";
  }
  if (isCod && (!orderObj.status || orderObj.status === "Diproses")) {
    orderObj.status = "Menunggu Pembayaran";
  }

  var orders = karsaGetOrders();
  orders.unshift(orderObj);
  localStorage.setItem(karsaGetOrdersKey(), JSON.stringify(orders));

  /* Sync to karsa_all_orders for ADMIN_OS Dashboard (Pesanan, Transaksi, Laporan Keuangan) */
  var master = karsaParseJson(localStorage.getItem("karsa_all_orders"), []);
  if (!Array.isArray(master)) {
    master = [];
  }
  var exists = false;
  var i;
  for (i = 0; i < master.length; i++) {
    if (master[i] && master[i].id === orderObj.id) {
      master[i] = orderObj;
      exists = true;
      break;
    }
  }
  if (!exists) {
    master.unshift(orderObj);
  }
  localStorage.setItem("karsa_all_orders", JSON.stringify(master));

  /* Update product stock in karsa_produk_list */
  karsaKurangiStokProduk(orderObj.items);

  localStorage.setItem(
    "karsa_pesanan_terakhir",
    "Pesanan " + orderObj.id + " (" + orderObj.metode + ") - " + karsaFormatRupiah(orderObj.total)
  );
  return orders;
}

function karsaLogout() {
  localStorage.removeItem("isLoggedIn");
  localStorage.setItem("karsa_sudah_login", "tidak");
  localStorage.removeItem("karsa_email_user");
  localStorage.removeItem("karsa_nama_user");
  localStorage.removeItem("karsa_telp_user");
  localStorage.removeItem("karsa_kota");
  localStorage.removeItem("karsa_kecamatan");
  localStorage.removeItem("karsa_kodepos");
  localStorage.removeItem("karsa_alamat_lengkap");
  localStorage.removeItem("karsa_catatan_kurir");
  localStorage.removeItem("karsa_foto_profil");
  localStorage.removeItem("karsa_direct_checkout");
  localStorage.setItem("karsa_jumlah_keranjang", "0");
  if (typeof karsaSyncNavbarAvatar === "function") {
    karsaSyncNavbarAvatar();
  }
  window.location.replace("../Beranda/beranda.html");
}

function karsaGetHomeUrl() {
  return karsaIsLoggedIn()
    ? "../Beranda sudah login/beranda_sudah_login.html"
    : "../Beranda/beranda.html";
}

/* Inject shared UI styles for Guest Auth Modal & Toast Notification */
function karsaEnsureSharedStyles() {
  if (document.getElementById("karsaSharedUiStyles")) {
    return;
  }
  var style = document.createElement("style");
  style.id = "karsaSharedUiStyles";
  style.textContent =
    ".karsa-auth-modal-overlay{position:fixed;inset:0;background:rgba(15,28,30,0.6);backdrop-filter:blur(4px);display:none;align-items:center;justify-content:center;padding:20px;z-index:9999;}" +
    ".karsa-auth-modal-overlay.is-open{display:flex;}" +
    ".karsa-auth-modal-card{background:#faf6f0;border:2px solid #e5ddd2;border-radius:16px;max-width:440px;width:100%;padding:28px 24px 24px;text-align:center;box-shadow:0 20px 48px rgba(15,76,83,0.25);font-family:'Segoe UI',Roboto,Arial,sans-serif;}" +
    ".karsa-auth-modal-icon{width:56px;height:56px;margin:0 auto 14px;border-radius:50%;background:#e8efe9;color:#0f4c53;display:flex;align-items:center;justify-content:center;font-size:1.5rem;border:1.5px solid #0f4c53;}" +
    ".karsa-auth-modal-title{font-family:Georgia,'Times New Roman',serif;font-size:1.35rem;color:#0f4c53;margin-bottom:8px;font-weight:700;}" +
    ".karsa-auth-modal-desc{font-size:0.88rem;color:#5c6b6d;line-height:1.55;margin-bottom:22px;}" +
    ".karsa-auth-modal-actions{display:flex;gap:10px;justify-content:center;flex-wrap:wrap;}" +
    ".karsa-auth-btn-primary{text-decoration:none;background:#e65f2b;color:#fff;border:none;border-radius:8px;padding:10px 22px;font-size:0.88rem;font-weight:700;cursor:pointer;transition:all 0.25s ease;}" +
    ".karsa-auth-btn-primary:hover{background:#cc4d1d;transform:translateY(-1px);}" +
    ".karsa-auth-btn-secondary{text-decoration:none;background:#0f4c53;color:#fff;border:none;border-radius:8px;padding:10px 18px;font-size:0.88rem;font-weight:600;cursor:pointer;transition:all 0.25s ease;}" +
    ".karsa-auth-btn-secondary:hover{background:#0a363b;}" +
    ".karsa-auth-btn-cancel{background:transparent;color:#5c6b6d;border:1px solid #d5cdc0;border-radius:8px;padding:10px 16px;font-size:0.86rem;font-weight:600;cursor:pointer;}" +
    ".karsa-auth-btn-cancel:hover{background:#f2ebe1;color:#1e293b;}" +
    ".karsa-toast{position:fixed;bottom:24px;right:24px;background:#0f4c53;color:#fff;padding:12px 18px;border-radius:10px;box-shadow:0 12px 28px rgba(15,76,83,0.28);font-family:'Segoe UI',Arial,sans-serif;font-size:0.86rem;font-weight:600;display:flex;align-items:center;gap:12px;z-index:9998;opacity:0;transform:translateY(16px);pointer-events:none;transition:all 0.28s ease;border-left:4px solid #e65f2b;}" +
    ".karsa-toast.is-visible{opacity:1;transform:translateY(0);pointer-events:auto;}" +
    ".karsa-toast a{color:#ffd6c2;text-decoration:underline;font-weight:700;white-space:nowrap;}" +
    ".beranda-profile-link.has-avatar-photo,.katalog-profile-link.has-avatar-photo,.keranjang-profile-link.has-avatar-photo,.pesanan-profile-link.has-avatar-photo,.profil-avatar-btn.has-avatar-photo,.produk-profile-link.has-avatar-photo{padding:0;overflow:hidden;border:1.5px solid #0f4c53;background-color:#faf6f0;}" +
    ".karsa-nav-avatar-img{width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;}";
  document.head.appendChild(style);
}

function karsaShowToast(pesanHtml) {
  karsaEnsureSharedStyles();
  var toast = document.getElementById("karsaGlobalToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "karsaGlobalToast";
    toast.className = "karsa-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    document.body.appendChild(toast);
  }
  toast.innerHTML = pesanHtml;
  toast.classList.add("is-visible");
  if (window._karsaToastTimer) {
    clearTimeout(window._karsaToastTimer);
  }
  window._karsaToastTimer = setTimeout(function () {
    toast.classList.remove("is-visible");
  }, 3200);
}

function karsaRequireLogin(aksiTeks, redirectTarget) {
  karsaEnsureSharedStyles();
  var simpanUrl = redirectTarget || window.location.href;
  try {
    sessionStorage.setItem("karsa_redirect_after_login", simpanUrl);
  } catch (e) {}

  var overlay = document.getElementById("karsaGuestGuardModal");
  if (!overlay) {
    overlay = document.createElement("div");
    overlay.id = "karsaGuestGuardModal";
    overlay.className = "karsa-auth-modal-overlay";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.innerHTML =
      "<div class=\"karsa-auth-modal-card\">" +
      "  <div class=\"karsa-auth-modal-icon\" aria-hidden=\"true\">&#128274;</div>" +
      "  <h2 class=\"karsa-auth-modal-title\">Login Terlebih Dahulu</h2>" +
      "  <p class=\"karsa-auth-modal-desc\" id=\"karsaGuestGuardDesc\"></p>" +
      "  <div class=\"karsa-auth-modal-actions\">" +
      "    <a href=\"../Login/login.html?pesan=login_dulu\" class=\"karsa-auth-btn-primary\" id=\"karsaGuardLoginBtn\">Login Sekarang</a>" +
      "    <a href=\"../Daftar/daftar.html\" class=\"karsa-auth-btn-secondary\">Daftar Akun</a>" +
      "    <button type=\"button\" class=\"karsa-auth-btn-cancel\" id=\"karsaGuardCancelBtn\">Batal</button>" +
      "  </div>" +
      "</div>";
    document.body.appendChild(overlay);

    var cancelBtn = document.getElementById("karsaGuardCancelBtn");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", function () {
        overlay.classList.remove("is-open");
      });
    }
    overlay.addEventListener("click", function (ev) {
      if (ev.target === overlay) {
        overlay.classList.remove("is-open");
      }
    });
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape" && overlay.classList.contains("is-open")) {
        overlay.classList.remove("is-open");
      }
    });
  }

  var descEl = document.getElementById("karsaGuestGuardDesc");
  if (descEl) {
    var keterangan = aksiTeks || "menambah keranjang atau memesan produk";
    descEl.innerText =
      "Maaf, akun Guest tidak dapat " +
      keterangan +
      ". Silakan login terlebih dahulu ke akun Karsa Merch Anda.";
  }
  overlay.classList.add("is-open");
}

function karsaGuardMemberPage() {
  if (!karsaIsLoggedIn()) {
    try {
      sessionStorage.setItem("karsa_redirect_after_login", window.location.href);
    } catch (e) {}
    window.location.replace("../Login/login.html?pesan=login_dulu");
    return false;
  }
  /* Check if Admin disabled this customer account */
  var currUser = karsaGetCurrentUser();
  if (currUser && currUser.status === "Nonaktif") {
    localStorage.removeItem("isLoggedIn");
    localStorage.setItem("karsa_sudah_login", "tidak");
    window.location.replace("../Login/login.html?pesan=akun_nonaktif");
    return false;
  }
  return true;
}

function karsaSyncNavbarAndLinks() {
  var loggedIn = karsaIsLoggedIn();
  var homeUrl = karsaGetHomeUrl();
  var user = karsaGetCurrentUser();

  var homeLinks = document.querySelectorAll(
    "a[href='../Beranda/beranda.html'], a[href='../Beranda sudah login/beranda_sudah_login.html'], a[href='beranda.html'], a[href='beranda_sudah_login.html']"
  );
  var i;
  for (i = 0; i < homeLinks.length; i++) {
    var hrefAsli = homeLinks[i].getAttribute("href") || "";
    if (hrefAsli === "beranda.html" || hrefAsli === "beranda_sudah_login.html") {
      continue;
    }
    homeLinks[i].setAttribute("href", homeUrl);
  }

  var guestBtn =
    document.getElementById("produkGuestAuthBtn") ||
    document.getElementById("katalogGuestBtn") ||
    document.getElementById("berandaLoginBtn");
  var memberLink =
    document.getElementById("produkMemberAuthLink") ||
    document.getElementById("katalogMemberLink") ||
    document.getElementById("berandaProfileLink");

  if (guestBtn && memberLink) {
    if (loggedIn) {
      guestBtn.classList.add("is-hidden");
      guestBtn.style.display = "none";
      memberLink.classList.add("is-visible");
      memberLink.style.display = "inline-flex";
      if (user && user.nama) {
        memberLink.setAttribute("title", "Akun: " + user.nama);
      }
    } else {
      guestBtn.classList.remove("is-hidden");
      guestBtn.style.display = "inline-flex";
      memberLink.classList.remove("is-visible");
      memberLink.style.display = "none";
    }
  }

  /* Guard all header cart links when guest */
  var cartHeaderLinks = document.querySelectorAll(
    "#berandaCartLink, #berandaLoginCartLink, #produkCartLink, .katalog-cart-link, .keranjang-cart-link, .pesanan-cart-link, .profil-cart-link"
  );
  for (i = 0; i < cartHeaderLinks.length; i++) {
    if (!cartHeaderLinks[i].getAttribute("data-karsa-cart-bound")) {
      cartHeaderLinks[i].setAttribute("data-karsa-cart-bound", "1");
      cartHeaderLinks[i].addEventListener("click", function (ev) {
        if (!karsaIsLoggedIn()) {
          ev.preventDefault();
          karsaRequireLogin("membuka keranjang belanja", "../keranjang/keranjang.html");
        }
      });
    }
  }

  /* Guard Lacak Pesanan links in footers when guest */
  var lacakLinks = document.querySelectorAll("a[href='../pesanan_saya/pesanan_saya.html']");
  for (i = 0; i < lacakLinks.length; i++) {
    if (!lacakLinks[i].getAttribute("data-karsa-lacak-bound")) {
      lacakLinks[i].setAttribute("data-karsa-lacak-bound", "1");
      lacakLinks[i].addEventListener("click", function (ev) {
        if (!karsaIsLoggedIn()) {
          ev.preventDefault();
          karsaRequireLogin("melihat dan melacak pesanan", "../pesanan_saya/pesanan_saya.html");
        }
      });
    }
  }

  /* Inject subtle Dashboard Admin link into storefront footers so switching between Storefront & Dashboard is always 1 click */
  var footerBottoms = document.querySelectorAll(
    ".beranda-footer-bottom, .katalog-footer-bottom, .produk-footer-bottom, .keranjang-footer-bottom, .pesanan-footer-bottom, .profil-footer-bottom"
  );
  for (i = 0; i < footerBottoms.length; i++) {
    if (!footerBottoms[i].querySelector("a[data-karsa-admin-link]")) {
      var adminLink = document.createElement("a");
      adminLink.href = "../../dashboard-admin-os/index.html";
      adminLink.setAttribute("data-karsa-admin-link", "1");
      adminLink.textContent = "Dashboard Admin";
      adminLink.style.color = "inherit";
      adminLink.style.textDecoration = "underline";
      adminLink.style.fontWeight = "600";
      footerBottoms[i].appendChild(adminLink);
    }
  }

  karsaSyncNavbarAvatar();
  karsaUpdateCartBadges();
}

function karsaInitCatalogCardActions() {
  var addCartBtns = document.querySelectorAll(".beranda-cart-add, .katalog-cart-btn");
  var orderNowBtns = document.querySelectorAll(".beranda-order-now, .katalog-order-btn");
  var i;

  for (i = 0; i < addCartBtns.length; i++) {
    if (!addCartBtns[i].getAttribute("data-karsa-bound")) {
      addCartBtns[i].setAttribute("data-karsa-bound", "1");
      addCartBtns[i].addEventListener("click", function (ev) {
        ev.preventDefault();
        var card = karsaCariKartuProduk(this);
        var namaProduk = card ? card.getAttribute("data-product") : "Produk Karsa Merch";
        if (!karsaIsLoggedIn()) {
          karsaRequireLogin("menambah \"" + namaProduk + "\" ke keranjang", window.location.href);
          return;
        }
        karsaAddToCart({ nama: namaProduk, qty: 1 });
        karsaShowToast(
          "<span>&#10003; " + karsaEscapeHtml(namaProduk) + " ditambahkan ke keranjang</span>" +
          "<a href=\"../keranjang/keranjang.html\">Lihat Keranjang</a>"
        );
      });
    }
  }

  for (i = 0; i < orderNowBtns.length; i++) {
    if (!orderNowBtns[i].getAttribute("data-karsa-bound")) {
      orderNowBtns[i].setAttribute("data-karsa-bound", "1");
      orderNowBtns[i].addEventListener("click", function (ev) {
        var hrefTujuan = this.getAttribute("href") || "../produk/produk.html";
        if (!karsaIsLoggedIn()) {
          ev.preventDefault();
          var card = karsaCariKartuProduk(this);
          var namaProduk = card ? card.getAttribute("data-product") : "produk";
          karsaRequireLogin("memesan \"" + namaProduk + "\"", hrefTujuan);
        }
      });
    }
  }
}

function karsaInitGlobalSearch(inputId) {
  var searchEl = document.getElementById(inputId);
  if (!searchEl) {
    return;
  }
  searchEl.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      var q = this.value.trim();
      if (q !== "") {
        window.location.href = "../produk/produk.html?cari=" + encodeURIComponent(q);
      } else {
        window.location.href = "../produk/produk.html";
      }
    }
  });
}

var KARSA_DEFAULT_PROFILE_SVG =
  '<svg class="karsa-nav-svg-profile" viewBox="0 0 24 24" width="19" height="19" ' +
  'fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true">' +
  '<circle cx="12" cy="8.5" r="3.4"></circle>' +
  '<path d="M5.5 19.2a6.8 6.8 0 0 1 13 0"></path>' +
  '</svg>';

function karsaSyncNavbarAvatar() {
  karsaEnsureSharedStyles();
  var loggedIn = karsaIsLoggedIn();
  var user = loggedIn ? karsaGetCurrentUser() : null;
  var fotoProfil = "";
  if (loggedIn) {
    if (user && user.fotoProfil) {
      fotoProfil = user.fotoProfil;
    } else {
      fotoProfil = localStorage.getItem("karsa_foto_profil") || "";
    }
  }

  var tombolProfil = document.querySelectorAll(
    "#berandaProfileLink, #katalogMemberLink, #produkMemberAuthLink, " +
    ".beranda-profile-link, .katalog-profile-link, .produk-profile-link, " +
    ".keranjang-profile-link, .pesanan-profile-link, .profil-avatar-btn"
  );

  var i;
  for (i = 0; i < tombolProfil.length; i++) {
    var el = tombolProfil[i];
    if (!el) {
      continue;
    }
    if (loggedIn && fotoProfil !== "") {
      el.classList.add("has-avatar-photo");
      el.innerHTML = "";
      var imgEl = document.createElement("img");
      imgEl.src = fotoProfil;
      imgEl.alt = "Foto Profil";
      imgEl.className = "karsa-nav-avatar-img";
      imgEl.onerror = (function (targetEl) {
        return function () {
          targetEl.classList.remove("has-avatar-photo");
          targetEl.innerHTML = KARSA_DEFAULT_PROFILE_SVG;
        };
      })(el);
      el.appendChild(imgEl);
    } else {
      el.classList.remove("has-avatar-photo");
      el.innerHTML = KARSA_DEFAULT_PROFILE_SVG;
    }
  }
}

function karsaSyncSidebarAvatar() {
  var user = karsaGetCurrentUser();
  var sidebarAvatars = document.querySelectorAll(".profil-sidebar-avatar");
  var i;
  for (i = 0; i < sidebarAvatars.length; i++) {
    if (user && user.fotoProfil) {
      sidebarAvatars[i].innerHTML =
        "<img src=\"" + user.fotoProfil + "\" alt=\"Foto Profil\" style=\"width:100%;height:100%;object-fit:cover;border-radius:50%;display:block;\">";
    } else if (user && user.nama) {
      sidebarAvatars[i].innerHTML = "<span>" + karsaEscapeHtml(user.nama.charAt(0).toUpperCase()) + "</span>";
    }
  }
}

function karsaInitDetailProdukPage() {
  var hargaSatuan = Number(document.body.getAttribute("data-harga-satuan") || 15000);
  var namaProdukDetail = document.body.getAttribute("data-nama-produk") || "Produk Karsa Merch";

  /* Sync latest name, price, image, and description from Dashboard (karsa_produk_list) */
  var produkLive = karsaCariProduk(namaProdukDetail);
  if (produkLive) {
    if (produkLive.nama) {
      namaProdukDetail = produkLive.nama;
      document.body.setAttribute("data-nama-produk", namaProdukDetail);
      var titleEl = document.querySelector(".produk-title");
      if (titleEl) {
        titleEl.innerText = namaProdukDetail;
      }
    }
    if (Number(produkLive.harga) > 0) {
      hargaSatuan = Number(produkLive.harga);
      document.body.setAttribute("data-harga-satuan", String(hargaSatuan));
      var priceTagEl = document.querySelector(".produk-price-tag");
      if (priceTagEl) {
        priceTagEl.innerText = karsaFormatRupiah(hargaSatuan);
      }
      var hargaInputEl = document.getElementById("hargaSatuanInput");
      if (hargaInputEl) {
        hargaInputEl.value = karsaFormatRupiah(hargaSatuan);
      }
    }
    if (produkLive.gambar) {
      var fotoEl = document.querySelector(".produk-photo-card img");
      if (fotoEl) {
        fotoEl.src = produkLive.gambar;
        fotoEl.alt = namaProdukDetail;
      }
    }
    if (produkLive.deskripsi) {
      var descBlocks = document.querySelectorAll(".produk-text-block");
      var dIdx;
      for (dIdx = 0; dIdx < descBlocks.length; dIdx++) {
        var h2 = descBlocks[dIdx].querySelector("h2");
        if (h2 && h2.innerText.toLowerCase().indexOf("deskripsi") !== -1) {
          var pDesc = descBlocks[dIdx].querySelector("p");
          if (pDesc) {
            pDesc.innerText = produkLive.deskripsi;
          }
        }
      }
    }
  }

  var jumlahInputEl = document.getElementById("jumlahInput");
  var totalPesananEl = document.getElementById("totalPesananNilai");
  var fileDesainInputEl = document.getElementById("fileDesainInput");
  var namaFileTerpilihEl = document.getElementById("namaFileTerpilih");
  var btnKeKeranjangEl = document.getElementById("btnKeKeranjang");
  var btnBayarSekarangEl = document.getElementById("btnBayarSekarang");
  var modeButtons = document.querySelectorAll(".produk-mode-btn");

  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("produkSearchInput");

  function getQtyValid() {
    var qty = 1;
    if (jumlahInputEl) {
      qty = Number(jumlahInputEl.value);
      if (qty < 1 || isNaN(qty)) {
        qty = 1;
      }
    }
    return qty;
  }

  function getActiveMode() {
    var activeBtn = document.querySelector(".produk-mode-btn.is-active");
    return activeBtn ? (activeBtn.getAttribute("data-mode") || "Print Outdoor") : "Print Outdoor";
  }

  function kumpulkanCatatanOrder() {
    var bagian = [];
    var bahanEl = document.getElementById("bahanInput");
    var finishingEl = document.getElementById("finishingInput");
    var catatanOrderEl = document.getElementById("catatanOrderInput");
    var catatanDesainEl = document.getElementById("catatanDesainInput");
    if (bahanEl && bahanEl.value.trim()) {
      bagian.push("Bahan: " + bahanEl.value.trim());
    }
    if (finishingEl && finishingEl.value.trim()) {
      bagian.push("Finishing: " + finishingEl.value.trim());
    }
    if (catatanOrderEl && catatanOrderEl.value.trim()) {
      bagian.push(catatanOrderEl.value.trim());
    }
    if (catatanDesainEl && catatanDesainEl.value.trim()) {
      bagian.push("Desain: " + catatanDesainEl.value.trim());
    }
    return bagian.join(" | ");
  }

  function getNamaFileDesain() {
    if (fileDesainInputEl && fileDesainInputEl.files && fileDesainInputEl.files.length > 0) {
      return fileDesainInputEl.files[0].name;
    }
    return "";
  }

  function hitungTotalProduk() {
    var qty = getQtyValid();
    var total = hargaSatuan * qty;
    if (totalPesananEl) {
      totalPesananEl.innerText = karsaFormatRupiah(total);
    }
    localStorage.setItem("karsa_produk_aktif", namaProdukDetail);
    localStorage.setItem("karsa_qty_aktif", String(qty));
    localStorage.setItem("karsa_total_aktif", String(total));
  }

  if (jumlahInputEl) {
    jumlahInputEl.addEventListener("input", hitungTotalProduk);
  }

  var i;
  for (i = 0; i < modeButtons.length; i++) {
    modeButtons[i].addEventListener("click", function () {
      var j;
      for (j = 0; j < modeButtons.length; j++) {
        modeButtons[j].classList.remove("is-active");
      }
      this.classList.add("is-active");
    });
  }

  if (fileDesainInputEl) {
    fileDesainInputEl.addEventListener("change", function () {
      if (namaFileTerpilihEl) {
        if (this.files && this.files.length > 0) {
          namaFileTerpilihEl.innerText = this.files[0].name;
        } else {
          namaFileTerpilihEl.innerText = "Belum ada file dipilih";
        }
      }
    });
  }

  if (btnKeKeranjangEl) {
    btnKeKeranjangEl.addEventListener("click", function (ev) {
      ev.preventDefault();
      hitungTotalProduk();
      if (!karsaIsLoggedIn()) {
        karsaRequireLogin("menambah \"" + namaProdukDetail + "\" ke keranjang", window.location.href);
        return;
      }
      karsaAddToCart({
        nama: namaProdukDetail,
        harga: hargaSatuan,
        qty: getQtyValid(),
        modeCetak: getActiveMode(),
        catatan: kumpulkanCatatanOrder(),
        fileDesain: getNamaFileDesain()
      });
      localStorage.removeItem("karsa_direct_checkout");
      window.location.href = "../keranjang/keranjang.html";
    });
  }

  if (btnBayarSekarangEl) {
    btnBayarSekarangEl.addEventListener("click", function (ev) {
      ev.preventDefault();
      hitungTotalProduk();
      if (!karsaIsLoggedIn()) {
        karsaRequireLogin("memesan \"" + namaProdukDetail + "\"", window.location.href);
        return;
      }
      var infoKatalog = karsaCariProduk(namaProdukDetail);
      var qty = getQtyValid();
      var directItem = {
        id: "direct-" + Date.now(),
        nama: infoKatalog ? infoKatalog.nama : namaProdukDetail,
        harga: hargaSatuan,
        qty: qty,
        gambar: infoKatalog ? infoKatalog.gambar : "../asset/logo.png",
        detailUrl: infoKatalog ? infoKatalog.detailUrl : window.location.pathname,
        modeCetak: getActiveMode(),
        catatan: kumpulkanCatatanOrder(),
        fileDesain: getNamaFileDesain()
      };
      localStorage.setItem("karsa_direct_checkout", JSON.stringify([directItem]));
      localStorage.setItem("karsa_total_checkout", String(hargaSatuan * qty));
      window.location.href = "../pesanan/pesanan.html";
    });
  }

  hitungTotalProduk();
}
