param(
  [string]$VersionName = "",
  [int]$VersionCode = 0,
  [string]$ApkPath = "C:\src\projects\siyaj\build\app\outputs\flutter-apk\siyaj-release.apk",
  [string]$SiteRoot = "C:\src\projects\siyaj-site",
  [string]$PubspecPath = "C:\src\projects\siyaj\pubspec.yaml",
  [string]$CommitMessage = ""
)

$ErrorActionPreference = "Stop"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

if (-not (Test-Path -LiteralPath $ApkPath)) {
  throw "APK not found at: $ApkPath"
}

# 1) Read current version from pubspec.yaml
$pubText = ([System.IO.File]::ReadAllText($PubspecPath, [System.Text.Encoding]::UTF8)) -replace "`r`n", "`n"
$currentVerLine = ($pubText -split "`n" | Where-Object { $_ -match "^version:\s*(.+)$" } | Select-Object -First 1)

$parsedName = "2.2.2"
$parsedCode = 8
if ($currentVerLine -match "^version:\s*([^\s+]+)(?:\+(\d+))?") {
  $parsedName = $matches[1]
  if ($matches[2]) {
    $parsedCode = [int]$matches[2]
  } else {
    $parsedCode = 1
  }
}

$finalName = $parsedName
if (-not [string]::IsNullOrWhiteSpace($VersionName)) { $finalName = $VersionName.Trim() }

$finalCode = $parsedCode
if ($VersionCode -gt 0) { $finalCode = $VersionCode }

$targetPubVer = "$finalName+$finalCode"
if ($currentVerLine -ne "version: $targetPubVer") {
  $updatedPub = [regex]::Replace($pubText, "(?m)^version:\s*.*$", "version: $targetPubVer")
  [System.IO.File]::WriteAllText($PubspecPath, $updatedPub, $utf8NoBom)
}

# 2) Compute SHA-256 and file size
$sha256 = (Get-FileHash -LiteralPath $ApkPath -Algorithm SHA256).Hash.ToLower()
$sizeMb = "$([math]::Round(((Get-Item -LiteralPath $ApkPath).Length / 1MB), 1)) MB"
$today = Get-Date -Format "yyyy-MM-dd"

# 3) Load existing version.json metadata
$vPath = Join-Path $SiteRoot "version.json"
$existing = $null
if (Test-Path -LiteralPath $vPath) {
  $existing = [System.IO.File]::ReadAllText($vPath, [System.Text.Encoding]::UTF8) | ConvertFrom-Json
}

$appName = "Siyaj Cybersecurity Suite"
$packageName = "com.siyaj.security"
$minSupportedCode = 1
$minAndroid = "Android 8.0+"
$downloadUrl = "https://github.com/AhmedAlkelany/siyaj-releases/releases/latest/download/siyaj-release.apk"
$releaseUrl = "https://github.com/AhmedAlkelany/siyaj-releases/releases/latest"
$changelogEn = @(
  "Added Scan QR from Gallery Image with instant VirusTotal & Siyaj AI inspection",
  "Instant 302 canary trap redirection after logging visitor intelligence",
  "Full-screen Browser Guard block UI with Chrome return and clear override button",
  "Siyaj Security VPN blocked domains log, deduplicated counter, and AI input expansion"
)
$changelogAr = @(
  [regex]::Unescape('\u0625\u0636\u0627\u0641\u0629 \u0641\u062D\u0635 \u0631\u0645\u0632 QR \u0645\u0646 \u0635\u0648\u0631 \u0627\u0644\u0645\u0639\u0631\u0636 \u0645\u0639 \u0627\u0644\u062A\u062D\u0644\u064A\u0644 \u0627\u0644\u0623\u0645\u0646\u064A \u0627\u0644\u0641\u0648\u0631\u064A'),
  [regex]::Unescape('\u062A\u0648\u062C\u064A\u0647 \u0645\u0628\u0627\u0634\u0631 \u0641\u0648\u0631\u064A \u0644\u0631\u0648\u0627\u0628\u0637 \u0627\u0644\u0637\u064F\u0639\u0645 \u0628\u0639\u062F \u062A\u0633\u062C\u064A\u0644 \u0628\u064A\u0627\u0646\u0627\u062A \u0627\u0644\u0632\u0627\u0626\u0631'),
  [regex]::Unescape('\u0635\u0641\u062D\u0629 \u062D\u0638\u0631 \u0645\u062A\u0643\u0627\u0645\u0644\u0629 \u0644\u062D\u0627\u0631\u0633 \u0627\u0644\u0645\u062A\u0635\u0641\u062D\u0627\u062A \u0648\u0631\u062C\u0648\u0639 \u0645\u0628\u0627\u0634\u0631 \u0644\u0644\u0645\u062A\u0635\u0641\u062D'),
  [regex]::Unescape('\u0633\u062C\u0644 \u0627\u0644\u0646\u0637\u0627\u0642\u0627\u062A \u0627\u0644\u0645\u062D\u0638\u0648\u0631\u0629 \u0644\u0644\u0640 VPN \u0648\u062A\u0648\u0633\u0639 \u062E\u0627\u0646\u0629 \u0627\u0644\u0643\u062A\u0627\u0628\u0629 \u0641\u064A \u0627\u0644\u0645\u0633\u0627\u0639\u062F')
)

if ($existing) {
  if ($existing.appName) { $appName = $existing.appName }
  if ($existing.packageName) { $packageName = $existing.packageName }
  if ($existing.minSupportedCode) { $minSupportedCode = [int]$existing.minSupportedCode }
  if ($existing.minAndroid) { $minAndroid = $existing.minAndroid }
  if ($existing.downloadUrl) { $downloadUrl = $existing.downloadUrl }
  if ($existing.releaseUrl) { $releaseUrl = $existing.releaseUrl }
  if ($existing.changelogEn) { $changelogEn = @($existing.changelogEn) }
  if ($existing.changelogAr) { $changelogAr = @($existing.changelogAr) }
}

$obj = [ordered]@{
  appName          = $appName
  packageName      = $packageName
  versionName      = $finalName
  versionCode      = $finalCode
  minSupportedCode = $minSupportedCode
  releaseDate      = $today
  sizeMb           = $sizeMb
  minAndroid       = $minAndroid
  sha256           = $sha256
  downloadUrl      = $downloadUrl
  releaseUrl       = $releaseUrl
  changelogEn      = $changelogEn
  changelogAr      = $changelogAr
}

[System.IO.File]::WriteAllText($vPath, ($obj | ConvertTo-Json -Depth 5), $utf8NoBom)

# 4) Commit and push to siyaj-site
Push-Location $SiteRoot
try {
  git add version.json
  $pending = git status --porcelain version.json
  if ($pending) {
    $msg = "Sync release v$finalName+$finalCode ($sizeMb)"
    if (-not [string]::IsNullOrWhiteSpace($CommitMessage)) { $msg = $CommitMessage }
    git commit -m $msg
    git push
    Write-Host "`n=== [OK] Synced & Pushed version.json ===" -ForegroundColor Green
  } else {
    Write-Host "`n=== [OK] version.json already up to date ===" -ForegroundColor Yellow
  }
  Write-Host "Version : $finalName+$finalCode"
  Write-Host "Size    : $sizeMb"
  Write-Host "SHA-256 : $sha256"
} finally {
  Pop-Location
}