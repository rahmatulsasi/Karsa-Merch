/* KarsaBridge: Shared localStorage sync layer between ADMIN_OS Dashboard and PJBL Karsa Merch Storefront */
(function (global) {
    const DEFAULT_PRODUK = [
        {
            id: "kipas-tangan-lipat",
            kode: "PRD-901",
            nama: "Kipas Tangan Lipat",
            harga: 20000,
            stok: 120,
            kategori: "Tas & Aksesoris",
            kategoriSlug: "tas-aksesoris",
            gambar: "../asset/kipas.jpg",
            detailUrl: "../produk_kipas_lipat/produk_kipas_lipat.html",
            deskripsi: "Kipas tangan lipat bernuansa elegan dan desain custom untuk acara outdoor, konser, komunitas, maupun souvenir event."
        },
        {
            id: "bulpoin-metal",
            kode: "PRD-902",
            nama: "Karsa Pulpen Metal / Bulpoin Metal",
            alias: ["Bulpoin Metal", "Pulpen Metal", "Karsa Pulpen Metal"],
            harga: 15000,
            stok: 85,
            kategori: "ATK",
            kategoriSlug: "atk",
            gambar: "../asset/bolpoin.jpg",
            detailUrl: "../produk_bulpoin_metal/produk_bulpoin_metal.html",
            deskripsi: "Pulpen metal premium dengan grafir atau cetak logo custom, cocok untuk seminar kit dan hadiah perusahaan."
        },
        {
            id: "kantong-serbaguna",
            kode: "PRD-903",
            nama: "Kantong Serbaguna",
            alias: ["Kantong serbaguna"],
            harga: 25000,
            stok: 60,
            kategori: "Tas & Aksesoris",
            kategoriSlug: "tas-aksesoris",
            gambar: "../asset/kantong.jpg",
            detailUrl: "../produk_kantong_serbaguna/produk_kantong_serbaguna.html",
            deskripsi: "Kantong serbaguna berbahan kuat dengan cetak custom, ideal untuk goodie bag acara dan kebutuhan harian."
        },
        {
            id: "handuk",
            kode: "PRD-904",
            nama: "Handuk",
            alias: ["Karsa Handuk Terry"],
            harga: 25000,
            stok: 94,
            kategori: "Pakaian",
            kategoriSlug: "pakaian",
            gambar: "../asset/handuk.jpg",
            detailUrl: "../produk_handuk/produk_handuk.html",
            deskripsi: "Handuk lembut berdaya serap tinggi dengan bordir atau sablon custom untuk olahraga dan souvenir."
        },
        {
            id: "kaos-polos",
            kode: "PRD-905",
            nama: "Kaos Polos",
            alias: ["Karsa Kaos Polos"],
            harga: 55000,
            stok: 48,
            kategori: "Pakaian",
            kategoriSlug: "pakaian",
            gambar: "../asset/kaos-polos.jpeg",
            detailUrl: "../produk_kaos_polos/produk_kaos_polos.html",
            deskripsi: "Kaos polos bahan katun combed nyaman dipakai dengan pilihan sablon custom berkualitas tinggi."
        },
        {
            id: "gantungan-kunci",
            kode: "PRD-906",
            nama: "Gantungan Kunci",
            harga: 15000,
            stok: 150,
            kategori: "Tas & Aksesoris",
            kategoriSlug: "tas-aksesoris",
            gambar: "../asset/gantungan-kunci.jpg",
            detailUrl: "../produk_gantungan_kunci/produk_gantungan_kunci.html",
            deskripsi: "Gantungan kunci custom akrilik/metal dengan hasil cetak tajam dan tahan lama."
        },
        {
            id: "buku-catatan-hard-cover",
            kode: "PRD-907",
            nama: "Buku Catatan Hard Cover",
            alias: ["Buku", "Buku Catatan"],
            harga: 35000,
            stok: 70,
            kategori: "ATK",
            kategoriSlug: "atk",
            gambar: "../asset/buku.jpg",
            detailUrl: "../produk_buku_catatan/produk_buku_catatan.html",
            deskripsi: "Buku catatan hardcover eksklusif untuk agenda kantor, seminar, maupun merchandise komunitas."
        },
        {
            id: "mug-enamel",
            kode: "PRD-908",
            nama: "Mug Enamel",
            alias: ["Mug", "Karsa Mug Enamel"],
            harga: 25000,
            stok: 87,
            kategori: "Peralatan Minum & Makanan",
            kategoriSlug: "peralatan-minum-makanan",
            gambar: "../asset/mug.jpeg",
            detailUrl: "../produk_mug_enamel/produk_mug_enamel.html",
            deskripsi: "Mug enamel klasik tahan panas dengan cetak desain custom penuh warna."
        }
    ];

    const DEFAULT_LAYANAN = [
        { id: "SRV-001", pesan: "Belum dibaca", chat: "Detail Produk Custom", pukul: "12.00", pengguna: "Budi Sutiono", status: "Aktif" },
        { id: "SRV-002", pesan: "Dibaca", chat: "Konsultasi Warna Sablon Kaos", pukul: "14.30", pengguna: "Nadia Putri", status: "Aktif" },
        { id: "SRV-003", pesan: "Dibaca", chat: "Konfirmasi Pengiriman Pesanan", pukul: "11.20", pengguna: "Diana Kartika", status: "Selesai" }
    ];

    function parseJson(raw, fallback) {
        if (!raw) return fallback;
        try {
            return JSON.parse(raw);
        } catch (e) {
            return fallback;
        }
    }

    function escapeHtml(str) {
        return String(str == null ? "" : str)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function kategoriToSlug(kategori) {
        const k = String(kategori || "").toLowerCase().trim();
        if (k === "pakaian" || k === "baju" || k === "gym") return "pakaian";
        if (k === "tas & aksesoris" || k === "tas-aksesoris" || k === "aksesoris" || k === "serbaguna" || k === "kipas") return "tas-aksesoris";
        if (k === "peralatan minum & makanan" || k === "peralatan-minum-makanan" || k === "pecah belah" || k === "kotak makan") return "peralatan-minum-makanan";
        if (k === "atk") return "atk";
        return k.replace(/[^a-z0-9]+/g, "-") || "tas-aksesoris";
    }

    function getStorefrontUrl() {
        return "../../web-karsa-merch/index.html";
    }

    /* ==================== PRODUK ==================== */
    function getProdukList() {
        const saved = parseJson(localStorage.getItem("karsa_produk_list"), null);
        if (Array.isArray(saved) && saved.length > 0) return saved;
        const copy = DEFAULT_PRODUK.map(function (item) { return Object.assign({}, item); });
        try { localStorage.setItem("karsa_produk_list", JSON.stringify(copy)); } catch (e) {}
        return copy;
    }

    function saveProdukList(list) {
        localStorage.setItem("karsa_produk_list", JSON.stringify(Array.isArray(list) ? list : []));
    }

    /* ==================== PELANGGAN (USERS) ==================== */
    function getUsers() {
        const users = parseJson(localStorage.getItem("karsa_users"), []);
        if (!Array.isArray(users)) return [];
        let changed = false;
        users.forEach(function (u, idx) {
            if (!u.id) {
                u.id = "USR-" + String(idx + 1).padStart(3, "0");
                changed = true;
            }
            if (!u.status) {
                u.status = "Aktif";
                changed = true;
            }
        });
        if (changed) {
            try { localStorage.setItem("karsa_users", JSON.stringify(users)); } catch (e) {}
        }
        return users;
    }

    function saveUsers(users) {
        localStorage.setItem("karsa_users", JSON.stringify(Array.isArray(users) ? users : []));
    }

    /* ==================== PESANAN & TRANSAKSI ==================== */
    function mapPemenuhanToCustomerStatus(pemenuhan, pembayaran) {
        if (pemenuhan === "Selesai") return "Selesai";
        if (pemenuhan === "Sedang Dikirim") return "Dikirim";
        if (pemenuhan === "Ditangguhkan") return "Ditangguhkan";
        if (pembayaran === "Belum Bayar") return "Menunggu Pembayaran";
        return "Diproses";
    }

    function normalizeMetode(raw) {
        const u = String(raw || "").toUpperCase();
        if (u.indexOf("QRIS") !== -1) return "QRIS";
        if (u.indexOf("VIRTUAL") !== -1 || u === "VA") return "Virtual Account";
        if (u.indexOf("TRANSFER") !== -1 || u.indexOf("BANK") !== -1) return "Transfer Bank";
        if (u.indexOf("TEMPAT") !== -1 || u.indexOf("COD") !== -1) return "Bayar di Tempat";
        return raw || "QRIS";
    }

    function getAllOrders() {
        const mapById = {};
        const master = parseJson(localStorage.getItem("karsa_all_orders"), []);
        if (Array.isArray(master)) {
            master.forEach(function (o) {
                if (o && o.id) mapById[o.id] = o;
            });
        }

        /* Also scan all legacy per-user karsa_orders_* keys so older orders appear too */
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.indexOf("karsa_orders_") === 0) {
                const emailFromKey = key.replace("karsa_orders_", "");
                const list = parseJson(localStorage.getItem(key), []);
                if (Array.isArray(list)) {
                    list.forEach(function (o) {
                        if (o && o.id && !mapById[o.id]) {
                            const isCod = normalizeMetode(o.metode) === "Bayar di Tempat";
                            mapById[o.id] = Object.assign({
                                email: emailFromKey === "member" ? "" : emailFromKey,
                                pembayaran: isCod ? "Belum Bayar" : "Sudah Bayar",
                                pemenuhan: o.status === "Selesai" ? "Selesai" : (o.status === "Dikirim" ? "Sedang Dikirim" : "Belum Diproses"),
                                statusTransaksi: isCod ? "Menunggu" : "Selesai",
                                timestamp: Date.now()
                            }, o);
                        }
                    });
                }
            }
        }

        const result = Object.keys(mapById).map(function (k) {
            const o = mapById[k];
            const isCod = normalizeMetode(o.metode) === "Bayar di Tempat";
            o.metode = normalizeMetode(o.metode);
            if (!o.pembayaran) o.pembayaran = isCod ? "Belum Bayar" : "Sudah Bayar";
            if (!o.pemenuhan) o.pemenuhan = o.status === "Selesai" ? "Selesai" : "Belum Diproses";
            if (!o.statusTransaksi) o.statusTransaksi = o.pembayaran === "Sudah Bayar" ? "Selesai" : "Menunggu";
            return o;
        });

        result.sort(function (a, b) {
            return (Number(b.timestamp) || 0) - (Number(a.timestamp) || 0);
        });
        return result;
    }

    function saveAllOrders(orders) {
        const list = Array.isArray(orders) ? orders : [];
        localStorage.setItem("karsa_all_orders", JSON.stringify(list));

        /* Group by user email and sync back to karsa_orders_<email> */
        const byEmail = {};
        list.forEach(function (o) {
            const em = (o.email || "").trim().toLowerCase();
            if (em) {
                if (!byEmail[em]) byEmail[em] = [];
                byEmail[em].push(o);
            }
        });

        /* Update every existing karsa_orders_<email> key */
        const existingKeys = [];
        for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i);
            if (key && key.indexOf("karsa_orders_") === 0) {
                existingKeys.push(key);
            }
        }
        existingKeys.forEach(function (key) {
            const em = key.replace("karsa_orders_", "").toLowerCase();
            if (byEmail[em]) {
                localStorage.setItem(key, JSON.stringify(byEmail[em]));
            } else {
                localStorage.setItem(key, JSON.stringify([]));
            }
        });
        Object.keys(byEmail).forEach(function (em) {
            localStorage.setItem("karsa_orders_" + em, JSON.stringify(byEmail[em]));
        });
    }

    /* ==================== ULASAN PELANGGAN ==================== */
    function getUlasan() {
        const list = parseJson(localStorage.getItem("karsa_ulasan_list"), []);
        if (!Array.isArray(list)) return [];
        let changed = false;
        list.forEach(function (u, idx) {
            if (!u.id) {
                u.id = "REV-" + String(100 + idx);
                changed = true;
            }
            if (u.balasanAdmin === undefined) {
                u.balasanAdmin = "";
                changed = true;
            }
        });
        if (changed) {
            try { localStorage.setItem("karsa_ulasan_list", JSON.stringify(list)); } catch (e) {}
        }
        return list;
    }

    function saveUlasan(list) {
        localStorage.setItem("karsa_ulasan_list", JSON.stringify(Array.isArray(list) ? list : []));
    }

    /* ==================== KEUANGAN ==================== */
    function getKeuanganManual() {
        const list = parseJson(localStorage.getItem("karsa_keuangan_manual"), []);
        return Array.isArray(list) ? list : [];
    }

    function saveKeuanganManual(list) {
        localStorage.setItem("karsa_keuangan_manual", JSON.stringify(Array.isArray(list) ? list : []));
    }

    function hitungPeriode(timestamp) {
        if (!timestamp) return "hari-ini";
        const now = Date.now();
        const diffDays = (now - Number(timestamp)) / (1000 * 60 * 60 * 24);
        if (diffDays <= 1) return "hari-ini";
        if (diffDays <= 7) return "minggu-ini";
        return "bulan-ini";
    }

    function getAllKeuanganRows() {
        const rows = [];
        const orders = getAllOrders();
        orders.forEach(function (o) {
            if (o.statusTransaksi === "Refund") return;
            const ringkasan = (Array.isArray(o.items) && o.items.length > 0)
                ? o.items.map(function (it) { return (it.nama || "Produk") + " (" + (it.qty || 1) + "x)"; }).join(", ")
                : "Pesanan " + o.id;
            rows.push({
                id: "ORD-" + o.id,
                orderId: o.id,
                source: "order",
                tanggal: o.waktu || "-",
                deskripsi: ringkasan + " — " + (o.penerima || o.email || "Pelanggan"),
                kategori: "Pemasukan",
                metode: normalizeMetode(o.metode),
                jumlah: Number(o.total) || 0,
                periode: hitungPeriode(o.timestamp)
            });
        });

        const manual = getKeuanganManual();
        manual.forEach(function (m) {
            rows.push(Object.assign({ source: "manual" }, m));
        });

        return rows;
    }

    /* ==================== LAYANAN SERVICE ==================== */
    function getLayanan() {
        const saved = parseJson(localStorage.getItem("karsa_layanan_list"), null);
        if (Array.isArray(saved)) return saved;
        const copy = DEFAULT_LAYANAN.map(function (item) { return Object.assign({}, item); });
        try { localStorage.setItem("karsa_layanan_list", JSON.stringify(copy)); } catch (e) {}
        return copy;
    }

    function saveLayanan(list) {
        localStorage.setItem("karsa_layanan_list", JSON.stringify(Array.isArray(list) ? list : []));
    }

    /* ==================== INJECT SIDEBAR ULASAN + LIHAT TOKO ==================== */
    function injectCommonNav(activePage) {
        /* 1. Add Ulasan Pelanggan to sidebar if not already present */
        const menuList = document.querySelector(".menu-list");
        if (menuList && !menuList.querySelector('a[href*="ulasan-pelanggan"]')) {
            const isUlasan = activePage === "ulasan";
            const ulasanCount = getUlasan().length;
            const li = document.createElement("li");
            li.innerHTML =
                '<a href="../ulasan-pelanggan/ulasan-pelanggan.html" class="menu-item' + (isUlasan ? ' active' : '') + '"' + (isUlasan ? ' aria-current="page"' : '') + '>' +
                '  <span class="menu-icon" style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;font-size:15px;color:' + (isUlasan ? '#FFFFFF' : '#7A817E') + ';">&#9733;</span>' +
                '  <span class="menu-label">Ulasan Pelanggan' + (ulasanCount > 0 ? ' (' + ulasanCount + ')' : '') + '</span>' +
                '</a>';
            menuList.appendChild(li);
        }

        /* 2. Add Lihat Toko (Storefront Karsa Merch) link to sidebar if not already present */
        if (menuList && !menuList.querySelector('a[data-karsa-storefront-link]')) {
            const liStore = document.createElement("li");
            liStore.style.marginTop = "12px";
            liStore.style.paddingTop = "12px";
            liStore.style.borderTop = "1px solid #E5E7EB";
            liStore.innerHTML =
                '<a href="' + getStorefrontUrl() + '" class="menu-item" data-karsa-storefront-link="1">' +
                '  <span class="menu-icon" style="display:inline-flex;align-items:center;justify-content:center;width:18px;height:18px;font-size:14px;color:#104E52;">&#128722;</span>' +
                '  <span class="menu-label">Web Karsa Merch</span>' +
                '</a>';
            menuList.appendChild(liStore);
        }
    }

    global.KarsaBridge = {
        escapeHtml: escapeHtml,
        kategoriToSlug: kategoriToSlug,
        getStorefrontUrl: getStorefrontUrl,
        getProdukList: getProdukList,
        saveProdukList: saveProdukList,
        getUsers: getUsers,
        saveUsers: saveUsers,
        getAllOrders: getAllOrders,
        saveAllOrders: saveAllOrders,
        mapPemenuhanToCustomerStatus: mapPemenuhanToCustomerStatus,
        normalizeMetode: normalizeMetode,
        getUlasan: getUlasan,
        saveUlasan: saveUlasan,
        getKeuanganManual: getKeuanganManual,
        saveKeuanganManual: saveKeuanganManual,
        getAllKeuanganRows: getAllKeuanganRows,
        getLayanan: getLayanan,
        saveLayanan: saveLayanan,
        injectCommonNav: injectCommonNav
    };
})(window);
