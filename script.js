/* BENGKELKU - CRUD BARANG + NAVIGASI + LOCAL STORAGE (kode barang otomatis) */

const STORAGE_KEY = "bengkelku_barang";
const TRANSACTION_STORAGE_KEY = "bengkelku_transaksi";
const ADMIN_ACCOUNT_KEY = "bengkelku_admin_account";
const ADMIN_SESSION_KEY = "bengkelku_admin_session";
const KONDISI_VALID = ["Baik", "Rusak Ringan", "Rusak", "Bermasalah"];

/* Prefix kode otomatis per kategori */
const PREFIX_KATEGORI = {
    "Pelumas": "OL",
    "Suku Cadang": "SC",
    "Kelistrikan": "KL",
    "Peralatan": "PR",
    "Lainnya": "LN"
};

const $ = (id) => document.getElementById(id);

function normalizeBarang(barang) {
    const item = barang && typeof barang === "object" ? barang : {};
    const stok = Number(item.stok);
    const harga = Number(item.harga);
    return Object.assign({}, item, {
        nama: typeof item.nama === "string" ? item.nama : "",
        kode: typeof item.kode === "string" ? item.kode : "",
        kategori: typeof item.kategori === "string" && item.kategori ? item.kategori : "Lainnya",
        merek: typeof item.merek === "string" && item.merek ? item.merek : "Belum diisi",
        satuan: typeof item.satuan === "string" && /[A-Za-z]/.test(item.satuan) ? item.satuan.trim() : "pcs",
        harga: Number.isFinite(harga) && harga >= 0 ? harga : 0,
        stok: Number.isInteger(stok) && stok >= 0 ? stok : 0,
        kondisi: KONDISI_VALID.includes(item.kondisi) ? item.kondisi : "Baik",
        catatanKondisi: typeof item.catatanKondisi === "string" ? item.catatanKondisi : "",
        kondisiDiperbaruiAt: typeof item.kondisiDiperbaruiAt === "string" ? item.kondisiDiperbaruiAt : "",
        riwayatKondisi: Array.isArray(item.riwayatKondisi) ? item.riwayatKondisi : []
    });
}

let barangData = [];
try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) barangData = saved;
} catch (error) {
    console.error("Data barang tersimpan tidak dapat dibaca.", error);
    barangData = [];
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(barangData));
}

function saveTransactions() {
    localStorage.setItem(TRANSACTION_STORAGE_KEY, JSON.stringify(transactionData));
}

if (localStorage.getItem(STORAGE_KEY) === null) {
    barangData = [
        { nama: "Oli Mesin 10W-40", kode: "OL-001", kategori: "Pelumas", merek: "Shell", satuan: "liter", harga: 85000, stok: 2 },
        { nama: "Filter Oli", kode: "SC-001", kategori: "Suku Cadang", merek: "Honda", satuan: "pcs", harga: 35000, stok: 15 },
        { nama: "Kampas Rem", kode: "SC-002", kategori: "Suku Cadang", merek: "Federal", satuan: "set", harga: 65000, stok: 5 },
        { nama: "Aki 12V", kode: "KL-001", kategori: "Kelistrikan", merek: "Yuasa", satuan: "pcs", harga: 450000, stok: 7 }
    ];
    saveData();
}

barangData = barangData.map(normalizeBarang);
saveData();

function loadTransactions() {
    try {
        const saved = JSON.parse(localStorage.getItem(TRANSACTION_STORAGE_KEY));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        console.error("Riwayat transaksi tersimpan tidak dapat dibaca.", error);
        return [];
    }
}

let transactionData = loadTransactions();

/* ELEMENT */
const navItems = document.querySelectorAll(".nav-item");
const pageSections = document.querySelectorAll(".page-section");
const sidebar = document.querySelector(".sidebar");
const menuButton = $("menuButton");
const modal = $("barangModal");
const detailModal = $("detailModal");
const barangForm = $("barangForm");
const barangTable = $("barangTable");
const addBarangButton = $("addBarangButton");
const closeModal = $("closeModal");
const cancelModal = $("cancelModal");
const closeDetail = $("closeDetail");
const searchBarang = $("searchBarang");
const globalSearch = document.querySelector(".topbar .search");
const filterStatus = $("filterStatus");
const transaksiModal = $("transaksiModal");
const transaksiForm = $("transaksiForm");
const transaksiBarang = $("transaksiBarang");
const transaksiJumlah = $("transaksiJumlah");
const transaksiCatatan = $("transaksiCatatan");
const barangMasukTable = $("barangMasukTable");
const barangKeluarTable = $("barangKeluarTable");
const kondisiTable = $("kondisiTable");
const loginForm = $("loginForm");
const loginUsername = $("loginUsername");
const authName = $("authName");
const authNameGroup = $("authNameGroup");
const loginPassword = $("loginPassword");
const loginResetButton = $("loginResetButton");
const loginModeSwitch = $("loginModeSwitch");
const loginModeToggle = $("loginModeToggle");
const loginMessage = $("loginMessage");
const adminName = $("adminName");
const avatar = document.querySelector(".avatar");
const adminSettingsForm = $("adminSettingsForm");
const settingsUsername = $("settingsUsername");
const settingsName = $("settingsName");
const settingsPassword = $("settingsPassword");
const appShell = document.querySelector(".app");
const sidebarBackdrop = $("sidebarBackdrop");

/* AKUN ADMIN */
function loadAdminAccount() {
    try {
        const account = JSON.parse(localStorage.getItem(ADMIN_ACCOUNT_KEY));
        if (account && typeof account.username === "string" &&
            typeof account.salt === "string" && typeof account.passwordHash === "string") {
            return account;
        }
    } catch (error) {
        console.error("Akun admin tersimpan tidak dapat dibaca.", error);
    }
    return null;
}

