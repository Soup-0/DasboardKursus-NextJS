# TAHAP 2 - Pulihkan pg_hba.conf setelah reset password.
#
# Skrip ini:
#   1. Mengembalikan pg_hba.conf dari backup yang dibuat pg-reset-prepare.ps1.
#   2. Reload konfigurasi PostgreSQL (meminta UAC).
#   3. Memastikan koneksi tanpa password sudah ditolak lagi.
#
# Pemakaian:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\pg-reset-restore.ps1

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
$stateFile = Join-Path (Join-Path $env:TEMP "opencode") "pg-reset-state.json"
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

if (-not (Test-Path -LiteralPath $stateFile)) {
    Fail "State reset tidak ditemukan. Jalankan pg-reset-prepare.ps1 terlebih dahulu, atau periksa pg_hba.conf manual."
}

$state = Get-Content -LiteralPath $stateFile -Raw | ConvertFrom-Json
$backup = [string]$state.backup
$stateDataDir = [string]$state.dataDir

if ($stateDataDir -ne $DataDir) {
    Fail "Data dir di state ($stateDataDir) tidak cocok dengan parameter ($DataDir)."
}
if (-not (Test-Path -LiteralPath $backup)) {
    Fail "Backup tidak ditemukan: $backup"
}

$backupText = [System.IO.File]::ReadAllText($backup)
if ($backupText.Contains($marker)) {
    Fail "Backup berisi blok reset. Backup ini tidak aman dipakai. Periksa manual."
}

Write-Host ""
Write-Host "TAHAP 2 - Pulihkan autentikasi semula" -ForegroundColor White
Write-Host "Backup : $backup"
Write-Host "Target : $hba"

Write-Step "Mengembalikan pg_hba.conf dari backup"
Copy-Item -LiteralPath $backup -Destination $hba -Force
$backupHash = (Get-FileHash -LiteralPath $backup -Algorithm SHA256).Hash
$restoredHash = (Get-FileHash -LiteralPath $hba -Algorithm SHA256).Hash
if ($backupHash -ne $restoredHash) {
    Fail "Hasil restore tidak identik dengan backup. Periksa pg_hba.conf manual."
}
Write-Ok "pg_hba.conf dipulihkan"

Write-Step "Reload konfigurasi PostgreSQL (UAC)"
Write-Host "Setujui prompt Administrator yang muncul." -ForegroundColor Yellow
try {
    Invoke-Reload
} catch {
    Fail "Reload gagal. pg_hba.conf sudah dikembalikan, tetapi server mungkin masih memakai konfigurasi trust lama. Restart service postgresql-x64-17 sebagai Administrator, lalu periksa pg_hba.conf. Detail: $($_.Exception.Message)"
}
Write-Ok "Konfigurasi di-reload"

Write-Step "Memastikan koneksi tanpa password ditolak"
$savedPgPassword = $env:PGPASSWORD
$savedPgPassFile = $env:PGPASSFILE
$probe = @()
$probeExit = 1
try {
    Remove-Item Env:PGPASSWORD -ErrorAction SilentlyContinue
    $env:PGPASSFILE = Join-Path $env:TEMP "pgpass-tidak-ada"
    $previousEap = $ErrorActionPreference
    $ErrorActionPreference = "Continue"
    try {
        $probe = & $Psql -X -q -w -U postgres -h $PgHost -p $Port -d postgres -tAc "SELECT 1;" 2>&1
        $probeExit = $LASTEXITCODE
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

if ($probeExit -eq 0) {
    Fail "Koneksi tanpa password MASIH berhasil. Trust mungkin belum tercabut. Periksa pg_hba.conf manual."
}

$probeText = ($probe | Out-String).Trim()
if ($probeText -notmatch "no password supplied|password authentication failed|fe_sendauth|autentikasi") {
    Write-Warning "Koneksi tanpa password gagal, tetapi pesannya tidak dikenali: $probeText"
}
Write-Ok "Koneksi tanpa password sudah ditolak"

Remove-Item -LiteralPath $stateFile -Force -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "TAHAP 2 SELESAI." -ForegroundColor Green
Write-Host "Autentikasi scram-sha-256 sudah aktif kembali." -ForegroundColor Green
Write-Host ""
Write-Host "Verifikasi login dengan password baru:" -ForegroundColor White
Write-Host "  powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\pg-reset-verify.ps1"
