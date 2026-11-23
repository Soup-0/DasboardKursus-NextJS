# Setup database PostgreSQL untuk Course Center Management System
#
# Skrip ini:
#   1. Meminta password superuser postgres (input tersembunyi).
#   2. Membuat role aplikasi BARU (default: course_center_app).
#   3. Membuat database BARU (default: course_center) milik role tersebut.
#   4. Membuat password acak yang kuat dan menuliskannya ke .env.
#   5. Menguji koneksi sebagai user aplikasi.
#
# Skrip TIDAK menghapus atau mengubah database/role lain.
# Skrip TIDAK menjalankan migration atau seed.
#
# Pemakaian:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-db.ps1
#
# Jika role sudah ada dan Anda ingin merotasi password aplikasi:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\setup-db.ps1 -RotateAppPassword

[CmdletBinding()]
param(
    [string]$DbName = "course_center",
    [string]$AppUser = "course_center_app",
    [string]$PgHost = "localhost",
    [int]$Port = 5432,
    [string]$SuperUser = "postgres",
    [switch]$RotateAppPassword
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$projectRoot = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $projectRoot ".env"

function Write-Step {
    param([string]$Message)
    Write-Host ""
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Write-Ok {
    param([string]$Message)
    Write-Host "    OK  $Message" -ForegroundColor Green
}

function Fail {
    param([string]$Message)
    Write-Host ""
    Write-Host "GAGAL: $Message" -ForegroundColor Red
    exit 1
}

# Validasi nama agar aman dipakai sebagai identifier SQL.
foreach ($name in @($DbName, $AppUser)) {
    if ($name -notmatch '^[a-z_][a-z0-9_]{0,62}$') {
        Fail "Nama '$name' tidak valid. Gunakan huruf kecil, angka, dan garis bawah."
    }
}

if (-not (Test-Path $envPath)) {
    Fail "Berkas .env tidak ditemukan di $envPath"
}

Write-Host ""
Write-Host "Setup database Course Center" -ForegroundColor White
Write-Host "Database : $DbName"
Write-Host "User app : $AppUser"
Write-Host "Host     : ${PgHost}:$Port"
Write-Host ""
Write-Host "Database dan role lain tidak akan diubah." -ForegroundColor Yellow

Write-Step "Mencari psql (PostgreSQL 17)"
$psql = (Get-Command psql -ErrorAction SilentlyContinue).Source
if (-not $psql) {
    $candidate = "C:\Program Files\PostgreSQL\17\bin\psql.exe"
    if (Test-Path $candidate) { $psql = $candidate }
}
if (-not $psql) {
    Fail "psql tidak ditemukan. Pastikan PostgreSQL 17 terpasang."
}
Write-Ok $psql

Write-Step "Memeriksa layanan PostgreSQL"
$service = Get-Service -Name "postgresql*" -ErrorAction SilentlyContinue |
    Where-Object { $_.Status -eq "Running" } |
    Select-Object -First 1
if (-not $service) {
    Fail "Layanan PostgreSQL tidak berjalan. Jalankan lewat Services, lalu ulangi."
}
Write-Ok "Layanan $($service.Name) berjalan"

Write-Step "Password superuser PostgreSQL"
Write-Host "Masukkan password user '$SuperUser'. Input tidak akan ditampilkan." -ForegroundColor Yellow
$secureSuper = Read-Host "Password $SuperUser" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secureSuper)
try {
    $superPassword = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($superPassword)) {
    Fail "Password superuser kosong."
}

$originalPgPassword = $env:PGPASSWORD

function Invoke-Psql {
    param(
        [Parameter(Mandatory = $true)][string]$Sql,
        [string]$Database = "postgres",
        [string]$User = $SuperUser,
        [switch]$TuplesOnly
    )

    $psqlArgs = @(
        "-X", "-q", "-w",
        "-v", "ON_ERROR_STOP=1",
        "-U", $User,
        "-h", $PgHost,
        "-p", "$Port",
        "-d", $Database
    )
    if ($TuplesOnly) { $psqlArgs += @("-t", "-A") }

    $output = $Sql | & $psql @psqlArgs 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw ($output | Out-String).Trim()
    }
    return ($output | Out-String).Trim()
}

