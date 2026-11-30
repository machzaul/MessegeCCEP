# ===============================================================================
# Coca-Cola Interactive Word Wall - System Readiness & Requirements Checker
# ===============================================================================

$ErrorActionPreference = "SilentlyContinue"

Write-Host "===============================================================================" -ForegroundColor Red
Write-Host "       COCA-COLA INTERACTIVE WORD WALL - SYSTEM READINESS CHECK" -ForegroundColor White
Write-Host "===============================================================================" -ForegroundColor Red
Write-Host ""

$allPassed = $true

# -------------------------------------------------------------------------------
# 1. Operating System & Architecture
# -------------------------------------------------------------------------------
Write-Host "[1/7] Memeriksa Sistem Operasi Windows..." -ForegroundColor Yellow
$os = Get-CimInstance Win32_OperatingSystem
$arch = (Get-CimInstance Win32_Processor).AddressWidth
$ramBytes = $os.TotalVisibleMemorySize * 1024
$ramGB = [Math]::Round($ramBytes / 1GB, 1)

Write-Host "  -> OS           : $($os.Caption) ($($os.Version))" -ForegroundColor White
Write-Host "  -> Arsitektur   : $arch-bit" -ForegroundColor White
Write-Host "  -> Total RAM    : $ramGB GB" -ForegroundColor White

if ($ramGB -ge 7.5) {
    Write-Host "  [OK] RAM memenuhi spesifikasi minimum (>= 8 GB)." -ForegroundColor Green
} else {
    Write-Host "  [PERINGATAN] RAM di bawah 8 GB ($ramGB GB). Rendering WebGL/Canvas mungkin butuh penyesuaian." -ForegroundColor Yellow
}
Write-Host ""

# -------------------------------------------------------------------------------
# 2. Node.js & NPM Environment
# -------------------------------------------------------------------------------
Write-Host "[2/7] Memeriksa Node.js dan NPM..." -ForegroundColor Yellow
$nodeCmd = Get-Command node -ErrorAction SilentlyContinue
$npmCmd = Get-Command npm.cmd -ErrorAction SilentlyContinue

if ($nodeCmd) {
    $nodeVer = & node -v
    $npmVer = & npm.cmd -v
    Write-Host "  -> Node.js Terpasang : $nodeVer" -ForegroundColor White
    Write-Host "  -> NPM Terpasang     : v$npmVer" -ForegroundColor White

    # Check version >= 18
    $verNumber = [int]($nodeVer -replace '[^\d.]','').Split('.')[0]
    if ($verNumber -ge 18) {
        Write-Host "  [OK] Versi Node.js memenuhi syarat (>= v18.0.0)." -ForegroundColor Green
    } else {
        Write-Host "  [PERINGATAN] Versi Node.js ($nodeVer) lebih rendah dari v18. Disarankan upgrade ke Node.js LTS terbaru." -ForegroundColor Yellow
    }
} else {
    Write-Host "  [X] GAGAL: Node.js TIDAK TERDETEKSI di sistem!" -ForegroundColor Red
    Write-Host "      Aplikasi membutuhkan Node.js (v18 / v20 / v22 LTS)." -ForegroundColor Yellow
    Write-Host "      Silakan jalankan 'install.bat' untuk panduan instalasi." -ForegroundColor Yellow
    $allPassed = $false
}
Write-Host ""

# -------------------------------------------------------------------------------
# 3. Web Browser Detection (for Kiosk Display)
# -------------------------------------------------------------------------------
Write-Host "[3/7] Memeriksa Web Browser untuk Mode Kiosk..." -ForegroundColor Yellow
$browserCandidates = @(
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
)

$foundBrowser = ""
foreach ($p in $browserCandidates) {
    if (Test-Path $p) {
        $foundBrowser = $p
        break
    }
}

if ($foundBrowser) {
    Write-Host "  -> Browser Terdeteksi : $foundBrowser" -ForegroundColor White
    Write-Host "  [OK] Browser Kiosk siap untuk dual-display." -ForegroundColor Green
} else {
    Write-Host "  [PERINGATAN] Google Chrome atau Microsoft Edge tidak ditemukan di path standar." -ForegroundColor Yellow
    Write-Host "  Mode 'start.bat' tetap dapat dibuka di browser default Anda." -ForegroundColor DarkGray
}
Write-Host ""

# -------------------------------------------------------------------------------
# 4. Port Availability (3001 & 5173)
# -------------------------------------------------------------------------------
Write-Host "[4/7] Memeriksa Ketersediaan Port (3001 & 5173)..." -ForegroundColor Yellow

function Test-PortListening($port) {
    $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
    return ($connections -ne $null -and $connections.Count -gt 0)
}

$port3001Busy = Test-PortListening 3001
$port5173Busy = Test-PortListening 5173

if ($port3001Busy) {
    Write-Host "  -> Port 3001 : AKTIF / DIGUNAKAN (Aplikasi mungkin sedang berjalan)" -ForegroundColor Cyan
} else {
    Write-Host "  -> Port 3001 : BEBAS / TERSEDIA (Backend API & Socket.IO)" -ForegroundColor Green
}

if ($port5173Busy) {
    Write-Host "  -> Port 5173 : AKTIF / DIGUNAKAN (Aplikasi mungkin sedang berjalan)" -ForegroundColor Cyan
} else {
    Write-Host "  -> Port 5173 : BEBAS / TERSEDIA (Frontend Vite)" -ForegroundColor Green
}

