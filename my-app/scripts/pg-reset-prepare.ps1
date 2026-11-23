# TAHAP 1 - Siapkan reset password superuser postgres.
#
# Skrip ini:
#   1. Membuat backup pg_hba.conf dengan timestamp.
#   2. Menambahkan aturan trust SEMENTARA hanya untuk user postgres
#      dan hanya dari loopback (127.0.0.1 / ::1).
#   3. Reload konfigurasi PostgreSQL (meminta UAC).
#   4. Menguji bahwa koneksi lokal sebagai postgres tidak lagi minta password.
#
# Skrip TIDAK mengubah data, TIDAK menghapus database, TIDAK reset cluster.
# Setelah password direset, WAJIB jalankan pg-reset-restore.ps1.
#
# Pemakaian:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\pg-reset-prepare.ps1

[CmdletBinding()]
param(
    [string]$DataDir = "C:\Program Files\PostgreSQL\17\data",
    [string]$PgCtl = "C:\Program Files\PostgreSQL\17\bin\pg_ctl.exe",
    [string]$Psql = "C:\Program Files\PostgreSQL\17\bin\psql.exe",
    [string]$PgHost = "127.0.0.1",
    [int]$Port = 5432
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

$hba = Join-Path $DataDir "pg_hba.conf"
$stateDir = Join-Path $env:TEMP "opencode"
$stateFile = Join-Path $stateDir "pg-reset-state.json"
$marker = "# === TEMP PASSWORD RESET - BEGIN ==="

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

function Invoke-Reload {
    $argLine = "reload -D `"$DataDir`""
    $proc = Start-Process -FilePath $PgCtl -ArgumentList $argLine -Verb RunAs -Wait -PassThru
    if ($proc.ExitCode -ne 0) {
        throw "pg_ctl reload gagal (exit code $($proc.ExitCode))."
    }
}

function Restore-Hba {
    param([string]$BackupPath)
    Copy-Item -LiteralPath $BackupPath -Destination $hba -Force
    try {
        Invoke-Reload
        return $true
    } catch {
        Write-Host ""
        Write-Host "PERINGATAN: reload setelah restore gagal." -ForegroundColor Red
        Write-Host "Server mungkin MASIH memakai aturan trust sementara." -ForegroundColor Red
        Write-Host "Restart service postgresql-x64-17 sebagai Administrator, lalu periksa pg_hba.conf." -ForegroundColor Red
        Write-Host "Detail: $($_.Exception.Message)" -ForegroundColor Red
        return $false
    }
}

foreach ($path in @($hba, $PgCtl, $Psql)) {
    if (-not (Test-Path -LiteralPath $path)) {
        Fail "Berkas tidak ditemukan: $path"
    }
}

if (Test-Path -LiteralPath $stateFile) {
    Fail "State reset sebelumnya masih ada: $stateFile. Jalankan pg-reset-restore.ps1 terlebih dahulu."
}

$hbaText = [System.IO.File]::ReadAllText($hba)
if ($hbaText.Contains($marker)) {
    Fail "pg_hba.conf sudah berisi blok reset sementara. Periksa manual sebelum melanjutkan."
}

Write-Host ""
Write-Host "TAHAP 1 - Backup dan trust lokal sementara" -ForegroundColor White
Write-Host "Data dir : $DataDir"
Write-Host "pg_hba   : $hba"
Write-Host ""
Write-Host "Perubahan hanya untuk user 'postgres' dari loopback." -ForegroundColor Yellow

Write-Step "Membuat backup pg_hba.conf"
$stamp = Get-Date -Format "yyyyMMdd-HHmmss"
$backup = "$hba.backup-$stamp"
Copy-Item -LiteralPath $hba -Destination $backup -Force
$originalHash = (Get-FileHash -LiteralPath $hba -Algorithm SHA256).Hash
$backupHash = (Get-FileHash -LiteralPath $backup -Algorithm SHA256).Hash
if ($originalHash -ne $backupHash) {
    Fail "Backup tidak identik dengan berkas asli. Tidak ada perubahan."
}
Write-Ok "Backup: $backup"

Write-Step "Menambahkan aturan trust sementara"
$block = @(
    $marker
    "# Hanya user postgres, hanya loopback. Blok ini dihapus setelah reset."
    "host    all             postgres        127.0.0.1/32            trust"
    "host    all             postgres        ::1/128                 trust"
    "# === TEMP PASSWORD RESET - END ==="
    ""
) -join "`r`n"

$newText = $block + $hbaText
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($hba, $newText, $utf8NoBom)
Write-Ok "Aturan trust lokal ditambahkan"

New-Item -ItemType Directory -Path $stateDir -Force | Out-Null
@{
    dataDir    = $DataDir
    hba        = $hba
    backup     = $backup
    createdAt  = (Get-Date).ToString("o")
} | ConvertTo-Json | Set-Content -LiteralPath $stateFile -Encoding UTF8
Write-Ok "State disimpan: $stateFile"

Write-Step "Reload konfigurasi PostgreSQL (UAC)"
Write-Host "Setujui prompt Administrator yang muncul." -ForegroundColor Yellow
try {
    Invoke-Reload
} catch {
    Restore-Hba -BackupPath $backup
    Remove-Item -LiteralPath $stateFile -Force -ErrorAction SilentlyContinue
    Fail "Reload gagal. Backup sudah dikembalikan. Detail: $($_.Exception.Message)"
}
Write-Ok "Konfigurasi di-reload"

Write-Step "Menguji koneksi lokal sebagai postgres"
$savedPgPassword = $env:PGPASSWORD
$savedPgPassFile = $env:PGPASSFILE
$who = @()
$exit = 1
try {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    $env:PGPASSFILE = Join-Path $env:TEMP "pgpass-tidak-ada"
    $previousEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        $who = & $Psql -X -q -w -U postgres -h $PgHost -p $Port -d postgres -tAc "SELECT current_user;" 2>&1
        $exit = $LASTEXITCODE
    } finally {
        $ErrorActionPreference = $previousEap
    }
} finally {
    if ($null -eq $savedPgPassword) {
        Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    } else {
        $env:PGPASSWORD = $savedPgPassword
    }
    if ($null -eq $savedPgPassFile) {
        Remove-Item Env:PGPASSFILE -ErrorAction SilentlyContinue
    } else {
        $env:PGPASSFILE = $savedPgPassFile
    }
}

if ($exit -ne 0 -or ($who | Out-String).Trim() -ne "postgres") {
    Restore-Hba -BackupPath $backup
    Remove-Item -LiteralPath $stateFile -Force -ErrorAction SilentlyContinue
    Fail "Koneksi trust gagal diuji. Backup sudah dikembalikan. Output: $(($who | Out-String).Trim())"
}
Write-Ok "Koneksi trust lokal berhasil"

Write-Host ""
Write-Host "TAHAP 1 SELESAI." -ForegroundColor Green
Write-Host "Trust sementara AKTIF hanya untuk postgres dari loopback." -ForegroundColor Yellow
Write-Host ""
Write-Host "SEGERA lakukan reset password, lalu jalankan restore:" -ForegroundColor White
Write-Host "  & `"$Psql`" -U postgres -h $PgHost -p $Port -d postgres"
Write-Host "  \\password postgres"
Write-Host "  \\q"
Write-Host "  powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\pg-reset-restore.ps1"
Write-Host ""
Write-Host "Jangan biarkan trust aktif lebih lama dari yang diperlukan." -ForegroundColor Red
