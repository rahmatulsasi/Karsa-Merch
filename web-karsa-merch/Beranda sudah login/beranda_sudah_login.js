if (!karsaIsLoggedIn()) {
  window.location.replace("../Beranda/beranda.html");
}

function renderBerandaLoginProdukDariStorage() {
  var daftar = karsaGetProdukList();
  var bestGrid = document.querySelector(".beranda-bestseller-grid");
  var miniGrid = document.querySelector(".beranda-mini-grid");
  var i;

  if (bestGrid) {
    var bestHtml = "";
    var maxBest = Math.min(4, daftar.length);
    for (i = 0; i < maxBest; i++) {
      var p = daftar[i];
      var detailHref = p.detailUrl || ("../produk/detail_produk.html?id=" + encodeURIComponent(p.id || p.kode || ""));
      var hargaLabel = "Rp. " + (Number(p.harga) || 0).toLocaleString("id-ID");
      bestHtml +=
        "<article class=\"beranda-product-card\" data-product=\"" + karsaEscapeHtml(p.nama) + "\" data-price=\"" + (Number(p.harga) || 0) + "\" data-category=\"" + karsaEscapeHtml(p.kategori || "") + "\">" +
        "  <a href=\"" + karsaEscapeHtml(detailHref) + "\" class=\"beranda-product-link\">" +
        "    <div class=\"beranda-product-img\"><img src=\"" + karsaEscapeHtml(p.gambar || "../asset/logo.png") + "\" alt=\"" + karsaEscapeHtml(p.nama) + "\"></div>" +
        "    <div class=\"beranda-product-info\">" +
        "      <h3>" + karsaEscapeHtml(p.nama) + "</h3>" +
        "      <p class=\"beranda-price\">" + karsaEscapeHtml(hargaLabel) + "</p>" +
        "    </div>" +
        "  </a>" +
        "  <div class=\"beranda-actions-bar\">" +
        "    <a href=\"../keranjang/keranjang.html\" class=\"beranda-cart-add\" aria-label=\"Tambah " + karsaEscapeHtml(p.nama) + " ke keranjang\">&#128722;</a>" +
        "    <a href=\"" + karsaEscapeHtml(detailHref) + "\" class=\"beranda-order-now\">Pesan Sekarang</a>" +
        "  </div>" +
        "</article>";
    }
    bestGrid.innerHTML = bestHtml;
  }

  if (miniGrid) {
    var miniHtml = "";
    for (i = 4; i < daftar.length; i++) {
      var pm = daftar[i];
      var detailHrefM = pm.detailUrl || ("../produk/detail_produk.html?id=" + encodeURIComponent(pm.id || pm.kode || ""));
      var hargaLabelM = "Rp. " + (Number(pm.harga) || 0).toLocaleString("id-ID");
      miniHtml +=
        "<article class=\"beranda-mini-card\" data-product=\"" + karsaEscapeHtml(pm.nama) + "\" data-price=\"" + (Number(pm.harga) || 0) + "\" data-category=\"" + karsaEscapeHtml(pm.kategori || "") + "\">" +
        "  <a href=\"" + karsaEscapeHtml(detailHrefM) + "\" class=\"beranda-mini-link\">" +
        "    <div class=\"beranda-mini-img\"><img src=\"" + karsaEscapeHtml(pm.gambar || "../asset/logo.png") + "\" alt=\"" + karsaEscapeHtml(pm.nama) + "\"></div>" +
        "    <div class=\"beranda-mini-info\">" +
        "      <h3>" + karsaEscapeHtml(pm.nama) + "</h3>" +
        "      <p class=\"beranda-price\">" + karsaEscapeHtml(hargaLabelM) + "</p>" +
        "    </div>" +
        "  </a>" +
        "  <div class=\"beranda-mini-actions\">" +
        "    <a href=\"../keranjang/keranjang.html\" class=\"beranda-cart-add sm\" aria-label=\"Tambah " + karsaEscapeHtml(pm.nama) + "\">&#128722;</a>" +
        "    <a href=\"" + karsaEscapeHtml(detailHrefM) + "\" class=\"beranda-order-now sm\">Pesan Sekarang</a>" +
        "  </div>" +
        "</article>";
    }
    miniGrid.innerHTML = miniHtml;
  }

  karsaInitCatalogCardActions();
}

renderBerandaLoginProdukDariStorage();
karsaSyncNavbarAndLinks();
karsaInitGlobalSearch("berandaLoginSearchInput");

var berandaLoginSearchEl = document.getElementById("berandaLoginSearchInput");

if (berandaLoginSearchEl) {
  berandaLoginSearchEl.addEventListener("input", function () {
    var kataKunci = this.value.toLowerCase().trim();
    var kartuProduk = document.querySelectorAll(".beranda-product-card, .beranda-mini-card");
    var i;
    for (i = 0; i < kartuProduk.length; i++) {
      var namaProduk = (kartuProduk[i].getAttribute("data-product") || "").toLowerCase();
      var kategoriProduk = (kartuProduk[i].getAttribute("data-category") || "").toLowerCase();
      if (kataKunci === "" || namaProduk.indexOf(kataKunci) !== -1 || kategoriProduk.indexOf(kataKunci) !== -1) {
        kartuProduk[i].style.display = "flex";
      } else {
        kartuProduk[i].style.display = "none";
      }
    }
  });
}

window.addEventListener("storage", function (ev) {
  if (ev.key === "karsa_produk_list") {
    renderBerandaLoginProdukDariStorage();
  }
});
