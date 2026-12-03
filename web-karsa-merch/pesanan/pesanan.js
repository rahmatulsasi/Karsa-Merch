if (karsaGuardMemberPage()) {
  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("pesananSearchInput");

  /* Sesuaikan nama file gambar QRIS di folder asset/ jika berbeda */
  var QRIS_IMAGE_PATH = "../asset/qris.jpeg";

  /* Form Elements */
  var orderNamaEl = document.getElementById("orderNamaLengkap");
  var orderAlamatEl = document.getElementById("orderAlamat");
  var orderDetailAlamatEl = document.getElementById("orderDetailAlamat");
  var orderKotaEl = document.getElementById("orderKota");
  var orderProvinsiEl = document.getElementById("orderProvinsi");
  var orderKodePosEl = document.getElementById("orderKodePos");
  var orderTelpEl = document.getElementById("orderNoTelepon");
  var simpanAlamatCheckEl = document.getElementById("gunakanAlamatPengiriman");
  var pesananFormErrorEl = document.getElementById("pesananFormError");

  /* Shipping Elements */
  var shippingTabBtns = document.querySelectorAll(".shipping-tab-btn");
  var shippingCourierListEl = document.getElementById("shippingCourierList");
  var shippingPickupInfoEl = document.getElementById("shippingPickupInfo");
  var shippingOptionCards = document.querySelectorAll(".shipping-option-card");

  /* Summary Elements */
  var ringkasanContainerEl = document.getElementById("ringkasanItemsContainer");
  var ringkasanSubtotalEl = document.getElementById("ringkasanSubtotal");
  var ringkasanShipNoteEl = document.getElementById("ringkasanShipNote");
  var ringkasanOngkirEl = document.getElementById("ringkasanOngkir");
  var ringkasanTotalEl = document.getElementById("ringkasanTotal");

  /* Payment Method Elements */
  var miniTiles = document.querySelectorAll(".payment-mini-tile");
  var metodeTerpilihLabelEl = document.getElementById("metodeTerpilihLabel");
  var metodeInlineInstruksiEl = document.getElementById("metodeInlineInstruksi");
  var konfirmasiPesananBtnEl = document.getElementById("konfirmasiPesananBtn");

  /* Modal Elements */
  var pilihMetodeOverlayEl = document.getElementById("pilihMetodeOverlay");
  var tutupMetodeBackBtnEl = document.getElementById("tutupMetodeBackBtn");
  var modalCards = document.querySelectorAll(".metode-grad-card");
  var instruksiTeksEl = document.getElementById("instruksiTeks");
  var bayarSekarangModalBtnEl = document.getElementById("bayarSekarangModalBtn");

  var suksesBayarOverlayEl = document.getElementById("suksesBayarOverlay");
  var tutupSuksesBackBtnEl = document.getElementById("tutupSuksesBackBtn");
  var suksesMetodeEl = document.getElementById("suksesMetodePembayaran");
  var suksesTotalEl = document.getElementById("suksesTotalPembayaran");
  var suksesWaktuEl = document.getElementById("suksesWaktuPembayaran");

  var metodeAktif = "";
  var isDirectCheckout = false;
  var checkoutItems = [];
  var subtotalCheckout = 0;
  var jenisPengiriman = "kurir";
  var ekspedisiDipilih = "AnterAja • Reguler";
  var ongkirDipilih = 21600;
  var ongkirAktif = 21600;
  var totalCheckout = 0;

  /* Timer State */
  var timerIntervalId = null;
  var sisaDetikTimer = 0;
  var timerAktifUntukMetode = "";

  /* Prefill User Data */
  var currentUser = karsaGetCurrentUser();
  if (currentUser) {
    if (orderNamaEl && currentUser.nama) {
      orderNamaEl.value = currentUser.nama;
    }
    if (orderAlamatEl && currentUser.alamatLengkap) {
      orderAlamatEl.value = currentUser.alamatLengkap;
    }
    if (orderDetailAlamatEl && currentUser.catatanKurir) {
      orderDetailAlamatEl.value = currentUser.catatanKurir;
    }
    if (orderKotaEl && currentUser.kota) {
      orderKotaEl.value = currentUser.kota;
    }
    if (orderKodePosEl && currentUser.kodepos) {
      orderKodePosEl.value = currentUser.kodepos;
    }
    if (orderTelpEl && currentUser.telp) {
      orderTelpEl.value = currentUser.telp;
    }
  }

  function formatSisaWaktu(detik) {
    var d = Number(detik) || 0;
    if (d < 0) {
      d = 0;
    }
    var jam = Math.floor(d / 3600);
    var menit = Math.floor((d % 3600) / 60);
    var sisaDetik = d % 60;
    var strMenit = menit < 10 ? "0" + menit : String(menit);
    var strDetik = sisaDetik < 10 ? "0" + sisaDetik : String(sisaDetik);
    if (jam > 0) {
      var strJam = jam < 10 ? "0" + jam : String(jam);
      return strJam + ":" + strMenit + ":" + strDetik;
    }
    return strMenit + ":" + strDetik;
  }

  function getDurasiDefaultDetik(namaMetode) {
    var u = (namaMetode || "").toUpperCase();
    if (u === "QRIS") return 15 * 60;          /* 15:00 menit */
    if (u === "VIRTUAL ACCOUNT") return 60 * 60; /* 01:00:00 (60 menit) */
    if (u === "TRANSFER BANK") return 120 * 60;  /* 02:00:00 (120 menit) */
    return 0;
  }

  function hentikanTimerPembayaran() {
    if (timerIntervalId !== null) {
      clearInterval(timerIntervalId);
      timerIntervalId = null;
    }
  }

  function perbaruiTampilanTimerDom() {
    var timerSpans = document.querySelectorAll(".payment-timer-value");
    var i;
    for (i = 0; i < timerSpans.length; i++) {
      timerSpans[i].innerText = formatSisaWaktu(sisaDetikTimer);
    }
  }

  function mulaiTimerPembayaran(namaMetode, paksaReset) {
    var durasi = getDurasiDefaultDetik(namaMetode);
    if (durasi <= 0) {
      hentikanTimerPembayaran();
      sisaDetikTimer = 0;
      timerAktifUntukMetode = "";
      return;
    }

    if (paksaReset || timerAktifUntukMetode !== namaMetode || sisaDetikTimer <= 0) {
      hentikanTimerPembayaran();
      timerAktifUntukMetode = namaMetode;
      sisaDetikTimer = durasi;
    }

    if (timerIntervalId === null) {
      timerIntervalId = setInterval(function () {
        if (sisaDetikTimer > 0) {
          sisaDetikTimer = sisaDetikTimer - 1;
          perbaruiTampilanTimerDom();
          if (sisaDetikTimer === 0) {
            hentikanTimerPembayaran();
            renderInstruksiPembayaran();
          }
        }
      }, 1000);
    }
  }

  function renderInstruksiPembayaran() {
    if (!metodeAktif) {
      return;
    }
    var instruksiHtml = getDetailInstruksiHtml(metodeAktif);
    if (metodeInlineInstruksiEl) {
      metodeInlineInstruksiEl.innerHTML = instruksiHtml;
      metodeInlineInstruksiEl.classList.add("is-visible");
    }
    if (instruksiTeksEl) {
      instruksiTeksEl.innerHTML = instruksiHtml;
    }
    pasangEventReloadTimer();
  }

  function pasangEventReloadTimer() {
    var tombolReload = document.querySelectorAll(".timer-reload-btn");
    var i;
    for (i = 0; i < tombolReload.length; i++) {
      tombolReload[i].addEventListener("click", function () {
        if (metodeAktif) {
          mulaiTimerPembayaran(metodeAktif, true);
          renderInstruksiPembayaran();
        }
      });
    }
  }

  function perbaruiRingkasanTotal() {
    if (checkoutItems.length === 0) {
      ongkirAktif = 0;
      totalCheckout = 0;
    } else if (jenisPengiriman === "toko") {
      ongkirAktif = 0;
      totalCheckout = subtotalCheckout;
    } else {
      ongkirAktif = ongkirDipilih;
      totalCheckout = subtotalCheckout + ongkirAktif;
    }

    if (ringkasanSubtotalEl) {
      ringkasanSubtotalEl.innerText = karsaFormatRupiah(subtotalCheckout);
    }

    if (ringkasanShipNoteEl) {
      if (jenisPengiriman === "toko") {
        ringkasanShipNoteEl.innerText = "(Ambil di Toko)";
      } else {
        ringkasanShipNoteEl.innerText = "(" + ekspedisiDipilih + ")";
      }
    }

    if (ringkasanOngkirEl) {
      if (jenisPengiriman === "toko") {
        ringkasanOngkirEl.innerText = "Rp 0 (Gratis)";
      } else {
        ringkasanOngkirEl.innerText = karsaFormatRupiah(ongkirAktif);
      }
    }

    if (ringkasanTotalEl) {
      ringkasanTotalEl.innerText = karsaFormatRupiah(totalCheckout);
    }

    localStorage.setItem("karsa_total_checkout", String(totalCheckout));

    if (metodeAktif) {
      renderInstruksiPembayaran();
    }
  }

  function aturJenisPengiriman(tipe) {
    jenisPengiriman = tipe === "toko" ? "toko" : "kurir";
    var i;
    for (i = 0; i < shippingTabBtns.length; i++) {
      var btnTipe = shippingTabBtns[i].getAttribute("data-shipping-type") || "kurir";
      if (btnTipe === jenisPengiriman) {
        shippingTabBtns[i].classList.add("is-active");
        shippingTabBtns[i].setAttribute("aria-selected", "true");
      } else {
        shippingTabBtns[i].classList.remove("is-active");
        shippingTabBtns[i].setAttribute("aria-selected", "false");
      }
    }

    if (shippingCourierListEl) {
      shippingCourierListEl.style.display = jenisPengiriman === "kurir" ? "flex" : "none";
    }
    if (shippingPickupInfoEl) {
      if (jenisPengiriman === "toko") {
        shippingPickupInfoEl.removeAttribute("hidden");
      } else {
        shippingPickupInfoEl.setAttribute("hidden", "");
      }
    }

    perbaruiRingkasanTotal();
  }

  function pilihEkspedisi(cardEl) {
    if (!cardEl) {
      return;
    }
    var i;
    for (i = 0; i < shippingOptionCards.length; i++) {
      shippingOptionCards[i].classList.remove("is-selected");
      shippingOptionCards[i].setAttribute("aria-checked", "false");
    }
    cardEl.classList.add("is-selected");
    cardEl.setAttribute("aria-checked", "true");

    ekspedisiDipilih = cardEl.getAttribute("data-courier") || "AnterAja • Reguler";
    ongkirDipilih = Number(cardEl.getAttribute("data-cost") || 0);
    perbaruiRingkasanTotal();
  }

  /* Bind Shipping Tabs */
  var idxShipTab;
  for (idxShipTab = 0; idxShipTab < shippingTabBtns.length; idxShipTab++) {
    shippingTabBtns[idxShipTab].addEventListener("click", function () {
      var tipeDipilih = this.getAttribute("data-shipping-type") || "kurir";
      aturJenisPengiriman(tipeDipilih);
    });
  }

  /* Bind Courier Option Cards */
  var idxShipOpt;
  for (idxShipOpt = 0; idxShipOpt < shippingOptionCards.length; idxShipOpt++) {
    shippingOptionCards[idxShipOpt].addEventListener("click", function () {
      pilihEkspedisi(this);
    });
  }

  /* Load Checkout Items (direct checkout from detail page OR cart items) */
  function muatItemCheckout() {
    var directRaw = localStorage.getItem("karsa_direct_checkout");
    var directArr = karsaParseJson(directRaw, null);
    if (Array.isArray(directArr) && directArr.length > 0) {
      isDirectCheckout = true;
      checkoutItems = directArr;
    } else {
      isDirectCheckout = false;
      checkoutItems = karsaGetCart();
    }

    subtotalCheckout = 0;
    if (!ringkasanContainerEl) {
      return;
    }

    if (checkoutItems.length === 0) {
      ringkasanContainerEl.innerHTML =
        "<p style=\"font-size:0.84rem;color:#5c6b6d;padding:8px 0;\">Belum ada produk dipilih. <a href=\"../produk/produk.html\" style=\"color:#e65f2b;font-weight:700;\">Pilih Produk</a></p>";
      perbaruiRingkasanTotal();
      return;
    }

    var html = "";
    var i;
    for (i = 0; i < checkoutItems.length; i++) {
      var item = checkoutItems[i];
      var qty = Number(item.qty) || 1;
      var harga = Number(item.harga) || 0;
      var sub = qty * harga;
      subtotalCheckout += sub;
      var imgUrl = item.gambar || karsaGetGambarProduk(item.nama);

      html +=
        "<div class=\"ringkasan-item-card\">" +
        "  <div class=\"ringkasan-thumb\">" +
        "    <img src=\"" + karsaEscapeHtml(imgUrl) + "\" alt=\"" + karsaEscapeHtml(item.nama) + "\">" +
        "  </div>" +
        "  <div class=\"ringkasan-item-detail\">" +
        "    <strong>" + karsaEscapeHtml(item.nama) + "</strong>" +
        "    <span>Jumlah: " + qty + " pcs</span>" +
        (item.modeCetak ? "<span>Mode: " + karsaEscapeHtml(item.modeCetak) + "</span>" : "") +
        "    <strong>" + karsaFormatRupiah(sub) + "</strong>" +
        "  </div>" +
        "</div>";
    }

    ringkasanContainerEl.innerHTML = html;
    perbaruiRingkasanTotal();
  }

  function buatHtmlBadgeTimer() {
    if (sisaDetikTimer <= 0) {
      return "<span class=\"payment-timer-badge is-expired\">Waktu Habis (00:00)</span>";
    }
    return (
      "<span class=\"payment-timer-badge\">" +
      "<span>Batas Waktu:</span>" +
      "<span class=\"payment-timer-value\">" + formatSisaWaktu(sisaDetikTimer) + "</span>" +
      "</span>"
    );
  }

  function buatHtmlPeringatanHabis() {
    if (sisaDetikTimer > 0) {
      return "";
    }
    return (
      "<div class=\"timer-expired-box\">" +
      "  <span>Waktu pembayaran telah habis. Muat ulang untuk mendapatkan batas waktu baru.</span>" +
      "  <button type=\"button\" class=\"timer-reload-btn\">Muat Ulang Waktu</button>" +
      "</div>"
    );
  }

  function getDetailInstruksiHtml(namaMetode) {
    var m = (namaMetode || "").toUpperCase();
    var nominalStr = karsaFormatRupiah(totalCheckout);

    if (m === "QRIS") {
      return (
        "<div class=\"instruksi-header\">" +
        "  <span class=\"instruksi-title\">Pembayaran via QRIS</span>" +
        "  " + buatHtmlBadgeTimer() +
        "</div>" +
        buatHtmlPeringatanHabis() +
        "<div class=\"instruksi-nominal-bar\">" +
        "  <span>Total Tagihan (Subtotal + Ongkir)</span>" +
        "  <strong>" + nominalStr + "</strong>" +
        "</div>" +
        "<div class=\"qris-preview-wrap\">" +
        "  <div class=\"qris-image-frame\">" +
        "    <img src=\"" + QRIS_IMAGE_PATH + "\" alt=\"Kode QRIS Pembayaran Karsa Merch\">" +
        "  </div>" +
        "  <p class=\"qris-merchant-info\">" +
        "    Merchant: <strong>Karsa Merch Malang (Warung Bu Ima)</strong><br>" +
        "    NMID: ID1026567182732" +
        "  </p>" +
        "</div>" +
        "<ol class=\"instruksi-steps\">" +
        "  <li>Buka aplikasi e-wallet (GoPay, OVO, DANA, ShopeePay) atau m-banking Anda.</li>" +
        "  <li>Pilih menu <strong>Scan QRIS</strong> lalu arahkan kamera ke kode QR di atas.</li>" +
        "  <li>Pastikan nominal sesuai <strong>" + nominalStr + "</strong>, lalu selesaikan pembayaran sebelum waktu habis.</li>" +
        "</ol>"
      );
    }

    if (m === "VIRTUAL ACCOUNT") {
      return (
        "<div class=\"instruksi-header\">" +
        "  <span class=\"instruksi-title\">Virtual Account (Verifikasi Otomatis)</span>" +
        "  " + buatHtmlBadgeTimer() +
        "</div>" +
        buatHtmlPeringatanHabis() +
        "<div class=\"instruksi-nominal-bar\">" +
        "  <span>Total Tagihan (Subtotal + Ongkir)</span>" +
        "  <strong>" + nominalStr + "</strong>" +
        "</div>" +
        "<ul class=\"instruksi-rekening-list\">" +
        "  <li><span class=\"rek-bank\">BCA Virtual Account</span><span class=\"rek-nomor\">8801 0812 3456 7890</span></li>" +
        "  <li><span class=\"rek-bank\">BRI Virtual Account</span><span class=\"rek-nomor\">8881 0812 3456 7890</span></li>" +
        "  <li><span class=\"rek-bank\">Mandiri / BNI VA</span><span class=\"rek-nomor\">8902 0812 3456 7890</span></li>" +
        "</ul>" +
        "<p class=\"instruksi-owner-note\">Atas nama: <strong>Karsa Merch Malang</strong></p>" +
        "<ol class=\"instruksi-steps\">" +
        "  <li>Pilih menu <strong>Transfer Virtual Account</strong> di m-banking atau ATM bank Anda.</li>" +
        "  <li>Masukkan nomor Virtual Account di atas dan periksa nama penerima <strong>Karsa Merch Malang</strong>.</li>" +
        "  <li>Konfirmasi pembayaran sebesar <strong>" + nominalStr + "</strong> sebelum batas waktu berakhir.</li>" +
        "</ol>"
      );
    }

    if (m === "TRANSFER BANK") {
      return (
        "<div class=\"instruksi-header\">" +
        "  <span class=\"instruksi-title\">Transfer Bank Toko</span>" +
        "  " + buatHtmlBadgeTimer() +
        "</div>" +
        buatHtmlPeringatanHabis() +
        "<div class=\"instruksi-nominal-bar\">" +
        "  <span>Total Tagihan (Subtotal + Ongkir)</span>" +
        "  <strong>" + nominalStr + "</strong>" +
        "</div>" +
        "<ul class=\"instruksi-rekening-list\">" +
        "  <li><span class=\"rek-bank\">Bank BCA</span><span class=\"rek-nomor\">4480 9123 77</span></li>" +
        "  <li><span class=\"rek-bank\">Bank BRI</span><span class=\"rek-nomor\">0051 0102 9988 532</span></li>" +
        "</ul>" +
        "<p class=\"instruksi-owner-note\">Atas nama: <strong>Karsa Merch Malang</strong></p>" +
        "<ol class=\"instruksi-steps\">" +
        "  <li>Lakukan transfer ke salah satu rekening resmi <strong>Karsa Merch Malang</strong> di atas.</li>" +
        "  <li>Pastikan nominal transfer tepat sebesar <strong>" + nominalStr + "</strong>.</li>" +
        "  <li>Simpan bukti transfer Anda lalu tekan tombol konfirmasi untuk memproses pesanan.</li>" +
        "</ol>"
      );
    }

    if (m === "BAYAR DI TEMPAT") {
      return (
        "<div class=\"instruksi-header\">" +
        "  <span class=\"instruksi-title\">Bayar di Tempat (COD / Tunai)</span>" +
        "  <span class=\"payment-timer-badge is-cod-badge\">Bayar Saat Diterima</span>" +
        "</div>" +
        "<div class=\"instruksi-nominal-bar\">" +
        "  <span>Total Bayar Tunai</span>" +
        "  <strong>" + nominalStr + "</strong>" +
        "</div>" +
        "<div class=\"instruksi-cod-box\">" +
        "  Tidak perlu transfer di awal. Siapkan uang tunai pas sesuai total tagihan saat kurir mengantar paket ke alamat Anda, atau saat mengambil pesanan langsung di toko <strong>Karsa Merch Malang</strong> (Jl. Suropati Purwantoro, Blimbing)." +
        "</div>" +
        "<ol class=\"instruksi-steps\">" +
        "  <li>Klik <strong>Konfirmasi Pesanan</strong> dan selesaikan konfirmasi untuk memproses pesanan Anda.</li>" +
        "  <li>Siapkan uang tunai sebesar <strong>" + nominalStr + "</strong>.</li>" +
        "  <li>Serahkan pembayaran langsung kepada kurir saat paket diterima atau ke kasir toko saat pengambilan.</li>" +
        "</ol>"
      );
    }

    return "Pilih salah satu metode pembayaran di atas untuk melihat detail instruksi.";
  }

  function normalisasiNamaMetode(raw) {
    var u = String(raw || "").trim().toUpperCase();
    if (u === "QRIS") return "QRIS";
    if (u === "VIRTUAL ACCOUNT") return "Virtual Account";
    if (u === "TRANSFER BANK") return "Transfer Bank";
    if (u === "BAYAR DI TEMPAT" || u === "COD") return "Bayar di Tempat";
    return raw || "";
  }

  function pilihMetodePembayaran(namaMetode) {
    var metodeBaru = normalisasiNamaMetode(namaMetode);
    var gantiMetode = metodeBaru !== metodeAktif;
    metodeAktif = metodeBaru;
    var upper = metodeAktif.toUpperCase();
    var i;

    /* Sync mini tiles on page */
    for (i = 0; i < miniTiles.length; i++) {
      var tileMethod = (miniTiles[i].getAttribute("data-open-method") || "").toUpperCase();
      if (tileMethod === upper) {
        miniTiles[i].classList.add("is-selected");
        miniTiles[i].setAttribute("aria-pressed", "true");
      } else {
        miniTiles[i].classList.remove("is-selected");
        miniTiles[i].setAttribute("aria-pressed", "false");
      }
    }

    /* Sync modal gradient cards */
    for (i = 0; i < modalCards.length; i++) {
      var cardMethod = (modalCards[i].getAttribute("data-method") || "").toUpperCase();
      modalCards[i].classList.remove("is-active-orange", "is-active-teal");
      if (cardMethod === upper) {
        if (modalCards[i].classList.contains("is-va")) {
          modalCards[i].classList.add("is-active-teal");
        } else {
          modalCards[i].classList.add("is-active-orange");
        }
      }
    }

    mulaiTimerPembayaran(metodeAktif, gantiMetode);

    if (metodeTerpilihLabelEl) {
      metodeTerpilihLabelEl.innerText = "Metode dipilih: " + metodeAktif;
    }

    renderInstruksiPembayaran();

    if (pesananFormErrorEl) {
      pesananFormErrorEl.classList.remove("is-visible");
    }
  }

  function tampilkanErrorForm(pesan, inputFokus) {
    if (pesananFormErrorEl) {
      pesananFormErrorEl.innerText = pesan;
      pesananFormErrorEl.classList.add("is-visible");
    }
    if (inputFokus) {
      inputFokus.focus();
    }
  }

  function validasiFormPengiriman() {
    if (checkoutItems.length === 0) {
      tampilkanErrorForm("Belum ada produk yang dipesan. Silakan pilih produk terlebih dahulu.");
      return false;
    }
    var namaVal = orderNamaEl ? orderNamaEl.value.trim() : "";
    var alamatVal = orderAlamatEl ? orderAlamatEl.value.trim() : "";
    var telpVal = orderTelpEl ? orderTelpEl.value.trim() : "";

    if (namaVal === "") {
      tampilkanErrorForm("Mohon isi Nama Lengkap penerima terlebih dahulu.", orderNamaEl);
      return false;
    }
    if (jenisPengiriman === "kurir" && alamatVal === "") {
      tampilkanErrorForm("Mohon isi Alamat pengiriman terlebih dahulu.", orderAlamatEl);
      return false;
    }
    if (telpVal === "") {
      tampilkanErrorForm("Mohon isi Nomor Telepon penerima terlebih dahulu.", orderTelpEl);
      return false;
    }
    if (pesananFormErrorEl) {
      pesananFormErrorEl.classList.remove("is-visible");
    }
    return true;
  }

  function bukaModalPilihMetode() {
    if (pilihMetodeOverlayEl) {
      pilihMetodeOverlayEl.classList.add("is-open");
      pilihMetodeOverlayEl.setAttribute("aria-hidden", "false");
    }
  }

  function tutupModalPilihMetode() {
    if (pilihMetodeOverlayEl) {
      pilihMetodeOverlayEl.classList.remove("is-open");
      pilihMetodeOverlayEl.setAttribute("aria-hidden", "true");
    }
  }

  function bukaModalSukses() {
    if (suksesBayarOverlayEl) {
      suksesBayarOverlayEl.classList.add("is-open");
      suksesBayarOverlayEl.setAttribute("aria-hidden", "false");
    }
  }

  function tutupModalSukses() {
    if (suksesBayarOverlayEl) {
      suksesBayarOverlayEl.classList.remove("is-open");
      suksesBayarOverlayEl.setAttribute("aria-hidden", "true");
    }
  }

  /* Bind Mini Tiles on Checkout Page */
  var idxTile;
  for (idxTile = 0; idxTile < miniTiles.length; idxTile++) {
    miniTiles[idxTile].addEventListener("click", function () {
      var m = this.getAttribute("data-open-method") || "";
      pilihMetodePembayaran(m);
    });
  }

  /* Bind Gradient Cards inside Payment Modal */
  var idxCard;
  for (idxCard = 0; idxCard < modalCards.length; idxCard++) {
    modalCards[idxCard].addEventListener("click", function () {
      var m = this.getAttribute("data-method") || "";
      pilihMetodePembayaran(m);
    });
  }

  /* Bind Konfirmasi Pesanan Button */
  if (konfirmasiPesananBtnEl) {
    konfirmasiPesananBtnEl.addEventListener("click", function () {
      if (!validasiFormPengiriman()) {
        return;
      }
      if (metodeAktif) {
        pilihMetodePembayaran(metodeAktif);
      }
      bukaModalPilihMetode();
    });
  }

  /* Bind Modal Close / Back */
  if (tutupMetodeBackBtnEl) {
    tutupMetodeBackBtnEl.addEventListener("click", tutupModalPilihMetode);
  }
  if (pilihMetodeOverlayEl) {
    pilihMetodeOverlayEl.addEventListener("click", function (ev) {
      if (ev.target === pilihMetodeOverlayEl) {
        tutupModalPilihMetode();
      }
    });
  }

  /* Bind Bayar Sekarang inside Modal */
  if (bayarSekarangModalBtnEl) {
    bayarSekarangModalBtnEl.addEventListener("click", function () {
      if (!metodeAktif) {
        if (instruksiTeksEl) {
          instruksiTeksEl.innerHTML =
            "<strong style=\"color:#e65f2b;\">Mohon klik salah satu kartu metode pembayaran (QRIS, Virtual Account, Transfer Bank, atau Bayar di Tempat) di atas terlebih dahulu.</strong>";
        }
        return;
      }

      if (getDurasiDefaultDetik(metodeAktif) > 0 && sisaDetikTimer <= 0) {
        renderInstruksiPembayaran();
        return;
      }

      hentikanTimerPembayaran();

      if (simpanAlamatCheckEl && simpanAlamatCheckEl.checked) {
        karsaUpdateCurrentUser({
          nama: orderNamaEl ? orderNamaEl.value.trim() : "",
          alamatLengkap: orderAlamatEl ? orderAlamatEl.value.trim() : "",
          catatanKurir: orderDetailAlamatEl ? orderDetailAlamatEl.value.trim() : "",
          kota: orderKotaEl ? orderKotaEl.value.trim() : "",
          kodepos: orderKodePosEl ? orderKodePosEl.value.trim() : "",
          telp: orderTelpEl ? orderTelpEl.value.trim() : ""
        });
      }

      var waktuFormatted = karsaFormatWaktuSekarang(true);

      var labelPengiriman = jenisPengiriman === "toko"
        ? "Ambil di Toko (Karsa Merch Malang)"
        : ekspedisiDipilih;

      var alamatFinal = jenisPengiriman === "toko"
        ? "Ambil di Toko — Jl. Suropati Purwantoro, Blimbing, Malang"
        : (orderAlamatEl ? orderAlamatEl.value.trim() : "");

      var orderId = "KRS-" + String(Date.now()).slice(-6);
      var orderBaru = {
        id: orderId,
        waktu: waktuFormatted,
        metode: metodeAktif,
        pengiriman: labelPengiriman,
        subtotal: subtotalCheckout,
        ongkir: ongkirAktif,
        status: "Diproses",
        total: totalCheckout,
        penerima: orderNamaEl ? orderNamaEl.value.trim() : "",
        alamat: alamatFinal,
        items: checkoutItems
      };

      karsaSaveOrder(orderBaru);

      if (isDirectCheckout) {
        localStorage.removeItem("karsa_direct_checkout");
      } else {
        karsaSaveCart([]);
      }

      if (suksesMetodeEl) {
        suksesMetodeEl.innerText = metodeAktif;
      }
      if (suksesTotalEl) {
        suksesTotalEl.innerText = karsaFormatRupiah(totalCheckout);
      }
      if (suksesWaktuEl) {
        suksesWaktuEl.innerText = waktuFormatted;
      }

      tutupModalPilihMetode();
      bukaModalSukses();
    });
  }

  if (tutupSuksesBackBtnEl) {
    tutupSuksesBackBtnEl.addEventListener("click", function () {
      tutupModalSukses();
      window.location.href = "../pesanan_saya/pesanan_saya.html";
    });
  }

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape") {
      if (pilihMetodeOverlayEl && pilihMetodeOverlayEl.classList.contains("is-open")) {
        tutupModalPilihMetode();
      }
    }
  });

  muatItemCheckout();
}