let adminAccount = loadAdminAccount();
let accountResetMode = false;
let accountRegisterMode = false;

function resetPasswordVisibility() {
    document.querySelectorAll(".password-toggle").forEach(function (button) {
        const passwordInput = $(button.dataset.passwordToggle);
        if (!passwordInput) return;
        passwordInput.type = "password";
        button.classList.remove("is-visible");
        button.setAttribute("aria-label", "Tampilkan password");
        button.setAttribute("title", "Tampilkan password");
        button.setAttribute("aria-pressed", "false");
    });
}

document.querySelectorAll(".password-toggle").forEach(function (button) {
    button.addEventListener("click", function () {
        const passwordInput = $(button.dataset.passwordToggle);
        if (!passwordInput) return;

        const showPassword = passwordInput.type === "password";
        passwordInput.type = showPassword ? "text" : "password";
        button.classList.toggle("is-visible", showPassword);
        button.setAttribute("aria-label", showPassword ? "Sembunyikan password" : "Tampilkan password");
        button.setAttribute("title", showPassword ? "Sembunyikan password" : "Tampilkan password");
        button.setAttribute("aria-pressed", String(showPassword));
    });
});

function renderAdminSettings() {
    if (!adminAccount) return;
    settingsUsername.value = adminAccount.username;
    settingsName.value = adminAccount.name || adminAccount.username;
    settingsPassword.value = "";
    resetPasswordVisibility();
}

function renderLoginForm() {
    const setupMode = !adminAccount;
    const registrationMode = setupMode && accountRegisterMode;
    const resetMode = accountResetMode && !setupMode;
    resetPasswordVisibility();

    $("loginTitle").textContent = registrationMode ? "Daftar Admin" : resetMode ? "Atur Ulang Password" : "Login Admin";
    $("loginDescription").textContent = registrationMode
        ? "Daftarkan nama, username, dan password untuk mulai mengelola inventaris."
        : resetMode
            ? "Masukkan nama dan username akun untuk membuat password baru."
            : "Masuk untuk mengelola data BengkelKu.";
    $("loginSubmit").textContent = registrationMode ? "Daftar dan Masuk" : resetMode ? "Simpan Password Baru" : "Masuk";

    loginResetButton.hidden = setupMode;
    loginResetButton.textContent = resetMode ? "Kembali ke Login" : "Lupa password?";
    loginModeSwitch.hidden = !setupMode;
    $("loginModePrompt").textContent = registrationMode ? "Sudah memiliki akun?" : "Belum memiliki akun?";
    loginModeToggle.textContent = registrationMode ? "Masuk" : "Daftar";
    loginUsername.type = "text";
    loginUsername.minLength = 3;
    loginUsername.maxLength = 40;
    loginUsername.autocomplete = "username";
    $("loginUsernameLabel").textContent = "Username";
    authNameGroup.hidden = !registrationMode && !resetMode;
    authName.required = registrationMode || resetMode;
    $("authNameLabel").textContent = resetMode ? "Nama yang didaftarkan" : "Nama Lengkap";
    loginPassword.autocomplete = registrationMode || resetMode ? "new-password" : "current-password";
    $("loginPasswordLabel").textContent = "Password";
    $("loginSecurityNote").textContent = resetMode
        ? "Nama dan username hanya dicocokkan di browser ini. Pemulihan akun yang aman memerlukan server."
        : "Akun dan data tersimpan di browser ini, bukan layanan online.";
    loginMessage.textContent = "";
}

function passwordToBytes(hex) {
    const bytes = new Uint8Array(hex.length / 2);
    for (let i = 0; i < bytes.length; i++) {
        bytes[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
    }
    return bytes;
}

function bytesToHex(bytes) {
    return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

function createSalt() {
    return bytesToHex(window.crypto.getRandomValues(new Uint8Array(16)));
}

async function hashAdminPassword(password, salt) {
    if (!window.crypto || !window.crypto.subtle) {
        throw new Error("Browser ini tidak mendukung penyimpanan password yang aman.");
    }
    const key = await window.crypto.subtle.importKey(
        "raw", new TextEncoder().encode(password), "PBKDF2", false, ["deriveBits"]
    );
    const hash = await window.crypto.subtle.deriveBits(
        { name: "PBKDF2", salt: passwordToBytes(salt), iterations: 100000, hash: "SHA-256" },
        key, 256
    );
    return bytesToHex(new Uint8Array(hash));
}

function showAdminSession(username) {
    const name = adminAccount && adminAccount.name ? adminAccount.name : username;
    adminName.textContent = name;
    avatar.textContent = name.trim().slice(0, 1).toUpperCase();
    $("dashboardAdminName").textContent = name;
}

loginForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = loginUsername.value.trim().toLowerCase();
    const name = authName.value.trim();
    const password = loginPassword.value;
    const setupMode = !adminAccount;
    const registrationMode = setupMode && accountRegisterMode;
    const resetMode = accountResetMode && !setupMode;

    if (setupMode && !registrationMode) {
        loginMessage.textContent = "Belum ada akun admin. Silakan daftar terlebih dahulu.";
        return;
    }
    if (!resetMode && (username.length < 3 || username.length > 40)) {
        loginMessage.textContent = "Username harus berisi 3 sampai 40 karakter.";
        return;
    }
    if ((registrationMode || resetMode) && (name.length < 2 || name.length > 80)) {
        loginMessage.textContent = "Nama harus berisi 2 sampai 80 karakter.";
        return;
    }
    if (password.length < 8) {
        loginMessage.textContent = "Password minimal 8 karakter.";
        return;
    }
    const submitButton = $("loginSubmit");
    submitButton.disabled = true;
    loginMessage.textContent = "";

    try {
        if (registrationMode) {
            const salt = createSalt();
            const newAccount = {
                name: name,
                username: username,
                salt: salt,
                passwordHash: await hashAdminPassword(password, salt)
            };
            localStorage.setItem(ADMIN_ACCOUNT_KEY, JSON.stringify(newAccount));
            adminAccount = newAccount;
            accountRegisterMode = false;
            accountResetMode = false;
        } else if (resetMode) {
            const registeredName = String(adminAccount.name || adminAccount.username).trim().toLowerCase();
            if (username !== adminAccount.username || name.toLowerCase() !== registeredName) {
                loginMessage.textContent = "Nama atau username tidak cocok dengan akun yang terdaftar.";
                return;
            }
            const salt = createSalt();
            const updatedAccount = Object.assign({}, adminAccount, {
                salt: salt,
                passwordHash: await hashAdminPassword(password, salt)
            });
            localStorage.setItem(ADMIN_ACCOUNT_KEY, JSON.stringify(updatedAccount));
            adminAccount = updatedAccount;
            accountResetMode = false;
        } else {
            const submittedHash = await hashAdminPassword(password, adminAccount.salt);
            if (username !== adminAccount.username || submittedHash !== adminAccount.passwordHash) {
                loginMessage.textContent = "Username atau password salah.";
                return;
            }
        }

        sessionStorage.setItem(ADMIN_SESSION_KEY, adminAccount.username);
        showAdminSession(adminAccount.username);
        renderAdminSettings();
        document.body.classList.remove("auth-required");
        loginForm.reset();
        renderLoginForm();
    } catch (error) {
        loginMessage.textContent = error.message || "Login gagal. Silakan coba lagi.";
    } finally {
        submitButton.disabled = false;
    }
});

