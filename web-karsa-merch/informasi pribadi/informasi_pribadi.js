if (karsaGuardMemberPage()) {
  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("profilSearchInput");
  karsaSyncSidebarAvatar();

  var gantiFotoInputEl = document.getElementById("gantiFotoInput");
  var fotoPreviewBoxEl = document.getElementById("fotoPreviewBox");
  var fotoFeedbackEl = document.getElementById("fotoFeedback");

  var dataDiriFormEl = document.getElementById("dataDiriForm");
  var namaLengkapInputEl = document.getElementById("namaLengkapInput");
  var nomorTelponInputEl = document.getElementById("nomorTelponInput");
  var emailProfilInputEl = document.getElementById("emailProfilInput");
  var dataDiriFeedbackEl = document.getElementById("dataDiriFeedback");

  var ubahPasswordFormEl = document.getElementById("ubahPasswordForm");
  var passwordSaatIniEl = document.getElementById("passwordSaatIniInput");
  var passwordBaruEl = document.getElementById("passwordBaruInput");
  var konfirmasiPasswordEl = document.getElementById("konfirmasiPasswordInput");
  var passwordFeedbackEl = document.getElementById("passwordFeedback");

  var openLogoutModalBtnEl = document.getElementById("openLogoutModalBtn");
  var logoutModalOverlayEl = document.getElementById("logoutModalOverlay");
  var confirmLogoutYesBtnEl = document.getElementById("confirmLogoutYesBtn");
  var cancelLogoutNoBtnEl = document.getElementById("cancelLogoutNoBtn");

  var userAktif = karsaGetCurrentUser();
  if (userAktif) {
    if (namaLengkapInputEl) namaLengkapInputEl.value = userAktif.nama || "";
    if (nomorTelponInputEl) nomorTelponInputEl.value = userAktif.telp || "";
    if (emailProfilInputEl) emailProfilInputEl.value = userAktif.email || "";
    if (fotoPreviewBoxEl && userAktif.fotoProfil) {
      fotoPreviewBoxEl.innerHTML = "<img src=\"" + userAktif.fotoProfil + "\" alt=\"Foto Profil\">";
    }
  }

  if (gantiFotoInputEl) {
    gantiFotoInputEl.addEventListener("change", function () {
      if (this.files && this.files.length > 0) {
        var file = this.files[0];
        if (file.size > 5 * 1024 * 1024) {
          if (fotoFeedbackEl) {
            fotoFeedbackEl.innerText = "Ukuran file maksimal 5 MB.";
          }
          return;
        }
        var reader = new FileReader();
        reader.onload = function (ev) {
          var dataUrl = ev.target.result;
          if (fotoPreviewBoxEl) {
            fotoPreviewBoxEl.innerHTML = "<img src=\"" + dataUrl + "\" alt=\"Foto Profil\">";
          }
          karsaUpdateCurrentUser({ fotoProfil: dataUrl });
          karsaSyncSidebarAvatar();
          karsaSyncNavbarAvatar();
          if (fotoFeedbackEl) {
            fotoFeedbackEl.innerText = "Foto profil berhasil diperbarui.";
          }
        };
        reader.readAsDataURL(file);
      }
    });
  }

  if (dataDiriFormEl) {
    dataDiriFormEl.addEventListener("submit", function (event) {
      event.preventDefault();
      var namaVal = namaLengkapInputEl ? namaLengkapInputEl.value.trim() : "";
      var telpVal = nomorTelponInputEl ? nomorTelponInputEl.value.trim() : "";
      var emailVal = emailProfilInputEl ? emailProfilInputEl.value.trim().toLowerCase() : "";

      karsaUpdateCurrentUser({
        nama: namaVal,
        telp: telpVal,
        email: emailVal
      });
      karsaSyncSidebarAvatar();

      if (dataDiriFeedbackEl) {
        dataDiriFeedbackEl.innerText = "Perubahan data diri berhasil disimpan.";
      }
    });
  }

  if (ubahPasswordFormEl) {
    ubahPasswordFormEl.addEventListener("submit", function (event) {
      event.preventDefault();
      var pLama = passwordSaatIniEl ? passwordSaatIniEl.value.trim() : "";
      var pBaru = passwordBaruEl ? passwordBaruEl.value.trim() : "";
      var pKonf = konfirmasiPasswordEl ? konfirmasiPasswordEl.value.trim() : "";

      if (!passwordFeedbackEl) {
        return;
      }

      var cur = karsaGetCurrentUser();
      if (pLama === "" || pBaru === "" || pKonf === "") {
        passwordFeedbackEl.innerText = "Mohon lengkapi semua kolom password.";
      } else if (cur && cur.password && cur.password !== pLama) {
        passwordFeedbackEl.innerText = "Password saat ini tidak sesuai.";
      } else if (pBaru !== pKonf) {
        passwordFeedbackEl.innerText = "Password baru dan konfirmasi password tidak sama.";
      } else {
        karsaUpdateCurrentUser({ password: pBaru });
        passwordFeedbackEl.innerText = "Password berhasil diperbarui.";
        ubahPasswordFormEl.reset();
      }
    });
  }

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
