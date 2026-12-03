if (karsaGuardMemberPage()) {
  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("keranjangSearchInput");

  var keranjangItemsListEl = document.getElementById("keranjangItemsList");
  var hapusSemuaBtnEl = document.getElementById("hapusSemuaBtn");
  var keranjangGrandTotalEl = document.getElementById("keranjangGrandTotal");
  var checkoutLinkBtnEl = document.getElementById("checkoutLinkBtn");

  function renderKeranjang() {
    if (!keranjangItemsListEl) {
      return;
    }
    var items = karsaGetCart();
    var totalSemua = 0;

    if (items.length === 0) {
      keranjangItemsListEl.innerHTML =
        "<div class=\"keranjang-empty-msg\">" +
        "<p style=\"margin-bottom:12px;\">Keranjang belanja Anda masih kosong.</p>" +
        "<a href=\"../produk/produk.html\" style=\"display:inline-block;text-decoration:none;background:#0f4c53;color:#fff;padding:8px 18px;border-radius:8px;font-weight:600;font-size:0.84rem;\">Pilih Produk Sekarang</a>" +
        "</div>";
      if (keranjangGrandTotalEl) {
        keranjangGrandTotalEl.innerText = "Total: Rp 0";
      }
      if (checkoutLinkBtnEl) {
        checkoutLinkBtnEl.classList.add("is-disabled");
      }
      if (hapusSemuaBtnEl) {
        hapusSemuaBtnEl.style.display = "none";
      }
      karsaUpdateCartBadges();
      return;
    }

    if (checkoutLinkBtnEl) {
      checkoutLinkBtnEl.classList.remove("is-disabled");
    }
    if (hapusSemuaBtnEl) {
      hapusSemuaBtnEl.style.display = "inline-block";
    }

    var html = "";
    var i;
    for (i = 0; i < items.length; i++) {
      var it = items[i];
      var qty = Number(it.qty) || 1;
      var harga = Number(it.harga) || 0;
      var subtotal = qty * harga;
      totalSemua += subtotal;
      var gambarUrl = it.gambar || karsaGetGambarProduk(it.nama);
      var metaParts = [];
      if (it.modeCetak) {
        metaParts.push(it.modeCetak);
      }
      if (it.fileDesain) {
        metaParts.push("File: " + it.fileDesain);
      }
      if (it.catatan) {
        metaParts.push(it.catatan);
      }

      html +=
        "<div class=\"keranjang-row-card\" data-index=\"" + i + "\">" +
        "  <div class=\"keranjang-thumb-box\">" +
        "    <img src=\"" + karsaEscapeHtml(gambarUrl) + "\" alt=\"" + karsaEscapeHtml(it.nama) + "\">" +
        "  </div>" +
        "  <div class=\"keranjang-prod-name\">" +
        "    <strong>" + karsaEscapeHtml(it.nama) + "</strong>" +
        (metaParts.length > 0
          ? "<span class=\"keranjang-prod-meta\">" + karsaEscapeHtml(metaParts.join(" • ")) + "</span>"
          : "") +
        "  </div>" +
        "  <div class=\"keranjang-qty-cell\">" +
        "    <input type=\"number\" class=\"keranjang-qty-input\" min=\"1\" value=\"" + qty + "\" data-index=\"" + i + "\" aria-label=\"Jumlah " + karsaEscapeHtml(it.nama) + "\">" +
        "  </div>" +
        "  <div class=\"keranjang-unit-price\">" + karsaFormatRupiah(harga) + "</div>" +
        "  <div class=\"keranjang-row-total\">" + karsaFormatRupiah(subtotal) + "</div>" +
        "  <div class=\"keranjang-action-cell\">" +
        "    <button type=\"button\" class=\"keranjang-hapus-item-btn\" data-index=\"" + i + "\">Hapus</button>" +
        "  </div>" +
        "</div>";
    }

    keranjangItemsListEl.innerHTML = html;
    if (keranjangGrandTotalEl) {
      keranjangGrandTotalEl.innerText = "Total: " + karsaFormatRupiah(totalSemua);
    }

    var qtyInputs = keranjangItemsListEl.querySelectorAll(".keranjang-qty-input");
    for (i = 0; i < qtyInputs.length; i++) {
      qtyInputs[i].addEventListener("change", function () {
        var idx = Number(this.getAttribute("data-index"));
        var val = Number(this.value);
        if (val < 1 || isNaN(val)) {
          val = 1;
        }
        var currentCart = karsaGetCart();
        if (currentCart[idx]) {
          currentCart[idx].qty = val;
          karsaSaveCart(currentCart);
          renderKeranjang();
        }
      });
    }

    var delBtns = keranjangItemsListEl.querySelectorAll(".keranjang-hapus-item-btn");
    for (i = 0; i < delBtns.length; i++) {
      delBtns[i].addEventListener("click", function () {
        var idx = Number(this.getAttribute("data-index"));
        var currentCart = karsaGetCart();
        currentCart.splice(idx, 1);
        karsaSaveCart(currentCart);
        renderKeranjang();
      });
    }
  }

  if (hapusSemuaBtnEl) {
    hapusSemuaBtnEl.addEventListener("click", function () {
      karsaSaveCart([]);
      renderKeranjang();
    });
  }

  if (checkoutLinkBtnEl) {
    checkoutLinkBtnEl.addEventListener("click", function (ev) {
      var items = karsaGetCart();
      if (items.length === 0) {
        ev.preventDefault();
        karsaShowToast("<span>Keranjang belanja masih kosong. Pilih produk terlebih dahulu.</span>");
        return;
      }
      localStorage.removeItem("karsa_direct_checkout");
    });
  }

  renderKeranjang();
}
