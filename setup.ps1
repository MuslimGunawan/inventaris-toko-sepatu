Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  MEMULAI SETUP OTOMATIS - INVENTARIS TOKO SEPATU" -ForegroundColor Cyan
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""

# 1. Instalasi Dependensi NPM
Write-Host "[1/4] Menginstal dependensi proyek (npm install)..." -ForegroundColor Yellow
Start-Process npm -ArgumentList "install" -NoNewWindow -Wait
if ($LASTEXITCODE -ne 0) {
    Write-Host "[ERROR] Gagal menginstal dependensi NPM. Pastikan Node.js sudah terinstal." -ForegroundColor Red
    Read-Host "Tekan Enter untuk keluar..."
    Exit $LASTEXITCODE
}
Write-Host "Selesai instalasi dependensi.`n" -ForegroundColor Green

# 2. Membuat file konfigurasi .env
Write-Host "[2/4] Mengatur file konfigurasi .env..." -ForegroundColor Yellow
if (-not (Test-Path .env)) {
    "DATABASE_URL=mysql://root@127.0.0.1:3306/db_inventaris_sepatu" | Out-File -FilePath .env -Encoding utf8
    Write-Host "File .env berhasil dibuat dengan pengaturan default." -ForegroundColor Green
} else {
    Write-Host "File .env sudah ada, melewati pembuatan baru." -ForegroundColor Gray
}
Write-Host ""

# 3. Setup Database MySQL
Write-Host "[3/4] Mengimpor skema database dan seed data ke MySQL..." -ForegroundColor Yellow
Write-Host "Mencoba menghubungkan ke MySQL dengan user 'root' tanpa password..."

# Test connection and drop database if exists
$mysqlTest = Start-Process mysql -ArgumentList "-u root -e `"DROP DATABASE IF EXISTS db_inventaris_sepatu;`"" -NoNewWindow -PassThru -Wait
if ($mysqlTest.ExitCode -ne 0) {
    Write-Host "[PERINGATAN] Gagal terhubung ke MySQL tanpa password. Pastikan Laragon/XAMPP aktif." -ForegroundColor Yellow
    $pwd = Read-Host "Apakah MySQL Anda menggunakan password? (Kosongkan jika tidak)"
}

if ([string]::IsNullOrEmpty($pwd)) {
    # Run with empty password
    mysql -u root -e "CREATE DATABASE IF NOT EXISTS db_inventaris_sepatu;"
    Get-Content inventaris_sepatu.sql | mysql -u root db_inventaris_sepatu
} else {
    # Run with user password
    mysql -u root -p"$pwd" -e "DROP DATABASE IF EXISTS db_inventaris_sepatu;"
    mysql -u root -p"$pwd" -e "CREATE DATABASE IF NOT EXISTS db_inventaris_sepatu;"
    Get-Content inventaris_sepatu.sql | mysql -u root -p"$pwd" db_inventaris_sepatu
}

if ($LASTEXITCODE -ne 0) {
    Write-Host "[PERINGATAN] Impor otomatis SQL gagal." -ForegroundColor Red
    Write-Host "Harap buat database 'db_inventaris_sepatu' dan impor 'inventaris_sepatu.sql' secara manual." -ForegroundColor Yellow
} else {
    Write-Host "Impor database berhasil dan data awal berhasil di-seed!" -ForegroundColor Green
}
Write-Host ""

# 4. Selesai
Write-Host "[4/4] Setup Selesai!" -ForegroundColor Green
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host "  Aplikasi siap dijalankan!" -ForegroundColor Green
Write-Host ""
Write-Host "  Jalankan perintah berikut untuk memulai server:" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor Yellow
Write-Host ""
Write-Host "  Buka browser di: http://localhost:3000" -ForegroundColor White
Write-Host "===================================================" -ForegroundColor Cyan
Write-Host ""
Read-Host "Tekan Enter untuk menutup installer..."
