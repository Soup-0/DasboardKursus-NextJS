# Verifikasi password superuser postgres.
#
# Password diminta secara tersembunyi dan tidak ditampilkan.
# Skrip hanya menjalankan SELECT current_user.
#
# Pemakaian:
#   powershell -NoProfile -ExecutionPolicy Bypass -File .\scripts\pg-reset-verify.ps1

[CmdletBinding()]
param(
    [string]$Psql = "C:\Program Files\PostgreSQL\17\bin\psql.exe",
    [string]$PgHost = "127.0.0.1",
    [int]$Port = 5432,
    [string]$SuperUser = "postgres"
)

$ErrorActionPreference = "Stop"
Set-StrictMode -Version Latest

if (-not (Test-Path -LiteralPath $Psql)) {
    Write-Host "GAGAL: psql tidak ditemukan: $Psql" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Verifikasi login '$SuperUser'" -ForegroundColor White
Write-Host "Masukkan password baru. Input tidak akan ditampilkan." -ForegroundColor Yellow
$secure = Read-Host "Password $SuperUser" -AsSecureString
$bstr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($bstr)
} finally {
    [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($bstr)
}

if ([string]::IsNullOrWhiteSpace($plain)) {
    Write-Host "GAGAL: password kosong." -ForegroundColor Red
    exit 1
}

$savedPgPassword = $env:PGPASSWORD
$savedPgPassFile = $env:PGPASSFILE
try {
    $env:PGPASSWORD = $plain
    $env:PGPASSFILE = Join-Path $env:TEMP "pgpass-tidak-ada"
    $who = & $Psql -X -q -w -U $SuperUser -h $PgHost -p $Port -d postgres -tAc "SELECT current_user;" 2>&1
    $exit = $LASTEXITCODE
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
    Remove-Variable plain -ErrorAction SilentlyContinue
}

if ($exit -eq 0 -and ($who | Out-String).Trim() -eq $SuperUser) {
    Write-Host ""
    Write-Host "BERHASIL: login '$SuperUser' dengan password baru." -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "GAGAL: login dengan password baru tidak berhasil." -ForegroundColor Red
    Write-Host (($who | Out-String).Trim())
    exit 1
}