loginResetButton.addEventListener("click", function () {
    accountResetMode = !accountResetMode;
    accountRegisterMode = false;
    loginForm.reset();
    renderLoginForm();
    if (accountResetMode) loginUsername.focus({ preventScroll: true });
});

loginModeToggle.addEventListener("click", function () {
    accountRegisterMode = !accountRegisterMode;
    accountResetMode = false;
    loginForm.reset();
    renderLoginForm();
    loginUsername.focus({ preventScroll: true });
});

adminSettingsForm.addEventListener("submit", async function (event) {
    event.preventDefault();

    const username = settingsUsername.value.trim().toLowerCase();
    const name = settingsName.value.trim();
    const password = settingsPassword.value;

    if (username.length < 3 || username.length > 40) {
        showToast("Username harus berisi 3 sampai 40 karakter.", "error");
        return;
    }
    if (name.length < 2 || name.length > 80) {
        showToast("Nama admin harus berisi 2 sampai 80 karakter.", "error");
        return;
    }
    if (password && password.length < 8) {
        showToast("Password baru harus minimal 8 karakter.", "error");
        return;
    }

    const saveButton = adminSettingsForm.querySelector("button[type='submit']");
    saveButton.disabled = true;

    try {
        const updatedAccount = Object.assign({}, adminAccount, { username: username, name: name });

        if (password) {
            const salt = createSalt();
            updatedAccount.salt = salt;
            updatedAccount.passwordHash = await hashAdminPassword(password, salt);
        }

        localStorage.setItem(ADMIN_ACCOUNT_KEY, JSON.stringify(updatedAccount));
        sessionStorage.setItem(ADMIN_SESSION_KEY, updatedAccount.username);
        adminAccount = updatedAccount;
        showAdminSession(updatedAccount.username);
        renderAdminSettings();
        showToast("Akun admin berhasil diperbarui.");
    } catch (error) {
        showToast(error.message || "Pengaturan akun tidak dapat disimpan.", "error");
    } finally {
        saveButton.disabled = false;
    }
});

$("logoutButton").addEventListener("click", function () {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
    accountResetMode = false;
    accountRegisterMode = false;
    loginForm.reset();
    renderLoginForm();
    document.body.classList.add("auth-required");
    loginUsername.focus();
});

if (adminAccount && sessionStorage.getItem(ADMIN_SESSION_KEY) === adminAccount.username) {
    showAdminSession(adminAccount.username);
    renderAdminSettings();
    document.body.classList.remove("auth-required");
} else {
    document.body.classList.add("auth-required");
    renderLoginForm();
}

/* HELPER */
function getKondisi(barang) {
    return KONDISI_VALID.includes(barang.kondisi) ? barang.kondisi : "Baik";
}

function getStatus(stok) {
    return Number(stok) <= 7 ? "Menipis" : "Normal";
}

function getStatusBadge(status) {
    if (status === "Normal") {
        return '<span class="badge success-badge">Normal</span>';
    }
    return '<span class="badge warning">Menipis</span>';
}

