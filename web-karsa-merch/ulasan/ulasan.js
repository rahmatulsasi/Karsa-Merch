if (karsaGuardMemberPage()) {
  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("ulasanSearchInput");
  karsaSyncSidebarAvatar();

  var starButtons = document.querySelectorAll(".star-rate-btn");
  var ulasanFormEl = document.getElementById("ulasanForm");
  var ulasanTextareaEl = document.getElementById("ulasanTextarea");
  var ulasanFeedbackEl = document.getElementById("ulasanFeedback");

  var openLogoutModalBtnEl = document.getElementById("openLogoutModalBtn");
  var logoutModalOverlayEl = document.getElementById("logoutModalOverlay");
  var confirmLogoutYesBtnEl = document.getElementById("confirmLogoutYesBtn");
  var cancelLogoutNoBtnEl = document.getElementById("cancelLogoutNoBtn");

  var nilaiRating = 5;

  function perbaruiBintang(ratingDipilih) {
    nilaiRating = ratingDipilih;
    var i;
    for (i = 0; i < starButtons.length; i++) {
      var angkaBintang = Number(starButtons[i].getAttribute("data-star") || 0);
      if (angkaBintang <= nilaiRating) {
        starButtons[i].classList.add("is-selected");
      } else {
        starButtons[i].classList.remove("is-selected");
      }
    }
  }

  function renderRiwayatUlasan() {
    var box = document.querySelector(".ulasan-box");
    if (!box) {
      return;
    }
    var wadah = document.getElementById("karsaRiwayatUlasanWrap");
    if (!wadah) {
      wadah = document.createElement("div");
      wadah.id = "karsaRiwayatUlasanWrap";
      wadah.style.marginTop = "26px";
      wadah.style.paddingTop = "18px";
      wadah.style.borderTop = "1px solid #e5ddd2";
      box.appendChild(wadah);
    }

    var usr = karsaGetCurrentUser();
    var emailAktif = (usr && usr.email ? usr.email : karsaGetActiveEmail()).toLowerCase();
    var semua = karsaParseJson(localStorage.getItem("karsa_ulasan_list"), []);
    if (!Array.isArray(semua)) {
      semua = [];
    }

    var milikSaya = [];
    var i;
    for (i = 0; i < semua.length; i++) {
      var item = semua[i];
      if (!emailAktif || !item.email || String(item.email).toLowerCase() === emailAktif) {
        milikSaya.push(item);
      }
    }

    if (milikSaya.length === 0) {
      wadah.innerHTML = "";
      wadah.style.display = "none";
      return;
    }

    wadah.style.display = "block";
    var html =
      "<h3 style=\"font-size:1rem;color:#0f4c53;margin:0 0 12px;font-weight:700;\">Riwayat Ulasan Anda (" +
      milikSaya.length +
      ")</h3>";

    for (i = 0; i < milikSaya.length; i++) {
      var u = milikSaya[i];
      var r = Math.max(0, Math.min(5, Number(u.rating) || 0));
      var stars = "";
      var s;
      for (s = 1; s <= 5; s++) {
        stars += s <= r ? "&#9733;" : "&#9734;";
      }
      html +=
        "<div style=\"background:#fff;border:1px solid #e5ddd2;border-radius:10px;padding:12px 14px;margin-bottom:10px;\">" +
        "  <div style=\"display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;\">" +
        "    <span style=\"color:#e65f2b;font-size:1rem;letter-spacing:1px;\">" + stars + "</span>" +
        "    <span style=\"font-size:0.78rem;color:#64748b;\">" + karsaEscapeHtml(u.waktu || "") + "</span>" +
        "  </div>" +
        "  <p style=\"margin:0;font-size:0.88rem;color:#1e293b;line-height:1.5;\">" + karsaEscapeHtml(u.teks || "") + "</p>" +
        (u.balasanAdmin && String(u.balasanAdmin).trim() !== ""
          ? "<div style=\"margin-top:8px;padding:8px 10px;background:#e9f3f3;border-left:3px solid #0f4c53;border-radius:6px;font-size:0.84rem;color:#0f4c53;\">" +
            "  <strong>Balasan Admin Karsa Merch:</strong> " + karsaEscapeHtml(u.balasanAdmin) +
            "</div>"
          : "") +
        "</div>";
    }
    wadah.innerHTML = html;
  }

  var k;
  for (k = 0; k < starButtons.length; k++) {
    starButtons[k].addEventListener("click", function () {
      perbaruiBintang(Number(this.getAttribute("data-star") || 1));
    });
  }

  perbaruiBintang(5);
  renderRiwayatUlasan();

  if (ulasanFormEl) {
    ulasanFormEl.addEventListener("submit", function (event) {
      event.preventDefault();
      var isiUlasan = ulasanTextareaEl ? ulasanTextareaEl.value.trim() : "";
      if (!ulasanFeedbackEl) {
        return;
      }
      if (isiUlasan === "") {
        ulasanFeedbackEl.innerText = "Silakan tuliskan ulasan terlebih dahulu.";
      } else {
        var ulasanTersimpan = karsaParseJson(localStorage.getItem("karsa_ulasan_list"), []);
        if (!Array.isArray(ulasanTersimpan)) {
          ulasanTersimpan = [];
        }
        var usr = karsaGetCurrentUser();
        ulasanTersimpan.unshift({
          id: "REV-" + String(Date.now()).slice(-6),
          nama: usr && usr.nama ? usr.nama : "Pelanggan",
          email: usr && usr.email ? usr.email : karsaGetActiveEmail(),
          rating: nilaiRating,
          teks: isiUlasan,
          waktu: karsaFormatWaktuSekarang(false),
          balasanAdmin: ""
        });
        localStorage.setItem("karsa_ulasan_list", JSON.stringify(ulasanTersimpan));
        ulasanFeedbackEl.innerText = "Terima kasih! Ulasan dengan rating " + nilaiRating + " bintang telah dikirim.";
        ulasanTextareaEl.value = "";
        renderRiwayatUlasan();
      }
    });
  }

  window.addEventListener("storage", function (ev) {
    if (ev.key === "karsa_ulasan_list") {
      renderRiwayatUlasan();
    }
  });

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
