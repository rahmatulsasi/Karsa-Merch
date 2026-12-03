var katalogSearchInputEl = document.getElementById("katalogSearchInput");
var katalogEmptyMsgEl = document.getElementById("katalogEmptyMsg");
var katalogGridEl = document.getElementById("katalogGrid");

var filterPills = document.querySelectorAll(".filter-pill");
var kategoriAktif = "semua";

karsaSyncNavbarAndLinks();

function renderKatalogDariStorage() {
  if (!katalogGridEl) {
    return;
  }
  var daftar = karsaGetProdukList();
  var html = "";
  var i;
  for (i = 0; i < daftar.length; i++) {
    var p = daftar[i];
    var katSlug = p.kategoriSlug || "tas-aksesoris";
    var detailHref = p.detailUrl || ("detail_produk.html?id=" + encodeURIComponent(p.id || p.kode || ""));
    var imgSrc = p.gambar || "../asset/logo.png";
    var hargaLabel = "Rp. " + (Number(p.harga) || 0).toLocaleString("id-ID");

    html +=
      "<article class=\"katalog-card\" data-product=\"" + karsaEscapeHtml(p.nama) + "\" data-category=\"" + karsaEscapeHtml(katSlug) + "\">" +
      "  <a href=\"" + karsaEscapeHtml(detailHref) + "\" class=\"katalog-card-link\">" +
      "    <div class=\"katalog-card-img\">" +
      "      <img src=\"" + karsaEscapeHtml(imgSrc) + "\" alt=\"" + karsaEscapeHtml(p.nama) + "\">" +
      "    </div>" +
      "    <div class=\"katalog-card-info\">" +
      "      <h3>" + karsaEscapeHtml(p.nama) + "</h3>" +
      "      <p class=\"katalog-price\">" + karsaEscapeHtml(hargaLabel) + "</p>" +
      "    </div>" +
      "  </a>" +
      "  <div class=\"katalog-actions-bar\">" +
      "    <a href=\"../keranjang/keranjang.html\" class=\"katalog-cart-btn\" aria-label=\"Tambah " + karsaEscapeHtml(p.nama) + " ke keranjang\">&#128722;</a>" +
      "    <a href=\"" + karsaEscapeHtml(detailHref) + "\" class=\"katalog-order-btn\">Pesan Sekarang</a>" +
      "  </div>" +
      "</article>";
  }
  katalogGridEl.innerHTML = html;
  karsaInitCatalogCardActions();
}

function terapkanFilterDanCari() {
  var kartuKatalog = document.querySelectorAll(".katalog-card");
  var kataKunci = katalogSearchInputEl ? katalogSearchInputEl.value.toLowerCase().trim() : "";
  var jumlahTampil = 0;
  var i;
  for (i = 0; i < kartuKatalog.length; i++) {
    var katKartu = (kartuKatalog[i].getAttribute("data-category") || "").toLowerCase();
    var namaProduk = (kartuKatalog[i].getAttribute("data-product") || "").toLowerCase();
    var cocokKategori = kategoriAktif === "semua" || katKartu === kategoriAktif;
    var cocokKata =
      kataKunci === "" ||
      namaProduk.indexOf(kataKunci) !== -1 ||
      katKartu.indexOf(kataKunci) !== -1;

    if (cocokKategori && cocokKata) {
      kartuKatalog[i].style.display = "flex";
      jumlahTampil = jumlahTampil + 1;
    } else {
      kartuKatalog[i].style.display = "none";
    }
  }
  if (katalogEmptyMsgEl) {
    katalogEmptyMsgEl.style.display = jumlahTampil === 0 ? "block" : "none";
  }
}

function aktifkanTombolFilter(kategoriDipilih) {
  kategoriAktif = kategoriDipilih || "semua";
  var k;
  for (k = 0; k < filterPills.length; k++) {
    var nilaiBtn = filterPills[k].getAttribute("data-filter") || "";
    if (nilaiBtn === kategoriAktif) {
      filterPills[k].classList.add("is-active");
    } else {
      filterPills[k].classList.remove("is-active");
    }
  }
  terapkanFilterDanCari();
}

renderKatalogDariStorage();

var j;
for (j = 0; j < filterPills.length; j++) {
  filterPills[j].addEventListener("click", function () {
    var kat = this.getAttribute("data-filter") || "semua";
    aktifkanTombolFilter(kat);
  });
}

/* Support query params ?kategori=... and ?cari=... and ?produk=... */
var params = new URLSearchParams(window.location.search);
var katDariUrl = params.get("kategori");
var cariDariUrl = params.get("cari") || params.get("produk");

if (cariDariUrl && katalogSearchInputEl) {
  katalogSearchInputEl.value = cariDariUrl;
}
if (katDariUrl) {
  aktifkanTombolFilter(katDariUrl);
} else {
  terapkanFilterDanCari();
}

if (katalogSearchInputEl) {
  katalogSearchInputEl.addEventListener("input", terapkanFilterDanCari);
}

/* Live sync when Admin adds/edits/deletes products in Dashboard */
window.addEventListener("storage", function (ev) {
  if (ev.key === "karsa_produk_list") {
    renderKatalogDariStorage();
    terapkanFilterDanCari();
  }
});