function escapeHTML(text) {
    return String(text === null || text === undefined ? "" : text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function formatRupiah(value) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(Number(value) || 0);
}

function formatDateTime(value) {
    if (!value) return "Belum diperbarui";
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "Belum diperbarui";
    return new Intl.DateTimeFormat("id-ID", { dateStyle: "medium", timeStyle: "short" }).format(date);
}

/* TAMPILKAN DATA BARANG */
function renderBarang() {
    if (!barangTable) return;

    const keyword = searchBarang ? searchBarang.value.trim().toLowerCase() : "";
    const filter = filterStatus ? filterStatus.value : "semua";

    barangTable.innerHTML = "";
    let nomor = 0;

    barangData.forEach(function (barang, index) {
        const status = getStatus(barang.stok);
        const searchable = [
            barang.nama, barang.kode, barang.kategori, barang.merek,
            barang.satuan, String(barang.harga), String(barang.stok)
        ].join(" ").toLowerCase();

        if (keyword && !searchable.includes(keyword)) return;
        if (filter !== "semua" && status.toLowerCase() !== filter) return;

        nomor++;

        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${nomor}</td>
            <td><strong>${escapeHTML(barang.nama)}</strong></td>
            <td>${escapeHTML(barang.kode)}</td>
            <td>${escapeHTML(barang.kategori)}</td>
            <td>${escapeHTML(barang.merek)}</td>
            <td>${escapeHTML(barang.satuan)}</td>
            <td>${formatRupiah(barang.harga)}</td>
            <td>${barang.stok}</td>
            <td>${getStatusBadge(status)}</td>
            <td>
                <button class="table-btn detail-btn" data-index="${index}">Detail</button>
                <button class="table-btn edit-btn" data-index="${index}">Edit</button>
                <button class="table-btn delete delete-btn" data-index="${index}">Hapus</button>
            </td>
        `;
        barangTable.appendChild(row);
    });

    if (barangTable.children.length === 0) {
        const emptyRow = document.createElement("tr");
        emptyRow.innerHTML = `
            <td colspan="10" style="text-align:center;padding:24px;color:#64748b;">
                Tidak ada data barang yang sesuai.
            </td>
        `;
        barangTable.appendChild(emptyRow);
    }

    updateBarangCount(nomor);
}

function updateBarangCount(visibleCount = barangData.length) {
    const counter = document.querySelector(".pagination > span");
    if (counter) {
        counter.textContent = `Menampilkan ${visibleCount} dari ${barangData.length} data barang`;
    }
}

/* KODE BARANG OTOMATIS */
function buatKodeBarang(kategori) {
    const prefix = PREFIX_KATEGORI[kategori];
    if (!prefix) return "";

    const nomorTerpakai = barangData
        .filter((barang) => barang.kode.toUpperCase().startsWith(prefix + "-"))
        .map((barang) => parseInt(barang.kode.split("-")[1], 10))
        .filter((nomor) => !isNaN(nomor));

    const berikutnya = (nomorTerpakai.length ? Math.max(...nomorTerpakai) : 0) + 1;
    return prefix + "-" + String(berikutnya).padStart(3, "0");
}

$("kategoriBarang").addEventListener("change", function () {
    /* Saat edit, kode lama tidak diganti */
    if ($("editIndex").value !== "") return;
    $("kodeBarang").value = buatKodeBarang(this.value);
});

/* MODAL TAMBAH / EDIT */
function openAddModal() {
    barangForm.reset();
    $("editIndex").value = "";
    $("kodeBarang").value = "";
    $("kodeBarang").readOnly = true;
    $("modalTitle").textContent = "Tambah Barang";
    modal.classList.add("show");
    $("namaBarang").focus();
}

function openEditModal(index) {
    const barang = barangData[index];
    if (!barang) return;

    $("editIndex").value = index;
    $("modalTitle").textContent = "Edit Barang";
    $("namaBarang").value = barang.nama;
    $("kodeBarang").value = barang.kode;
    $("kodeBarang").readOnly = false;
    $("kategoriBarang").value = barang.kategori;
    $("merekBarang").value = barang.merek;
    $("satuanBarang").value = barang.satuan;
    $("hargaBarang").value = barang.harga;
    modal.classList.add("show");
}

function closeBarangModal() {
    modal.classList.remove("show");
}

barangForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const nama = $("namaBarang").value.trim();
    const kode = $("kodeBarang").value.trim();
    const kategori = $("kategoriBarang").value;
    const merek = $("merekBarang").value.trim();
    const satuan = $("satuanBarang").value.trim();
    const harga = Number($("hargaBarang").value);
    const editIndex = $("editIndex").value;

    const dataSebelumnya = editIndex !== "" ? barangData[Number(editIndex)] : null;
    const stok = dataSebelumnya ? Number(dataSebelumnya.stok) : 0;

    if (!nama || !kode || !kategori || !merek || !satuan) {
        showToast("Semua data harus diisi.", "error");
        return;
    }
    if (!/[A-Za-z]/.test(satuan)) {
        showToast("Satuan harus berupa teks, seperti pcs, liter, atau set.", "error");
        return;
    }
    if (!Number.isInteger(stok) || stok < 0) {
        showToast("Jumlah stok tidak valid.", "error");
        return;
    }
    if (!Number.isInteger(harga) || harga < 0) {
        showToast("Harga harus berupa angka bulat minimal 0.", "error");
        return;
    }

    const kodeSudahAda = barangData.some(function (barang, index) {
        return barang.kode.toLowerCase() === kode.toLowerCase() && String(index) !== editIndex;
    });

    if (kodeSudahAda) {
        showToast("Kode barang sudah digunakan.", "error");
        return;
    }

    const dataBaru = {
        nama: nama,
        kode: kode.toUpperCase(),
        kategori: kategori,
        merek: merek,
        satuan: satuan,
        harga: harga,
        stok: stok,
        kondisi: dataSebelumnya ? getKondisi(dataSebelumnya) : "Baik",
        catatanKondisi: dataSebelumnya ? dataSebelumnya.catatanKondisi || "" : "",
        kondisiDiperbaruiAt: dataSebelumnya ? dataSebelumnya.kondisiDiperbaruiAt || "" : "",
        riwayatKondisi: dataSebelumnya && Array.isArray(dataSebelumnya.riwayatKondisi)
            ? dataSebelumnya.riwayatKondisi
            : []
    };

    if (editIndex !== "") {
        const kodeLama = dataSebelumnya.kode;
        barangData[Number(editIndex)] = dataBaru;

        /* Samakan kode dan nama di riwayat transaksi */
        if (kodeLama !== dataBaru.kode || dataSebelumnya.nama !== dataBaru.nama) {
            transactionData.forEach(function (transaction) {
                if (transaction.kode === kodeLama) {
                    transaction.kode = dataBaru.kode;
                    transaction.nama = dataBaru.nama;
                }
            });
            saveTransactions();
            renderTransactions();
        }

        showToast("Data barang berhasil diperbarui.");
    } else {
        barangData.push(dataBaru);
        showToast("Data barang berhasil ditambahkan.");
    }

    saveData();
    renderBarang();
    renderKondisi();
    closeBarangModal();
    updateDashboard();
});

/* DETAIL BARANG */
function openDetail(index) {
    const barang = barangData[index];
    if (!barang) return;

    $("detailNama").textContent = barang.nama;
    $("detailKode").textContent = barang.kode;
    $("detailKategori").textContent = barang.kategori;
    $("detailMerek").textContent = barang.merek;
    $("detailSatuan").textContent = barang.satuan;
    $("detailHarga").textContent = formatRupiah(barang.harga);
    $("detailStok").textContent = barang.stok + " " + barang.satuan;
    $("detailStatus").textContent = getStatus(barang.stok);
    $("detailKondisi").textContent = getKondisi(barang);
    $("detailCatatanKondisi").textContent = barang.catatanKondisi || "-";
    $("detailKondisiDiperbarui").textContent = formatDateTime(barang.kondisiDiperbaruiAt);

    detailModal.classList.add("show");
}

/* HAPUS */
function deleteBarang(index) {
    const barang = barangData[index];
    if (!barang) return;
    if (!confirm(`Hapus barang "${barang.nama}"?`)) return;

    barangData.splice(index, 1);
    saveData();
    renderBarang();
    renderKondisi();
    updateDashboard();
    showToast("Data barang berhasil dihapus.");
}

/* TRANSAKSI */
function renderTransactions() {
    [
        { type: "masuk", table: barangMasukTable },
        { type: "keluar", table: barangKeluarTable }
    ].forEach(function (config) {
        if (!config.table) return;

        const pageName = config.type === "masuk" ? "barang-masuk" : "barang-keluar";
        const query = $("page-" + pageName).classList.contains("active") && globalSearch
            ? globalSearch.value.trim().toLowerCase()
            : "";
        const allRows = transactionData.filter((t) => t.tipe === config.type);
        const rows = allRows.filter(function (transaction) {
            const searchable = [transaction.nama, transaction.kode]
                .map((value) => String(value || "").toLowerCase())
                .join(" ");
            return !query || searchable.includes(query);
        });
        config.table.innerHTML = "";

        if (rows.length === 0) {
            config.table.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align:center;padding:24px;color:#64748b;">
                        ${allRows.length === 0 ? "Belum ada transaksi." : "Tidak ada transaksi yang cocok dengan pencarian."}
                    </td>
                </tr>
            `;
            return;
        }

        rows.forEach(function (transaction, index) {
            const row = document.createElement("tr");
            const barang = barangData.find((item) => item.kode === transaction.kode);
            const satuan = typeof transaction.satuan === "string" && /[A-Za-z]/.test(transaction.satuan)
                ? transaction.satuan
                : barang ? barang.satuan : "pcs";

            row.innerHTML = `
                <td>${index + 1}</td>
                <td>${escapeHTML(new Date(transaction.tanggal).toLocaleDateString("id-ID"))}</td>
                <td>${escapeHTML(transaction.kode)}</td>
                <td>${escapeHTML(transaction.nama)}</td>
                <td>${Number(transaction.jumlah)}</td>
                <td>${escapeHTML(satuan)}</td>
                <td>${escapeHTML(transaction.catatan)}</td>
            `;
            config.table.appendChild(row);
        });
    });
}

