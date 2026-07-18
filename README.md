# Shoex - Shoe Store Inventory Management System

**Shoex** adalah aplikasi berbasis web premium untuk manajemen inventaris toko sepatu. Aplikasi ini dirancang dengan antarmuka modern bernuansa gelap (*dark mode*) yang responsif, dilengkapi dengan sistem autentikasi pengguna, manajemen stok kritis, pencatatan transaksi barang masuk & keluar, pelaporan laba rugi otomatis, serta konfigurasi data referensi melalui integrasi basis data MySQL.

---

## 🚀 Fitur Utama

- **Dashboard Ringkasan Real-Time**: Menampilkan nilai barang masuk, nilai barang keluar, estimasi total nilai stok, transaksi tertunda, serta peringatan stok kritis secara instan.
- **Pencatatan Barang Masuk (Inbound)**: Form pencatatan stok baru yang masuk dari supplier dengan otomatisasi penambahan nilai stok fisik barang.
- **Pencatatan Barang Keluar (Outbound)**: Form pencatatan penjualan atau mutasi barang keluar dengan proteksi sisa kuantitas stok saat ini.
- **Sistem Filter Dinamis & Multi-Kriteria**: Penyaringan data transaksi dan stok berdasarkan pencarian teks, supplier, dan kategori produk.
- **Laporan Laba Rugi & HPP**: Akumulasi total transaksi masuk, keluar, Harga Pokok Penjualan (HPP), serta Laba Kotor yang disajikan secara akurat sesuai periode tanggal dengan fitur cetak dan ekspor format CSV.
- **Pusat Pengaturan Terintegrasi**:
  - **Profil**: Mengubah identitas pengguna dan pembaruan password.
  - **Info Toko**: Mengelola informasi umum outlet toko sepatu.
  - **Manajemen Pengguna**: Operasi CRUD akun pengguna sistem (Admin, Gudang, Kasir).
  - **Kategori & Supplier**: Kelola referensi data kategori produk sepatu dan jaringan supplier.

---

## 🛠️ Stack Teknologi

- **Frontend Framework**: Next.js 16 (App Router)
- **Library & UI**: React 19, TailwindCSS, PostCSS
- **Database**: MySQL (Koneksi melalui driver `mysql2`)
- **Bahasa Pemrograman**: TypeScript

---

## 📦 Panduan Instalasi & Pengaturan Lokal

### ⚡ Instalasi Otomatis (Rekomendasi - Windows)

Skrip `setup.bat` akan secara otomatis melakukan:
1. Menginstal dependensi NPM (`npm install`).
2. Membuat file `.env` berisi URL koneksi database lokal.
3. **Membuat database `db_inventaris_sepatu` di MySQL server Anda secara otomatis.**
4. **Membuat tabel dan memasukkan data seed awal (10 produk sepatu, riwayat transaksi masuk/keluar, akun demo) secara otomatis.**

Cukup salin dan jalankan perintah di bawah ini pada Command Prompt (CMD) Anda:

```cmd
git clone https://github.com/username/inventaris_toko_sepatu.git
cd inventaris_toko_sepatu
setup.bat
```

Atau Anda juga bisa langsung **mengklik dua kali file `setup.bat`** di dalam folder hasil kloning untuk menjalankannya.

---

### 🛠️ Instalasi Manual (Langkah-demi-Langkah)

#### 1. Prasyarat
Pastikan tools berikut sudah terpasang:
- Node.js (v18 ke atas disarankan)
- MySQL Server (Laragon / XAMPP / MySQL installer lokal)

#### 2. Kloning & Install Dependensi
Salin dan jalankan perintah ini berurutan:
```bash
git clone https://github.com/username/inventaris_toko_sepatu.git
cd inventaris_toko_sepatu
npm install
```

#### 3. Setup Database Manual
1. Buat database baru bernama `db_inventaris_sepatu`.
2. Impor file skema dan data awal menggunakan perintah berikut:
   ```cmd
   mysql -u root db_inventaris_sepatu < inventaris_sepatu.sql
   ```
3. Buat file `.env` di root folder proyek dan isi dengan string koneksi database Anda:
   ```env
   DATABASE_URL=mysql://root@127.0.0.1:3306/db_inventaris_sepatu
   ```

#### 4. Jalankan Aplikasi
```bash
npm run dev
```
Aplikasi sekarang dapat diakses secara lokal di [http://localhost:3000](http://localhost:3000).

---

## 🔑 Akun Demo Pengujian

Anda dapat menggunakan salah satu dari kredensial bawaan berikut untuk langsung menguji fungsi sistem:

| Peran (Role) | Email / Username | Password |
| :--- | :--- | :--- |
| **Admin** | `maita@sepatu.id` | `maita123` |
| **Petugas Gudang** | `reza@sepatu.id` | `reza123` |
| **Kasir** | `siti@sepatu.id` | `siti123` |
