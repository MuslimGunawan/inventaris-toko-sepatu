CREATE DATABASE IF NOT EXISTS db_inventaris_sepatu;
USE db_inventaris_sepatu;

-- 1. Membuat Tabel PENGGUNA (Tabel Master)
CREATE TABLE PENGGUNA (
    id_pengguna INT(11) NOT NULL AUTO_INCREMENT,
    nama_lengkap VARCHAR(100) DEFAULT NULL,
    username VARCHAR(50) DEFAULT NULL,
    password VARCHAR(255) DEFAULT NULL,
    peran ENUM('admin', 'petugas_gudang', 'kasir') DEFAULT NULL,
    telepon VARCHAR(20) DEFAULT NULL,
    dibuat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_pengguna),
    UNIQUE KEY uq_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 1a. Tabel referensi tambahan yang dipakai tampilan admin panel
CREATE TABLE TOKO (
    id_toko INT(11) NOT NULL AUTO_INCREMENT,
    nama_toko VARCHAR(100) DEFAULT NULL,
    alamat TEXT DEFAULT NULL,
    telepon VARCHAR(20) DEFAULT NULL,
    email VARCHAR(100) DEFAULT NULL,
    PRIMARY KEY (id_toko)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE KATEGORI (
    id_kategori INT(11) NOT NULL AUTO_INCREMENT,
    nama_kategori VARCHAR(50) DEFAULT NULL,
    deskripsi TEXT DEFAULT NULL,
    PRIMARY KEY (id_kategori),
    UNIQUE KEY uq_nama_kategori (nama_kategori)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE SUPPLIER (
    id_supplier INT(11) NOT NULL AUTO_INCREMENT,
    nama_supplier VARCHAR(100) DEFAULT NULL,
    kontak VARCHAR(100) DEFAULT NULL,
    telepon VARCHAR(20) DEFAULT NULL,
    alamat TEXT DEFAULT NULL,
    PRIMARY KEY (id_supplier),
    UNIQUE KEY uq_nama_supplier (nama_supplier)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 2. Membuat Tabel BARANG (Tabel Master)
CREATE TABLE BARANG (
    id_barang INT(11) NOT NULL AUTO_INCREMENT,
    kode_barang VARCHAR(20) DEFAULT NULL,
    nama_sepatu VARCHAR(100) DEFAULT NULL,
    merek VARCHAR(50) DEFAULT NULL,
    ukuran VARCHAR(10) DEFAULT NULL,
    warna VARCHAR(30) DEFAULT NULL,
    id_kategori INT(11) DEFAULT NULL,
    id_supplier INT(11) DEFAULT NULL,
    harga DECIMAL(12,2) DEFAULT 0.00,
    harga_jual DECIMAL(12,2) DEFAULT 0.00,
    stok_saat_ini INT(11) DEFAULT 0,
    stok_minimum INT(11) DEFAULT 0,
    PRIMARY KEY (id_barang),
    UNIQUE KEY uq_kode_barang (kode_barang),
    CONSTRAINT fk_barang_kategori FOREIGN KEY (id_kategori)
        REFERENCES KATEGORI (id_kategori) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_barang_supplier FOREIGN KEY (id_supplier)
        REFERENCES SUPPLIER (id_supplier) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 3. Membuat Tabel BARANG_MASUK (Tabel Transaksi)
CREATE TABLE BARANG_MASUK (
    id_masuk INT(11) NOT NULL AUTO_INCREMENT,
    id_barang INT(11) DEFAULT NULL,
    id_pengguna INT(11) DEFAULT NULL,
    id_supplier INT(11) DEFAULT NULL,
    jumlah INT(11) DEFAULT NULL,
    harga_satuan DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) DEFAULT 0.00,
    status ENUM('pending', 'diterima', 'ditolak') DEFAULT 'pending',
    keterangan TEXT DEFAULT NULL,
    tanggal_masuk DATE DEFAULT NULL,
    dicatat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_masuk),
    CONSTRAINT fk_masuk_barang FOREIGN KEY (id_barang)
        REFERENCES BARANG (id_barang) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_masuk_pengguna FOREIGN KEY (id_pengguna)
        REFERENCES PENGGUNA (id_pengguna) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_masuk_supplier FOREIGN KEY (id_supplier)
        REFERENCES SUPPLIER (id_supplier) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 4. Membuat Tabel BARANG_KELUAR (Tabel Transaksi)
CREATE TABLE BARANG_KELUAR (
    id_keluar INT(11) NOT NULL AUTO_INCREMENT,
    id_barang INT(11) DEFAULT NULL,
    id_pengguna INT(11) DEFAULT NULL,
    tujuan VARCHAR(100) DEFAULT NULL,
    jumlah INT(11) DEFAULT NULL,
    harga_jual DECIMAL(12,2) DEFAULT 0.00,
    total DECIMAL(12,2) DEFAULT 0.00,
    status ENUM('diproses', 'selesai', 'dibatalkan') DEFAULT 'diproses',
    keterangan TEXT DEFAULT NULL,
    tanggal_keluar DATE DEFAULT NULL,
    dicatat_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_keluar),
    CONSTRAINT fk_keluar_barang FOREIGN KEY (id_barang)
        REFERENCES BARANG (id_barang) ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_keluar_pengguna FOREIGN KEY (id_pengguna)
        REFERENCES PENGGUNA (id_pengguna) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 5. Membuat Tabel LAPORAN (Tabel Transaksi)
CREATE TABLE LAPORAN (
    id_laporan INT(11) NOT NULL AUTO_INCREMENT,
    id_pengguna INT(11) DEFAULT NULL,
    jenis_laporan ENUM('stok', 'masuk', 'keluar') DEFAULT NULL,
    periode_mulai DATE DEFAULT NULL,
    periode_selesai DATE DEFAULT NULL,
    total_nominal DECIMAL(12,2) DEFAULT 0.00,
    digenerate_pada DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id_laporan),
    CONSTRAINT fk_laporan_pengguna FOREIGN KEY (id_pengguna)
        REFERENCES PENGGUNA (id_pengguna) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- 6. Seed data agar tampilan langsung cocok dengan desain
INSERT INTO PENGGUNA (nama_lengkap, username, password, peran, telepon) VALUES
('Maita Saskia', 'maita@sepatu.id', 'maita123', 'admin', '08123456789'),
('Reza Mahendra', 'reza@sepatu.id', 'reza123', 'petugas_gudang', '08123456780'),
('Siti Rahayu', 'siti@sepatu.id', 'siti123', 'kasir', '08123456781');

INSERT INTO TOKO (nama_toko, alamat, telepon, email) VALUES
('Sepatu Admin Panel', 'Jl. Contoh No. 123, Kota Bandung', '08123456789', 'maita@sepatu.id');

INSERT INTO KATEGORI (nama_kategori, deskripsi) VALUES
('Sneakers', 'Sepatu kasual dan olahraga'),
('Formal', 'Sepatu kerja dan acara resmi'),
('Olahraga', 'Sepatu performa dan training'),
('Sandal', 'Sandal santai harian');

INSERT INTO SUPPLIER (nama_supplier, kontak, telepon, alamat) VALUES
('PT Adidas Distribusi', 'Andi', '0215551001', 'Jakarta'),
('PT Bata Nusantara', 'Budi', '0215551002', 'Bandung'),
('PT Nike Indonesia', 'Citra', '0215551003', 'Jakarta'),
('CV Sport Mas', 'Dedi', '0215551004', 'Surabaya'),
('UD Sandal Jaya', 'Eka', '0215551005', 'Denpasar'),
('PT Ardiles Indonesia', 'Fahmi', '0215551006', 'Surabaya'),
('PT Lotus Kencana', 'Gita', '0215551007', 'Semarang'),
('CV Puma Distribusi', 'Hadi', '0215551008', 'Jakarta'),
('PT Jawa Footwear', 'Indra', '0215551009', 'Yogyakarta');

-- 7. Seed data BARANG
INSERT INTO BARANG (kode_barang, nama_sepatu, merek, ukuran, warna, id_kategori, id_supplier, harga, harga_jual, stok_saat_ini, stok_minimum) VALUES
('SKU-ADI-001', 'Adidas Ultraboost 22', 'Adidas', '42', 'Hitam', 1, 1, 1890000.00, 2750000.00, 15, 10),
('SKU-ARD-001', 'Ardiles Mars Running', 'Ardiles', '41', 'Biru', 1, 6, 285000.00, 420000.00, 66, 10),
('SKU-BAT-001', 'Bata Comfit Oxford', 'Bata', '43', 'Cokelat', 2, 2, 445000.00, 680000.00, 41, 10),
('SKU-BAT-002', 'Bata Power Athletic', 'Bata', '40', 'Putih', 2, 2, 380000.00, 570000.00, 42, 10),
('SKU-EAG-001', 'Eagle Spirit Pro', 'Eagle', '39', 'Merah', 3, 4, 320000.00, 490000.00, 8, 10),
('SKU-HAV-001', 'Havaianas Brasil', 'Havaianas', '40', 'Hijau', 4, 5, 195000.00, 310000.00, 62, 10),
('SKU-NIK-001', 'Nike Air Max 90', 'Nike', '42', 'Putih-Abu', 1, 3, 1450000.00, 2100000.00, 20, 10),
('SKU-LOT-001', 'Loafers Classic', 'Lotus', '41', 'Hitam', 2, 7, 520000.00, 760000.00, 26, 10),
('SKU-JAV-001', 'Runner Swift', 'Jawa Footwear', '42', 'Abu-abu', 1, 9, 875000.00, 1200000.00, 14, 10),
('SKU-PUM-001', 'Puma Softride Enzo', 'Puma', '41', 'Hitam', 1, 8, 620000.00, 920000.00, 18, 10);

-- 8. Seed data BARANG_MASUK
INSERT INTO BARANG_MASUK (id_masuk, id_barang, id_pengguna, id_supplier, jumlah, harga_satuan, total, status, keterangan, tanggal_masuk) VALUES
(80, 1, NULL, 1, 12, 1890000.00, 22680000.00, 'pending', 'Stok restock Adidas', '2025-07-05'),
(83, 4, 3, 2, 42, 380000.00, 15960000.00, 'diterima', 'Restock formal Bata', '2025-07-05'),
(71, 7, 2, 3, 18, 1450000.00, 26100000.00, 'diterima', 'Nike Air Max restock', '2025-07-04'),
(74, 5, NULL, 4, 30, 320000.00, 9600000.00, 'ditolak', 'Ukuran tidak sesuai pesanan', '2025-07-04'),
(62, 3, NULL, 2, 36, 445000.00, 16020000.00, 'pending', 'Menunggu pengiriman Bata', '2025-07-03'),
(63, 6, 2, 5, 60, 195000.00, 11700000.00, 'diterima', 'Sandal santai masuk', '2025-07-03'),
(41, 2, 1, 6, 48, 285000.00, 13680000.00, 'diterima', 'Ardiles masuk gudang', '2025-07-01'),
(55, 10, 1, 8, 24, 620000.00, 14880000.00, 'diterima', 'Puma Softride masuk', '2025-07-02');

-- 9. Seed data BARANG_KELUAR
INSERT INTO BARANG_KELUAR (id_keluar, id_barang, id_pengguna, tujuan, jumlah, harga_jual, total, status, keterangan, tanggal_keluar) VALUES
(47, 1, 3, 'Online — Shopee', 2, 2750000.00, 5500000.00, 'diproses', 'Pesanan online', '2025-07-06'),
(40, 10, 2, 'Toko Cabang Utara', 6, 920000.00, 5520000.00, 'selesai', 'Kirim ke Cabang Utara', '2025-07-05'),
(33, 7, 2, 'Online — Tokopedia', 1, 2100000.00, 2100000.00, 'diproses', 'Tokopedia order', '2025-07-04'),
(34, 5, 2, 'Pelanggan Umum', 4, 490000.00, 1960000.00, 'dibatalkan', 'Retur pelanggan', '2025-07-04'),
(25, 6, 3, 'Pelanggan Umum', 3, 310000.00, 930000.00, 'selesai', 'Pembelian langsung', '2025-07-03'),
(18, 3, 2, 'Toko Cabang Selatan', 10, 680000.00, 6800000.00, 'selesai', 'Kirim ke Cabang Selatan', '2025-07-02'),
(10, 2, 1, 'Pelanggan Umum', 2, 420000.00, 840000.00, 'selesai', 'Pembelian offline', '2025-07-02');