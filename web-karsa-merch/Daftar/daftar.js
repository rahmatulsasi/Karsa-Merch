if (karsaIsLoggedIn()) {
  window.location.replace("../Beranda sudah login/beranda_sudah_login.html");
}

var daftarFormEl = document.getElementById("registerForm") || document.querySelector("form");
var registerNameEl = document.getElementById("registerName");
var registerPhoneEl = document.getElementById("registerPhone");
var registerEmailEl = document.getElementById("registerEmail");
var registerPasswordEl = document.getElementById("registerPassword");
var statusDaftarEl = document.getElementById("registerStatusMsg") || document.querySelector(".auth-status-msg");

if (daftarFormEl) {
  daftarFormEl.addEventListener("submit", function (event) {
    event.preventDefault();
    var namaVal = registerNameEl ? registerNameEl.value.trim() : "";
    var telpVal = registerPhoneEl ? registerPhoneEl.value.trim() : "";
    var emailVal = registerEmailEl ? registerEmailEl.value.trim().toLowerCase() : "";
    var passVal = registerPasswordEl ? registerPasswordEl.value.trim() : "";

    if (namaVal === "" || telpVal === "" || emailVal === "" || passVal === "") {
      if (statusDaftarEl) {
        statusDaftarEl.innerText = "Mohon lengkapi semua data pendaftaran.";
        statusDaftarEl.classList.add("is-error");
      }
      return;
    }

    var daftarUsers = karsaGetUsers();
    var i;
    for (i = 0; i < daftarUsers.length; i++) {
      if ((daftarUsers[i].email || "").toLowerCase() === emailVal) {
        if (statusDaftarEl) {
          statusDaftarEl.innerText = "Email tersebut sudah terdaftar. Silakan login.";
          statusDaftarEl.classList.add("is-error");
        }
        return;
      }
    }

    var userBaru = {
      id: "USR-" + String(daftarUsers.length + 1).padStart(3, "0"),
      nama: namaVal,
      telp: telpVal,
      email: emailVal,
      password: passVal,
      kota: "",
      kecamatan: "",
      kodepos: "",
      alamatLengkap: "",
      catatanKurir: "",
      fotoProfil: "",
      status: "Aktif"
    };

    daftarUsers.push(userBaru);
    karsaSaveUsers(daftarUsers);
    karsaSetLoginSession(userBaru);

    if (statusDaftarEl) {
      statusDaftarEl.innerText = "Pendaftaran berhasil! Mengarahkan...";
      statusDaftarEl.classList.remove("is-error");
    }

    var tujuanRedirect = "../Beranda sudah login/beranda_sudah_login.html";
    try {
      var savedRedirect = sessionStorage.getItem("karsa_redirect_after_login");
      sessionStorage.removeItem("karsa_redirect_after_login");
      if (
        savedRedirect &&
        savedRedirect.indexOf("login.html") === -1 &&
        savedRedirect.indexOf("daftar.html") === -1 &&
        savedRedirect.indexOf("Beranda/beranda.html") === -1
      ) {
        tujuanRedirect = savedRedirect;
      }
    } catch (e) {}

    window.location.href = tujuanRedirect;
  });
}
