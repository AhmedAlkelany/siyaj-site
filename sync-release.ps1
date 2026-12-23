param(
  [string[]]$ChangelogAr = @(),
  [string[]]$ChangelogEn = @(),
  [switch]$NoPush
)

$ErrorActionPreference = 'Stop'
$pubDir    = 'E:\src\projects\siyaj'
$siteDir   = 'E:\src\projects\siyaj-site'
$pubspec   = Join-Path $pubDir  'pubspec.yaml'
$aabPath   = Join-Path $pubDir  'build\app\outputs\bundle\release\app-release.aab'
$verPath   = Join-Path $siteDir 'version.json'
$idxPath   = Join-Path $siteDir 'index.html'
$appJsPath = Join-Path $siteDir 'assets\app.js'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Invoke-NativeStep {
  param([string]$File, [string[]]$ArgsList)
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try {
    & $File @ArgsList | Out-Host
    return [int]$LASTEXITCODE
  } finally {
    $ErrorActionPreference = $prev
  }
}

foreach ($f in @($pubspec, $aabPath, $verPath)) {
  if (-not (Test-Path -LiteralPath $f)) { throw ('Required file not found: ' + $f) }
}

# 1) Read versionName + versionCode from pubspec.yaml
$psText = [System.IO.File]::ReadAllText($pubspec, [System.Text.Encoding]::UTF8)
$mVer   = [regex]::Match($psText, '(?m)^version:\s*(\d+\.\d+\.\d+)\+(\d+)\s*$')
if (-not $mVer.Success) { throw 'Could not parse version: x.y.z+N in pubspec.yaml' }
$verName = $mVer.Groups[1].Value
$verCode = [int]$mVer.Groups[2].Value

# 2) Compute exact AAB size & SHA-256
$aabInfo = Get-Item -LiteralPath $aabPath
$sizeMb  = ([Math]::Round($aabInfo.Length / 1MB, 2).ToString('0.00', [System.Globalization.CultureInfo]::InvariantCulture) + ' MB')
$sha256  = (Get-FileHash -LiteralPath $aabPath -Algorithm SHA256).Hash.ToLowerInvariant()
$today   = Get-Date -Format 'yyyy-MM-dd'

Write-Host ('Detected Siyaj release: v' + $verName + ' (build ' + $verCode + ') | ' + $sizeMb) -ForegroundColor Cyan

# 3) Timestamped backup
$bakDir = Join-Path $env:TEMP ('siyaj-site-sync-bak-' + (Get-Date -Format 'yyyyMMdd-HHmmss'))
New-Item -ItemType Directory -Path $bakDir -Force | Out-Null
Copy-Item -LiteralPath $verPath -Destination (Join-Path $bakDir 'version.json') -Force
if (Test-Path -LiteralPath $idxPath) {
  Copy-Item -LiteralPath $idxPath -Destination (Join-Path $bakDir 'index.html') -Force
}

# 4) Merge & write updated version.json
$cur = [System.IO.File]::ReadAllText($verPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
$outObj = [ordered]@{
  appName          = $cur.appName
  packageName      = $cur.packageName
  versionName      = $verName
  versionCode      = $verCode
  minSupportedCode = [int]$cur.minSupportedCode
  releaseDate      = $today
  sizeMb           = $sizeMb
  sha256           = $sha256
  minAndroid       = $cur.minAndroid
  downloadUrl      = $cur.downloadUrl
  releaseUrl       = $cur.releaseUrl
  playUrl          = $cur.playUrl
  groupPlayUrl     = $cur.groupPlayUrl
  changelogEn      = $(if ($ChangelogEn.Count -gt 0) { $ChangelogEn } else { $cur.changelogEn })
  changelogAr      = $(if ($ChangelogAr.Count -gt 0) { $ChangelogAr } else { $cur.changelogAr })
}
$jsonOut = $outObj | ConvertTo-Json -Depth 5
[System.IO.File]::WriteAllText($verPath, $jsonOut, $utf8NoBom)

# 5) Sync JSON-LD softwareVersion in index.html if uniquely matched
if (Test-Path -LiteralPath $idxPath) {
  $idxText = [System.IO.File]::ReadAllText($idxPath, [System.Text.Encoding]::UTF8)
  $mSw = [regex]::Matches($idxText, '"softwareVersion"\s*:\s*"\d+\.\d+\.\d+"')
  if ($mSw.Count -eq 1) {
    $idxText = $idxText.Remove($mSw[0].Index, $mSw[0].Length).Insert($mSw[0].Index, ('"softwareVersion": "' + $verName + '"'))
    [System.IO.File]::WriteAllText($idxPath, $idxText, $utf8NoBom)
    Write-Host ('  [PASS] Synced index.html softwareVersion -> ' + $verName) -ForegroundColor Green
  }
}

# 6) Automated Validation
$chk = [System.IO.File]::ReadAllText($verPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
if ($chk.versionName -ne $verName -or [int]$chk.versionCode -ne $verCode) {
  throw 'version.json validation failed!'
}
Write-Host '  [PASS] version.json validated.' -ForegroundColor Green

if (Test-Path -LiteralPath $appJsPath) {
  $rcJs = Invoke-NativeStep -File 'node' -ArgsList @('--check', $appJsPath)
  if ($rcJs -ne 0) { throw 'assets/app.js syntax check failed!' }
  Write-Host '  [PASS] assets/app.js node --check: 0 errors.' -ForegroundColor Green
}

if ($NoPush) {
  Write-Host '[DONE] Local sync completed (-NoPush enabled).' -ForegroundColor Yellow
  exit 0
}

# 7) Git commit & push (triggers Vercel deploy)
Push-Location $siteDir
try {
  $rcAdd = Invoke-NativeStep -File 'git' -ArgsList @('add', 'version.json', 'index.html')
  if ($rcAdd -ne 0) { throw 'git add failed!' }

  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $diff = (& git status --porcelain 2>&1 | Out-String).Trim()
  $ErrorActionPreference = $prev

  if ($diff) {
    $msg = ('chore(release): sync Siyaj v' + $verName + ' (build ' + $verCode + ')')
    $rcCom = Invoke-NativeStep -File 'git' -ArgsList @('commit', '-m', $msg)
    if ($rcCom -ne 0) { throw 'git commit failed!' }
  }

  $rcPush = Invoke-NativeStep -File 'git' -ArgsList @('push', 'origin', 'HEAD')
  if ($rcPush -ne 0) { throw 'git push failed!' }
  Write-Host '  [PASS] Pushed to GitHub -> verifying Vercel live edge...' -ForegroundColor Cyan
} finally { Pop-Location }

# 8) Poll live www.siyaj.cloud/version.json
for ($i = 1; $i -le 6; $i++) {
  Start-Sleep -Seconds 10
  try {
    $ts   = [DateTimeOffset]::UtcNow.ToUnixTimeSeconds()
    $live = Invoke-RestMethod -Uri ('https://www.siyaj.cloud/version.json?t=' + $ts) -TimeoutSec 10
    Write-Host ('  [Live ' + $i + '/6] v' + $live.versionName + ' (build ' + $live.versionCode + ')') -ForegroundColor DarkCyan
    if ($live.versionName -eq $verName -and [int]$live.versionCode -eq $verCode) {
      Write-Host ('`n=== [LIVE VERIFIED] www.siyaj.cloud is now on v' + $verName + ' (build ' + $verCode + ') ===') -ForegroundColor Green
      exit 0
    }
  } catch {}
}
Write-Host '`n=== [PUSHED OK] GitHub updated; Vercel edge may take ~30s more. ===' -ForegroundColor Yellow