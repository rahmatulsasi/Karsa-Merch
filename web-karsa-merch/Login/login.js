if (karsaIsLoggedIn()) {
  window.location.replace("../Beranda sudah login/beranda_sudah_login.html");
}

var loginFormEl = document.getElementById("loginForm") || document.querySelector("form");
var loginEmailEl = document.getElementById("loginEmail");
var loginPasswordEl = document.getElementById("loginPassword");
var statusMsgEl = document.getElementById("loginStatusMsg") || document.querySelector(".auth-status-msg");

var paramsLogin = new URLSearchParams(window.location.search);
if (paramsLogin.get("pesan") === "login_dulu" && statusMsgEl) {
  statusMsgEl.innerText = "Silakan login terlebih dahulu untuk menambah keranjang atau memesan produk.";
  statusMsgEl.classList.add("is-error");
} else if (paramsLogin.get("pesan") === "akun_nonaktif" && statusMsgEl) {
  statusMsgEl.innerText = "Akun Anda sedang dinonaktifkan oleh admin. Hubungi layanan Karsa Merch.";
  statusMsgEl.classList.add("is-error");
}

if (loginFormEl) {
  loginFormEl.addEventListener("submit", function (event) {
    event.preventDefault();
    var emailVal = loginEmailEl ? loginEmailEl.value.trim().toLowerCase() : "";
    var passVal = loginPasswordEl ? loginPasswordEl.value.trim() : "";

    if (emailVal === "" || passVal === "") {
      if (statusMsgEl) {
        statusMsgEl.innerText = "Mohon lengkapi email dan password terlebih dahulu.";
        statusMsgEl.classList.add("is-error");
      }
      return;
    }

    var daftarUsers = karsaGetUsers();
    var userCocok = null;
    var emailTerdaftar = false;
    var i;
    for (i = 0; i < daftarUsers.length; i++) {
      if ((daftarUsers[i].email || "").toLowerCase() === emailVal) {
        emailTerdaftar = true;
        if (!daftarUsers[i].password || daftarUsers[i].password === passVal) {
          userCocok = daftarUsers[i];
        }
        break;
      }
    }

    if (emailTerdaftar && !userCocok) {
      if (statusMsgEl) {
        statusMsgEl.innerText = "Password yang Anda masukkan tidak sesuai.";
        statusMsgEl.classList.add("is-error");
      }
      return;
    }

    if (userCocok && userCocok.status === "Nonaktif") {
      if (statusMsgEl) {
        statusMsgEl.innerText = "Akun Anda sedang dinonaktifkan oleh admin. Hubungi layanan Karsa Merch.";
        statusMsgEl.classList.add("is-error");
      }
      return;
    }

    if (!userCocok) {
      var namaDefault = emailVal.split("@")[0] || "Pelanggan";
      namaDefault = namaDefault.charAt(0).toUpperCase() + namaDefault.slice(1);
      userCocok = {
        id: "USR-" + String(daftarUsers.length + 1).padStart(3, "0"),
        nama: namaDefault,
        telp: "",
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
      daftarUsers.push(userCocok);
      karsaSaveUsers(daftarUsers);
    }

    karsaSetLoginSession(userCocok);

    if (statusMsgEl) {
      statusMsgEl.innerText = "Login berhasil! Mengarahkan...";
      statusMsgEl.classList.remove("is-error");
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