/* KONDISI BARANG */
function renderKondisi() {
    if (!kondisiTable) return;

    kondisiTable.innerHTML = "";

    barangData.forEach(function (barang, index) {
        const row = document.createElement("tr");
        const options = KONDISI_VALID.map(function (kondisi) {
            return `<option value="${kondisi}" ${getKondisi(barang) === kondisi ? "selected" : ""}>${kondisi}</option>`;
        }).join("");

        row.innerHTML = `
            <td>${escapeHTML(barang.kode)}</td>
            <td>${escapeHTML(barang.nama)}</td>
            <td>${Number(barang.stok)}</td>
            <td>
                <select class="condition-select" data-index="${index}" aria-label="Kondisi ${escapeHTML(barang.nama)}">
                    ${options}
                </select>
            </td>
            <td>
                <input class="condition-note" data-index="${index}" type="text" maxlength="200" placeholder="Jelaskan masalah" aria-label="Catatan kondisi ${escapeHTML(barang.nama)}">
            </td>
            <td>${escapeHTML(formatDateTime(barang.kondisiDiperbaruiAt))}</td>
        `;
        row.querySelector(".condition-note").value = barang.catatanKondisi || "";
        kondisiTable.appendChild(row);
    });

    if (barangData.length === 0) {
        kondisiTable.innerHTML = `
            <tr>
                <td colspan="6" style="text-align:center;padding:24px;color:#64748b;">
                    Belum ada data barang.
                </td>
            </tr>
        `;
    }

    const counts = { "Baik": 0, "Rusak Ringan": 0, "Rusak": 0, "Bermasalah": 0 };
    barangData.forEach((barang) => counts[getKondisi(barang)]++);

    const metricValues = document.querySelectorAll("#page-kondisi .metric-value");
    if (metricValues.length >= 4) {
        metricValues[0].textContent = counts["Baik"];
        metricValues[1].textContent = counts["Rusak Ringan"];
        metricValues[2].textContent = counts["Rusak"];
        metricValues[3].textContent = counts["Bermasalah"];
    }
}