try {
    Write-Step "Menguji login superuser"
    $env:PGPASSWORD = $superPassword
    try {
        $who = Invoke-Psql -Sql "SELECT current_user;" -TuplesOnly
    } catch {
        Fail "Login sebagai '$SuperUser' gagal. Periksa password superuser. Detail: $($_.Exception.Message)"
    }
    Write-Ok "Login sebagai $who berhasil"

    Write-Step "Memeriksa role aplikasi '$AppUser'"
    $roleExists = Invoke-Psql -TuplesOnly -Sql "SELECT 1 FROM pg_roles WHERE rolname = '$AppUser';"
    $roleExists = ($roleExists -eq "1")

    if ($roleExists -and -not $RotateAppPassword) {
        Fail "Role '$AppUser' sudah ada. Tidak ada yang diubah. Gunakan -RotateAppPassword jika memang ingin merotasi password aplikasi."
    }

    if ($roleExists) {
        $roleFlags = Invoke-Psql -TuplesOnly -Sql "SELECT rolsuper::text || '|' || rolcreatedb::text || '|' || rolcreaterole::text FROM pg_roles WHERE rolname = '$AppUser';"
        if ($roleFlags -match 'true') {
            Fail "Role '$AppUser' memiliki hak istimewa (superuser/createdb/createrole). Tidak diubah. Periksa manual sebelum melanjutkan."
        }

        $ownedDbs = Invoke-Psql -TuplesOnly -Sql "SELECT datname FROM pg_database WHERE datdba = (SELECT oid FROM pg_roles WHERE rolname = '$AppUser') AND datname <> '$DbName';"
        if (-not [string]::IsNullOrWhiteSpace($ownedDbs)) {
            Fail "Role '$AppUser' memiliki database lain: $ownedDbs. Tidak diubah. Periksa manual."
        }
    }

    # Password acak 32 byte, dienkode base64url agar aman di DATABASE_URL.
    $rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
    try {
        $bytes = New-Object byte[] 32
        $rng.GetBytes($bytes)
    } finally {
        $rng.Dispose()
    }
    $appPassword = [Convert]::ToBase64String($bytes)
    $appPassword = $appPassword.Replace("+", "-").Replace("/", "_").TrimEnd("=")

    $escapedPassword = $appPassword.Replace("'", "''")

    if ($roleExists) {
        Invoke-Psql -Sql "ALTER ROLE `"$AppUser`" WITH LOGIN PASSWORD '$escapedPassword';" | Out-Null
        Write-Ok "Password role '$AppUser' dirotasi"
    } else {
        Invoke-Psql -Sql "CREATE ROLE `"$AppUser`" WITH LOGIN PASSWORD '$escapedPassword';" | Out-Null
        Write-Ok "Role '$AppUser' dibuat"
    }

    Write-Step "Memeriksa database '$DbName'"
    $dbExists = Invoke-Psql -TuplesOnly -Sql "SELECT 1 FROM pg_database WHERE datname = '$DbName';"
    $dbExists = ($dbExists -eq "1")

    if ($dbExists) {
        $owner = Invoke-Psql -TuplesOnly -Sql "SELECT pg_get_userbyid(datdba) FROM pg_database WHERE datname = '$DbName';"
        if ($owner -ne $AppUser) {
            Fail "Database '$DbName' sudah ada dan dimiliki oleh '$owner'. Tidak ada yang diubah. Buat nama database lain atau hubungi admin."
        }
        Write-Ok "Database '$DbName' sudah ada dan dimiliki '$AppUser'"
    } else {
        Invoke-Psql -Sql "CREATE DATABASE `"$DbName`" WITH OWNER = `"$AppUser`" ENCODING = 'UTF8' TEMPLATE = template0;" | Out-Null
        Write-Ok "Database '$DbName' dibuat"
    }

    Write-Step "Menguji koneksi sebagai user aplikasi"
    $env:PGPASSWORD = $appPassword
    try {
        $appWho = Invoke-Psql -User $AppUser -Database $DbName -TuplesOnly -Sql "SELECT current_database() || ' / ' || current_user;"
    } catch {
        Fail "Koneksi sebagai '$AppUser' gagal. Detail: $($_.Exception.Message)"
    }
    Write-Ok "Terhubung ke $appWho"

    Write-Step "Menulis DATABASE_URL ke .env"
    $connectionString = "postgresql://${AppUser}:${appPassword}@${PgHost}:${Port}/${DbName}?schema=public"
    $content = [System.IO.File]::ReadAllText($envPath)
    $line = "DATABASE_URL=$connectionString"

    if ($content -match '(?m)^DATABASE_URL=') {
        $content = [regex]::Replace($content, '(?m)^DATABASE_URL=.*$', [System.Text.RegularExpressions.MatchEvaluator]{
            param($m) $line
        })
    } else {
        if (-not $content.EndsWith("`n")) { $content += "`n" }
        $content += $line + "`n"
    }

    # SESSION_SECRET dibuat bila belum ada.
    if ($content -notmatch '(?m)^SESSION_SECRET=\S+') {
        $secretBytes = New-Object byte[] 32
        $secretRng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
        try {
            $secretRng.GetBytes($secretBytes)
        } finally {
            $secretRng.Dispose()
        }
        $secret = -join ($secretBytes | ForEach-Object { $_.ToString("x2") })
        if ($content -match '(?m)^SESSION_SECRET=') {
            $content = [regex]::Replace($content, '(?m)^SESSION_SECRET=.*$', "SESSION_SECRET=$secret")
        } else {
            $content += "SESSION_SECRET=$secret`n"
        }
        Write-Ok "SESSION_SECRET dibuat"
    }

    $utf8NoBom = New-Object System.Text.UTF8Encoding($false)
    [System.IO.File]::WriteAllText($envPath, $content, $utf8NoBom)
    Write-Ok "DATABASE_URL tersimpan di .env (nilai tidak ditampilkan)"

    Write-Host ""
    Write-Host "Setup database selesai." -ForegroundColor Green
    Write-Host "Password aplikasi hanya tersimpan di .env dan tidak ditampilkan di sini." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Langkah berikutnya (jalankan dari folder my-app):" -ForegroundColor White
    Write-Host "  npm run db:test      # uji koneksi Prisma (hanya SELECT 1)"
    Write-Host ""
    Write-Host "Migration/schema dan seed BELUM dijalankan. Tunggu persetujuan pemilik proyek." -ForegroundColor Yellow
} finally {
    # Selalu bersihkan password dari environment proses.
    if ($null -eq $originalPgPassword) {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    } else {
        $env:PGPASSWORD = $originalPgPassword
    }
    Remove-Variable superPassword -ErrorAction SilentlyContinue
    Remove-Variable appPassword -ErrorAction SilentlyContinue
    Remove-Variable escapedPassword -ErrorAction SilentlyContinue
}
