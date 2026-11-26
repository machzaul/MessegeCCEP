# Interactive Word Wall 3D - Dual-Display Kiosk Launcher
# Queries Windows Display geometry and launches Display 1 (/input) and Display 2 (/wall)

Add-Type -AssemblyName System.Windows.Forms

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "  INTERACTIVE WORD WALL 3D - DUAL SCREEN KIOSK LAUNCHER" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan

# 1. Health check: Wait for backend to be ready
$serverUrl = "http://localhost:3001"
$healthUrl = "$serverUrl/api/health"
$maxAttempts = 30
$attempt = 0
$serverReady = $false

Write-Host "[1/3] Memeriksa status server lokal ($healthUrl)..." -ForegroundColor Yellow

while ($attempt -lt $maxAttempts) {
    $attempt++
    try {
        $response = Invoke-RestMethod -Uri $healthUrl -Method Get -TimeoutSec 2 -ErrorAction Stop
        if ($response.status -eq "ok") {
            $serverReady = $true
            Write-Host "  -> Server lokal TERHUBUNG dan SIAP! (Uptime: $($response.uptimeSeconds)s)" -ForegroundColor Green
            break
        }
    } catch {
        Write-Host "  -> Menunggu server aktif... (Percobaan $attempt/$maxAttempts)" -ForegroundColor DarkGray
        Start-Sleep -Seconds 1
    }
}

if (-not $serverReady) {
    Write-Host "[ERROR] Server lokal tidak merespons setelah 30 detik!" -ForegroundColor Red
    Write-Host "Pastikan server dijalankan terlebih dahulu dengan 'npm start' atau 'scripts\start-server.bat'" -ForegroundColor Yellow
    Exit 1
}

# 2. Detect Displays
Write-Host "`n[2/3] Mendeteksi konfigurasi monitor Windows..." -ForegroundColor Yellow
$screens = [System.Windows.Forms.Screen]::AllScreens
$screenCount = $screens.Count

Write-Host "  -> Ditemukan $screenCount monitor aktif:" -ForegroundColor Cyan
for ($i = 0; $i -lt $screenCount; $i++) {
    $s = $screens[$i]
    Write-Host "     Monitor $($i+1): $($s.DeviceName) [X=$($s.Bounds.X), Y=$($s.Bounds.Y), Width=$($s.Bounds.Width), Height=$($s.Bounds.Height)] Primary=$($s.Primary)" -ForegroundColor White
}

# 3. Locate Chrome or Edge browser executable
Write-Host "`n[3/3] Menyiapkan browser kiosk..." -ForegroundColor Yellow
$browserPath = ""

$candidates = @(
    "C:\Program Files\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Google\Chrome\Application\chrome.exe",
    "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
    "C:\Program Files\Microsoft\Edge\Application\msedge.exe"
)

foreach ($path in $candidates) {
    if (Test-Path $path) {
        $browserPath = $path
        break
    }
}

if (-not $browserPath) {
    Write-Host "[ERROR] Google Chrome atau Microsoft Edge tidak ditemukan di path standar!" -ForegroundColor Red
    Exit 1
}

Write-Host "  -> Menggunakan browser: $browserPath" -ForegroundColor Green

# Determine display coordinates
$disp1 = $screens[0]
$disp2 = if ($screenCount -ge 2) { $screens[1] } else { $screens[0] }

$inputX = $disp1.Bounds.X
$inputY = $disp1.Bounds.Y
$inputUrl = "$serverUrl/input"

$wallX = $disp2.Bounds.X
$wallY = $disp2.Bounds.Y
$wallUrl = "$serverUrl/wall"

$tempProfileInput = "$env:TEMP\kiosk_input_profile"
$tempProfileWall = "$env:TEMP\kiosk_wall_profile"

Write-Host "`n🚀 Meluncurkan Layar 1 (Input Touchscreen): $inputUrl di Posisi ($inputX, $inputY)" -ForegroundColor Cyan
$argInput = "--kiosk --window-position=$inputX,$inputY --window-size=$($disp1.Bounds.Width),$($disp1.Bounds.Height) --user-data-dir=`"$tempProfileInput`" --no-first-run --no-default-browser-check --disable-translate --disable-features=TranslateUI `"$inputUrl`""
Start-Process -FilePath $browserPath -ArgumentList $argInput

Start-Sleep -Seconds 2

if ($screenCount -ge 2) {
    Write-Host "🚀 Meluncurkan Layar 2 (3D Word Wall): $wallUrl di Posisi ($wallX, $wallY)" -ForegroundColor Magenta
    $argWall = "--kiosk --window-position=$wallX,$wallY --window-size=$($disp2.Bounds.Width),$($disp2.Bounds.Height) --user-data-dir=`"$tempProfileWall`" --no-first-run --no-default-browser-check --disable-translate --disable-features=TranslateUI `"$wallUrl`""
    Start-Process -FilePath $browserPath -ArgumentList $argWall
} else {
    Write-Host "`n[PERINGATAN] Hanya 1 monitor fisik terdeteksi." -ForegroundColor Yellow
    Write-Host "Membuka Layar 2 (3D Wall) di jendela terpisah untuk pengujian simulasi..." -ForegroundColor Yellow
    $argWall = "--window-position=100,100 --window-size=1280,720 --user-data-dir=`"$tempProfileWall`" --no-first-run `"$wallUrl`""
    Start-Process -FilePath $browserPath -ArgumentList $argWall
}

Write-Host "`n✅ Instalasi Berhasil Dijalankan!" -ForegroundColor Green
Write-Host "   - Layar 1 Input Station: $inputUrl" -ForegroundColor White
Write-Host "   - Layar 2 3D Word Wall:  $wallUrl" -ForegroundColor White
Write-Host "   - Panel Operator:        $serverUrl/operator" -ForegroundColor White