let activeTransactionType = "";

function openTransactionModal(type) {
    activeTransactionType = type;

    $("transaksiModalTitle").textContent = type === "masuk" ? "Tambah Barang Masuk" : "Tambah Barang Keluar";
    $("transaksiCatatanLabel").textContent = type === "masuk" ? "Supplier" : "Keterangan";
    transaksiCatatan.placeholder = type === "masuk" ? "Nama supplier" : "Alasan barang keluar";

    transaksiBarang.innerHTML =
        '<option value="">Pilih barang</option>' +
        barangData.map(function (barang) {
            return `<option value="${escapeHTML(barang.kode)}">${escapeHTML(barang.kode)} - ${escapeHTML(barang.nama)} (stok: ${Number(barang.stok)})</option>`;
        }).join("");

    transaksiForm.reset();
    transaksiModal.classList.add("show");
}

function closeTransactionModal() {
    transaksiModal.classList.remove("show");
}

transaksiForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const barang = barangData.find((item) => item.kode === transaksiBarang.value);
    const jumlah = Number(transaksiJumlah.value);
    const catatan = transaksiCatatan.value.trim();

    if (!barang || !Number.isInteger(jumlah) || jumlah <= 0 || !catatan) {
        showToast("Pilih barang dan isi jumlah serta keterangan dengan benar.", "error");
        return;
    }
    if (activeTransactionType === "keluar" && jumlah > Number(barang.stok)) {
        showToast("Stok tidak mencukupi untuk transaksi keluar.", "error");
        return;
    }

    barang.stok = Number(barang.stok) + (activeTransactionType === "masuk" ? jumlah : -jumlah);

    transactionData.unshift({
        tipe: activeTransactionType,
        tanggal: new Date().toISOString(),
        kode: barang.kode,
        nama: barang.nama,
        satuan: barang.satuan,
        jumlah: jumlah,
        catatan: catatan
    });

    saveData();
    saveTransactions();
    renderBarang();
    renderTransactions();
    renderKondisi();
    updateDashboard();
    closeTransactionModal();
    showToast(activeTransactionType === "masuk"
        ? "Barang masuk berhasil dicatat dan stok diperbarui."
        : "Barang keluar berhasil dicatat dan stok diperbarui.");
});

$("addBarangMasukButton").addEventListener("click", () => openTransactionModal("masuk"));
$("addBarangKeluarButton").addEventListener("click", () => openTransactionModal("keluar"));
$("closeTransaksiModal").addEventListener("click", closeTransactionModal);
$("cancelTransaksiModal").addEventListener("click", closeTransactionModal);

transaksiModal.addEventListener("click", function (event) {
    if (event.target === transaksiModal) closeTransactionModal();
});

kondisiTable.addEventListener("change", function (event) {
    const field = event.target;

    if (!field.classList.contains("condition-select") && !field.classList.contains("condition-note")) {
        return;
    }

    const barang = barangData[Number(field.dataset.index)];
    if (!barang) return;

    if (field.classList.contains("condition-select")) {
        barang.kondisi = field.value;
    } else {
        barang.catatanKondisi = field.value.trim();
    }

    const updatedAt = new Date().toISOString();
    barang.kondisiDiperbaruiAt = updatedAt;
    barang.riwayatKondisi.push({
        kondisi: getKondisi(barang),
        catatan: barang.catatanKondisi,
        diperbaruiAt: updatedAt
    });

    saveData();
    renderKondisi();

    if (getKondisi(barang) !== "Baik" && !barang.catatanKondisi) {
        showToast("Kondisi tersimpan. Isi catatan masalah agar data lengkap.", "warning");
    } else {
        showToast("Kondisi dan waktu pembaruan berhasil dicatat.");
    }
});

/* EVENT TABEL */
barangTable.addEventListener("click", function (event) {
    const target = event.target;
    const index = Number(target.dataset.index);

    if (target.classList.contains("detail-btn")) openDetail(index);
    if (target.classList.contains("edit-btn")) openEditModal(index);
    if (target.classList.contains("delete-btn")) deleteBarang(index);
});

addBarangButton.addEventListener("click", openAddModal);
closeModal.addEventListener("click", closeBarangModal);
cancelModal.addEventListener("click", closeBarangModal);

closeDetail.addEventListener("click", function () {
    detailModal.classList.remove("show");
});

modal.addEventListener("click", function (event) {
    if (event.target === modal) closeBarangModal();
});

detailModal.addEventListener("click", function (event) {
    if (event.target === detailModal) detailModal.classList.remove("show");
});

function isMobile() {
    return window.matchMedia("(max-width: 768px)").matches;
}

function syncMenuExpanded() {
    menuButton.setAttribute(
        "aria-expanded",
        String(isMobile() ? false : !appShell.classList.contains("sidebar-collapsed"))
    );
}

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
        closeBarangModal();
        closeTransactionModal();
        sidebar.classList.remove("open");
        sidebarBackdrop.classList.remove("show");
        syncMenuExpanded();
        detailModal.classList.remove("show");
    }
});

/* SEARCH */
function getActivePageName() {
    const activePage = document.querySelector(".page-section.active");
    return activePage ? activePage.id.replace(/^page-/, "") : "";
}

if (searchBarang) {
    searchBarang.addEventListener("input", function () {
        if (globalSearch) globalSearch.value = searchBarang.value;
        renderBarang();
    });
}

