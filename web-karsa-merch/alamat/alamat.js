if (karsaGuardMemberPage()) {
  karsaSyncNavbarAndLinks();
  karsaInitGlobalSearch("alamatSearchInput");
  karsaSyncSidebarAvatar();

  var alamatFormEl = document.getElementById("alamatForm");
  var kotaKabupatenEl = document.getElementById("kotaKabupatenInput");
  var kecamatanEl = document.getElementById("kecamatanInput");
  var kodePosEl = document.getElementById("kodePosInput");
  var alamatLengkapEl = document.getElementById("alamatLengkapInput");
  var catatanKurirEl = document.getElementById("catatanKurirInput");
  var alamatFeedbackEl = document.getElementById("alamatFeedback");

  var openLogoutModalBtnEl = document.getElementById("openLogoutModalBtn");
  var logoutModalOverlayEl = document.getElementById("logoutModalOverlay");
  var confirmLogoutYesBtnEl = document.getElementById("confirmLogoutYesBtn");
  var cancelLogoutNoBtnEl = document.getElementById("cancelLogoutNoBtn");

  var curUser = karsaGetCurrentUser();
  if (curUser) {
    if (kotaKabupatenEl) kotaKabupatenEl.value = curUser.kota || "";
    if (kecamatanEl) kecamatanEl.value = curUser.kecamatan || "";
    if (kodePosEl) kodePosEl.value = curUser.kodepos || "";
    if (alamatLengkapEl) alamatLengkapEl.value = curUser.alamatLengkap || "";
    if (catatanKurirEl) catatanKurirEl.value = curUser.catatanKurir || "";
  }

  if (alamatFormEl) {
    alamatFormEl.addEventListener("submit", function (event) {
      event.preventDefault();
      var kotaVal = kotaKabupatenEl ? kotaKabupatenEl.value.trim() : "";
      var kecVal = kecamatanEl ? kecamatanEl.value.trim() : "";
      var posVal = kodePosEl ? kodePosEl.value.trim() : "";
      var almVal = alamatLengkapEl ? alamatLengkapEl.value.trim() : "";
      var kurirVal = catatanKurirEl ? catatanKurirEl.value.trim() : "";

      karsaUpdateCurrentUser({
        kota: kotaVal,
        kecamatan: kecVal,
        kodepos: posVal,
        alamatLengkap: almVal,
        catatanKurir: kurirVal
      });

      if (alamatFeedbackEl) {
        alamatFeedbackEl.innerText = "Alamat lengkap dan catatan untuk kurir berhasil disimpan.";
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