Write-Host "  [INFO] Jika ingin mematikan proses port sebelum restart, jalankan 'stop.bat'." -ForegroundColor DarkGray
Write-Host ""

# -------------------------------------------------------------------------------
# 5. Local Network & Wi-Fi IP Detection
# -------------------------------------------------------------------------------
Write-Host "[5/7] Memeriksa Jaringan Lokal (untuk Kiosk HP Pengunjung)..." -ForegroundColor Yellow
$ipAddresses = [System.Net.Dns]::GetHostAddresses([System.Net.Dns]::GetHostName()) |
    Where-Object { $_.AddressFamily -eq 'InterNetwork' -and $_.IPAddressToString -notlike '127.*' -and $_.IPAddressToString -notlike '169.254.*' }

if ($ipAddresses) {
    foreach ($ip in $ipAddresses) {
        Write-Host "  -> IP Lokal Terdeteksi : $($ip.IPAddressToString)" -ForegroundColor White
        Write-Host "     URL Akses HP        : http://$($ip.IPAddressToString):3001/input" -ForegroundColor Green
    }
    Write-Host "  [OK] Jaringan lokal terhubung. Pengunjung dapat scan QR Code." -ForegroundColor Green
} else {
    Write-Host "  [INFO] Komputer belum tersambung ke router Wi-Fi atau Hotspot lokal." -ForegroundColor Yellow
    Write-Host "         Nama Wi-Fi yang disarankan: ccep-shakeshake (Sandi: ccep12345678)" -ForegroundColor DarkGray
}
Write-Host ""

# -------------------------------------------------------------------------------
# 6. Display Configuration (Dual-Monitor / LED Wall Detection)
# -------------------------------------------------------------------------------
Write-Host "[6/7] Memeriksa Konfigurasi Monitor Windows..." -ForegroundColor Yellow
Add-Type -AssemblyName System.Windows.Forms
$screens = [System.Windows.Forms.Screen]::AllScreens
$screenCount = $screens.Count

Write-Host "  -> Total Monitor Terdeteksi : $screenCount layar" -ForegroundColor White
for ($i = 0; $i -lt $screenCount; $i++) {
    $s = $screens[$i]
    $type = if ($s.Primary) { "[Monitor Utama / Primary]" } else { "[Monitor Tambahan / Extended]" }
    Write-Host "     Monitor $($i+1): $($s.Bounds.Width) x $($s.Bounds.Height) px $type" -ForegroundColor White
}

if ($screenCount -ge 2) {
    Write-Host "  [OK] Konfigurasi Dual Monitor siap! Mendukung 'start-dual-screen.bat'." -ForegroundColor Green
} else {
    Write-Host "  [INFO] 1 Monitor terdeteksi. Gunakan 'start.bat' untuk mode preview/single monitor." -ForegroundColor Yellow
}
Write-Host ""

# -------------------------------------------------------------------------------
# 7. Package Dependencies & Production Build Files
# -------------------------------------------------------------------------------
Write-Host "[7/7] Memeriksa Folder Dependensi & Build..." -ForegroundColor Yellow
$hasNodeModules = Test-Path "node_modules"
$hasDist = Test-Path "dist\index.html"
$hasDb = Test-Path "data\wordwall.db"

Write-Host "  -> Folder 'node_modules' : $(if ($hasNodeModules) { 'TERSEDIA' } else { 'BELUM ADA (Perlu install.bat)' })" -ForegroundColor White
Write-Host "  -> Folder 'dist' (Build) : $(if ($hasDist) { 'TERSEDIA' } else { 'BELUM DIBUILD (Perlu install.bat)' })" -ForegroundColor White
Write-Host "  -> Database SQLite       : $(if ($hasDb) { 'TERSEDIA (wordwall.db)' } else { 'OTOMATIS DIBUAT SAAT RUN' })" -ForegroundColor White

if (-not $hasNodeModules) {
    $allPassed = $false
}
Write-Host ""

# -------------------------------------------------------------------------------
# Kesimpulan & Tindakan Selanjutnya
# -------------------------------------------------------------------------------
Write-Host "===============================================================================" -ForegroundColor Red
if ($allPassed) {
    Write-Host "  HASIL DIAGNOSTIK: SEMUA PERSYARATAN TERPENUHI (READY TO RUN)" -ForegroundColor Green
    Write-Host "===============================================================================" -ForegroundColor Red
    Write-Host "  Aplikasi siap dijalankan dengan:" -ForegroundColor White
    Write-Host "    - start.bat             (Mode Standar / Single Display)" -ForegroundColor Cyan
    Write-Host "    - start-dual-screen.bat (Mode Event Kiosk 2 Layar)" -ForegroundColor Cyan
} else {
    Write-Host "  HASIL DIAGNOSTIK: ADA LANGKAH YANG PERLU DISELESAIKAN" -ForegroundColor Yellow
    Write-Host "===============================================================================" -ForegroundColor Red
    Write-Host "  Silakan jalankan file instalasi otomatis:" -ForegroundColor White
    Write-Host "    -> install.bat" -ForegroundColor Yellow
}
Write-Host "===============================================================================" -ForegroundColor Red
Write-Host ""