if (globalSearch) {
    globalSearch.addEventListener("input", function () {
        const pageName = getActivePageName();
        if (pageName === "barang") {
            searchBarang.value = globalSearch.value;
            renderBarang();
        } else if (pageName === "barang-masuk" || pageName === "barang-keluar") {
            renderTransactions();
        }
    });

    globalSearch.addEventListener("keydown", function (event) {
        if (event.key === "Escape") {
            globalSearch.value = "";
            searchBarang.value = "";
            if (getActivePageName() === "barang") {
                renderBarang();
            } else {
                renderTransactions();
            }
        }

        if (event.key === "Enter") {
            event.preventDefault();

            if (getActivePageName() === "barang") {
                searchBarang.focus();
            }
        }
    });
}

if (filterStatus) {
    filterStatus.addEventListener("change", renderBarang);
}

/* NAVIGASI */
navItems.forEach(function (item) {
    item.addEventListener("click", function (event) {
        event.preventDefault();

        const pageName = item.getAttribute("data-page");
        globalSearch.value = "";
        searchBarang.value = "";
        if (pageName === "dashboard") {
            appShell.classList.add("dashboard-active");
        } else {
            appShell.classList.remove("dashboard-active");
        }
        if (pageName === "barang-masuk" || pageName === "barang-keluar") {
            appShell.classList.add("search-enabled");
        } else {
            appShell.classList.remove("search-enabled");
        }

        navItems.forEach((nav) => nav.classList.remove("active"));
        item.classList.add("active");

        pageSections.forEach((page) => page.classList.remove("active"));

        const targetPage = $("page-" + pageName);
        if (targetPage) targetPage.classList.add("active");
        if (pageName === "barang") {
            renderBarang();
        } else if (pageName === "barang-masuk" || pageName === "barang-keluar") {
            renderTransactions();
        }

        window.scrollTo({ top: 0, behavior: "smooth" });

        /* Mobile: tutup sidebar */
        sidebar.classList.remove("open");
        sidebarBackdrop.classList.remove("show");
        syncMenuExpanded();
    });
});

/* SIDEBAR */
menuButton.addEventListener("click", function () {
    if (isMobile()) {
        const open = sidebar.classList.toggle("open");
        sidebarBackdrop.classList.toggle("show", open);
        menuButton.setAttribute("aria-expanded", String(open));
        return;
    }

    const collapsed = appShell.classList.toggle("sidebar-collapsed");
    menuButton.setAttribute("aria-expanded", String(!collapsed));
});

sidebarBackdrop.addEventListener("click", function () {
    sidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("show");
    menuButton.setAttribute("aria-expanded", "false");
});

menuButton.setAttribute("aria-expanded", String(!isMobile()));

/* DARK MODE */
const themeButton = $("themeButton");

themeButton.addEventListener("click", function () {
    const html = document.documentElement;
    const dark = html.getAttribute("data-theme") === "dark";

    if (dark) {
        html.removeAttribute("data-theme");
        themeButton.textContent = "☾";
        localStorage.setItem("theme", "light");
    } else {
        html.setAttribute("data-theme", "dark");
        themeButton.textContent = "☀";
        localStorage.setItem("theme", "dark");
    }
});

if (localStorage.getItem("theme") === "dark") {
    document.documentElement.setAttribute("data-theme", "dark");
    themeButton.textContent = "☀";
}

/* TOAST */
function showToast(message, type = "success") {
    const oldToast = document.querySelector(".toast");
    if (oldToast) oldToast.remove();

    const toast = document.createElement("div");
    toast.className = "toast " + type;
    toast.textContent = message;
    document.body.appendChild(toast);

    setTimeout(function () {
        toast.remove();
    }, 3000);
}

/* BACKUP & RESTORE */
function isValidBackup(data) {
    if (!data || data.version !== 1 || !Array.isArray(data.barang) || !Array.isArray(data.transaksi)) {
        return false;
    }

    const codes = new Set();

    const validBarang = data.barang.every(function (barang) {
        if (
            !barang ||
            typeof barang.nama !== "string" ||
            typeof barang.kode !== "string" ||
            typeof barang.kategori !== "string" ||
            !Number.isInteger(barang.stok) ||
            barang.stok < 0 ||
            (barang.merek !== undefined && typeof barang.merek !== "string") ||
            (barang.satuan !== undefined && typeof barang.satuan !== "string") ||
            (barang.harga !== undefined && (!Number.isInteger(barang.harga) || barang.harga < 0)) ||
            (barang.kondisi && !KONDISI_VALID.includes(barang.kondisi)) ||
            (barang.catatanKondisi !== undefined && typeof barang.catatanKondisi !== "string") ||
            (barang.riwayatKondisi !== undefined && !Array.isArray(barang.riwayatKondisi)) ||
            codes.has(barang.kode.toLowerCase())
        ) {
            return false;
        }

        codes.add(barang.kode.toLowerCase());
        return true;
    });

    const validTransactions = data.transaksi.every(function (transaction) {
        return (
            transaction &&
            ["masuk", "keluar"].includes(transaction.tipe) &&
            !Number.isNaN(Date.parse(transaction.tanggal)) &&
            typeof transaction.kode === "string" &&
            typeof transaction.nama === "string" &&
            (transaction.satuan === undefined || typeof transaction.satuan === "string") &&
            Number.isInteger(transaction.jumlah) &&
            transaction.jumlah > 0 &&
            typeof transaction.catatan === "string"
        );
    });

    return validBarang && validTransactions;
}

