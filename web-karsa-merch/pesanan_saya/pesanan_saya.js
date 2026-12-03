if (karsaGuardMemberPage()) {
  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("pesananSayaSearchInput");
  karsaSyncSidebarAvatar();

  var filterTabs = document.querySelectorAll(".filter-tab-btn");
  var daftarPesananAreaEl = document.getElementById("daftarPesananArea");
  var countSemuaEl = document.getElementById("countSemuaPesanan");
  var countMenungguEl = document.getElementById("countMenungguBayar");
  var countBerjalanEl = document.getElementById("countSedangBerjalan");
  var countSelesaiEl = document.getElementById("countSelesai");

  var openLogoutModalBtnEl = document.getElementById("openLogoutModalBtn");
  var logoutModalOverlayEl = document.getElementById("logoutModalOverlay");
  var confirmLogoutYesBtnEl = document.getElementById("confirmLogoutYesBtn");
  var cancelLogoutNoBtnEl = document.getElementById("cancelLogoutNoBtn");

  var daftarOrders = karsaGetOrders();
  var tabFilterAktif = "Semua";

  function muatUlangPesanan() {
    daftarOrders = karsaGetOrders();
    perbaruiRingkasanAngka();
    renderDaftarPesanan(tabFilterAktif);
  }

  function perbaruiRingkasanAngka() {
    var semua = daftarOrders.length;
    var menunggu = 0;
    var berjalan = 0;
    var selesai = 0;
    var i;
    for (i = 0; i < daftarOrders.length; i++) {
      var st = daftarOrders[i].status || "Diproses";
      if (st === "Menunggu Pembayaran") {
        menunggu++;
      } else if (st === "Selesai") {
        selesai++;
      } else {
        berjalan++;
      }
    }
    if (countSemuaEl) countSemuaEl.innerText = String(semua);
    if (countMenungguEl) countMenungguEl.innerText = String(menunggu);
    if (countBerjalanEl) countBerjalanEl.innerText = String(berjalan);
    if (countSelesaiEl) countSelesaiEl.innerText = String(selesai);
  }

  function renderDaftarPesanan(filterAktif) {
    if (!daftarPesananAreaEl) {
      return;
    }
    var tersaring = [];
    var i;
    for (i = 0; i < daftarOrders.length; i++) {
      var ord = daftarOrders[i];
      var statusOrd = ord.status || "Diproses";
      if (filterAktif === "Semua" || statusOrd === filterAktif) {
        tersaring.push(ord);
      }
    }

    if (tersaring.length === 0) {
      daftarPesananAreaEl.innerHTML =
        "<p class=\"pesanan-kosong-teks\">Belum ada pesanan pada tab " + karsaEscapeHtml(filterAktif) + ".</p>";
      return;
    }

    var html = "";
    for (i = 0; i < tersaring.length; i++) {
      var o = tersaring[i];
      var itemPertama = (o.items && o.items.length > 0) ? o.items[0] : null;
      var thumbImg = itemPertama
        ? (itemPertama.gambar || karsaGetGambarProduk(itemPertama.nama))
        : "../asset/logo.png";
      var ringkasanNama = itemPertama ? itemPertama.nama : "Pesanan Karsa Merch";
      if (o.items && o.items.length > 1) {
        ringkasanNama += " (+" + (o.items.length - 1) + " produk lainnya)";
      }

      html +=
        "<div class=\"pesanan-item-card\">" +
        "  <div class=\"pesanan-item-left\">" +
        "    <div class=\"pesanan-item-thumb\">" +
        "      <img src=\"" + karsaEscapeHtml(thumbImg) + "\" alt=\"" + karsaEscapeHtml(ringkasanNama) + "\">" +
        "    </div>" +
        "    <div class=\"pesanan-item-meta\">" +
        "      <strong>" + karsaEscapeHtml(o.id) + " &mdash; " + karsaEscapeHtml(ringkasanNama) + "</strong>" +
        "      <span class=\"pesanan-item-sub\">Metode: " + karsaEscapeHtml(o.metode || "-") + " &bull; " + karsaEscapeHtml(o.waktu || "") + "</span>" +
        "      <strong style=\"color:#0f4c53;\">" + karsaFormatRupiah(o.total) + "</strong>" +
        "    </div>" +
        "  </div>" +
        "  <span class=\"pesanan-badge-status\">" + karsaEscapeHtml(o.status || "Diproses") + "</span>" +
        "</div>";
    }
    daftarPesananAreaEl.innerHTML = html;
  }

  var idxTab;
  for (idxTab = 0; idxTab < filterTabs.length; idxTab++) {
    filterTabs[idxTab].addEventListener("click", function () {
      var j;
      for (j = 0; j < filterTabs.length; j++) {
        filterTabs[j].classList.remove("is-active");
      }
      this.classList.add("is-active");
      tabFilterAktif = this.getAttribute("data-filter") || "Semua";
      renderDaftarPesanan(tabFilterAktif);
    });
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === "karsa_all_orders" || (ev.key && ev.key.indexOf("karsa_orders_") === 0)) {
      muatUlangPesanan();
    }
  });

  perbaruiRingkasanAngka();
  renderDaftarPesanan("Semua");

  function bukaModalLogout() {
    if (logoutModalOverlayEl) {
      logoutModalOverlayEl.classList.add("is-open");
      logoutModalOverlayEl.setAttribute("aria-hidden", "false");
    }
  }

  function tutupModalLogout() {
    if (logoutModalOverlayEl) {
      logoutModalOverlayEl.classList.remove("is-open");
      logoutModalOverlayEl.setAttribute("aria-hidden", "true");
    }
  }

  if (openLogoutModalBtnEl) openLogoutModalBtnEl.addEventListener("click", bukaModalLogout);
  if (cancelLogoutNoBtnEl) cancelLogoutNoBtnEl.addEventListener("click", tutupModalLogout);
  if (logoutModalOverlayEl) {
    logoutModalOverlayEl.addEventListener("click", function (event) {
      if (event.target === logoutModalOverlayEl) tutupModalLogout();
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") tutupModalLogout();
  });
  if (confirmLogoutYesBtnEl) {
    confirmLogoutYesBtnEl.addEventListener("click", function () {
      karsaLogout();
    });
  }
}