$("backupButton").addEventListener("click", function () {
    const backup = {
        version: 1,
        exportedAt: new Date().toISOString(),
        barang: barangData,
        transaksi: transactionData
    };

    const file = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");

    link.href = url;
    link.download = `backup-bengkelku-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    showToast("File backup berhasil diunduh.");
});

const restoreFile = $("restoreFile");

$("restoreButton").addEventListener("click", function () {
    restoreFile.click();
});

restoreFile.addEventListener("change", async function () {
    const file = restoreFile.files[0];
    if (!file) return;

    try {
        const backup = JSON.parse(await file.text());

        if (!isValidBackup(backup)) {
            throw new Error("Format backup tidak valid.");
        }
        if (!confirm("Pulihkan backup? Data barang dan riwayat transaksi saat ini akan diganti.")) {
            return;
        }

        barangData = backup.barang.map(normalizeBarang);
        transactionData = backup.transaksi;

        saveData();
        saveTransactions();
        renderBarang();
        renderTransactions();
        renderKondisi();
        updateDashboard();

        showToast("Data berhasil dipulihkan dari backup.");
    } catch (error) {
        showToast(error.message || "Backup gagal dipulihkan.", "error");
    } finally {
        restoreFile.value = "";
    }
});

/* DASHBOARD */
function updateDashboard() {
    const total = barangData.length;
    const menipis = barangData.filter((barang) => getStatus(barang.stok) === "Menipis").length;
    const barangMasuk = transactionData.filter((t) => t.tipe === "masuk").length;
    const barangKeluar = transactionData.filter((t) => t.tipe === "keluar").length;

    const metricValues = document.querySelectorAll("#page-dashboard .metric-value");

    if (metricValues.length >= 4) {
        metricValues[0].textContent = total;
        metricValues[1].textContent = barangMasuk;
        metricValues[2].textContent = barangKeluar;
        metricValues[3].textContent = menipis;
    }

    renderDashboardLowStock();
    renderDashboardCategories();
    renderDashboardActivity();
}

const dashboardDate = $("dashboardDate");
if (dashboardDate) {
    dashboardDate.textContent = new Intl.DateTimeFormat("id-ID", {
        weekday: "long",
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(new Date());
}

function renderDashboardLowStock() {
    const list = $("dashboardLowStockList");
    if (!list) return;

    const barangMenipis = barangData
        .filter((barang) => getStatus(barang.stok) === "Menipis")
        .sort((a, b) => Number(a.stok) - Number(b.stok));

    if (barangMenipis.length === 0) {
        list.innerHTML = '<p class="empty-state">Tidak ada barang dengan stok menipis.</p>';
        return;
    }

    list.innerHTML = barangMenipis.map(function (barang) {
        const stok = Number(barang.stok);
        const badgeClass = stok <= 3 ? "danger" : "warning";

        return `
            <div class="stock-item">
                <div>
                    <strong>${escapeHTML(barang.nama)}</strong>
                    <small>Kode: ${escapeHTML(barang.kode)}</small>
                </div>
                <span class="badge ${badgeClass}">
                    Stok: ${stok} ${escapeHTML(barang.satuan)}
                </span>
            </div>
        `;
    }).join("");
}

function renderDashboardCategories() {
    const list = $("dashboardCategoryList");
    if (!list) return;

    if (barangData.length === 0) {
        list.innerHTML = '<p class="empty-state">Tambahkan barang untuk melihat ringkasan kategori.</p>';
        return;
    }

    const counts = new Map();
    barangData.forEach(function (barang) {
        counts.set(barang.kategori, (counts.get(barang.kategori) || 0) + 1);
    });

    const colors = ["category-blue", "category-cyan", "category-violet", "category-amber", "category-green"];
    const categories = Array.from(counts.entries())
        .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0], "id"));

    list.innerHTML = categories.map(function (entry, index) {
        const category = entry[0];
        const count = entry[1];
        const percentage = Math.round((count / barangData.length) * 100);
        return `
            <div class="category-item">
                <div class="category-item-heading">
                    <span><i class="category-dot ${colors[index % colors.length]}"></i>${escapeHTML(category)}</span>
                    <strong>${count} <small>barang</small></strong>
                </div>
                <div class="category-track">
                    <span class="${colors[index % colors.length]}" style="width:${percentage}%"></span>
                </div>
            </div>
        `;
    }).join("");
}

function renderDashboardActivity() {
    const list = $("dashboardActivityList");
    if (!list) return;

    const recent = transactionData.slice()
        .sort(function (a, b) {
            const aTime = Date.parse(a.tanggal);
            const bTime = Date.parse(b.tanggal);
            return (Number.isFinite(bTime) ? bTime : 0) - (Number.isFinite(aTime) ? aTime : 0);
        })
        .slice(0, 5);

    if (recent.length === 0) {
        list.innerHTML = '<p class="empty-state">Belum ada transaksi. Aktivitas barang masuk dan keluar akan muncul di sini.</p>';
        return;
    }

    list.innerHTML = recent.map(function (transaction) {
        const incoming = transaction.tipe === "masuk";
        const quantity = Number(transaction.jumlah);
        const quantityText = Number.isFinite(quantity) ? quantity : 0;
        const unit = typeof transaction.satuan === "string" ? transaction.satuan : "";
        return `
            <div class="activity-item">
                <span class="activity-symbol ${incoming ? "activity-in" : "activity-out"}">${incoming ? "↓" : "↑"}</span>
                <div class="activity-copy">
                    <strong>${escapeHTML(transaction.nama || "Barang")}</strong>
                    <small>${incoming ? "Barang masuk" : "Barang keluar"} · ${escapeHTML(transaction.kode || "-")} · ${escapeHTML(transaction.catatan || "Tanpa keterangan")}</small>
                </div>
                <div class="activity-meta">
                    <strong class="${incoming ? "activity-positive" : "activity-negative"}">${incoming ? "+" : "−"}${quantityText} ${escapeHTML(unit)}</strong>
                    <small>${escapeHTML(formatDateTime(transaction.tanggal))}</small>
                </div>
            </div>
        `;
    }).join("");
}

/* INITIAL LOAD */
renderBarang();
renderTransactions();
renderKondisi();
updateDashboard();
