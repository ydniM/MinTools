<# : This top part is for Windows. Double-click this file to make (or remake) the shortcut.
@echo off
title Make Shortcut
set "SELF=%~f0"
powershell -NoProfile -ExecutionPolicy Bypass -Command "Invoke-Expression ([System.IO.File]::ReadAllText($env:SELF))"
echo.
pause
exit /b
#>

# Makes the "MinTools" shortcut in your Start menu. It opens
# the tools in their own Chrome app window. Run it again any time the shortcut goes missing,
# or after moving this folder. Keep this file inside the MinTools folder.

$folder = [System.IO.Path]::GetDirectoryName($env:SELF)
$index = Join-Path $folder 'index.html'
$icon = Join-Path $folder 'favicon.ico'

if (-not (Test-Path -LiteralPath $index)) {
  Write-Host ""
  Write-Host "  Couldn't find index.html next to this file."
  Write-Host "  Keep Make Shortcut.bat inside your MinTools folder, then try again."
  return
}

# Find Chrome: first where Windows records it, then its usual install folders.
$chrome = @('HKCU:', 'HKLM:') | ForEach-Object {
  (Get-ItemProperty "$_\SOFTWARE\Microsoft\Windows\CurrentVersion\App Paths\chrome.exe" -ErrorAction SilentlyContinue).'(default)'
} | Where-Object { $_ -and (Test-Path -LiteralPath $_) } | Select-Object -First 1
if (-not $chrome) {
  $chrome = @(
    "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
    "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe",
    "$env:LOCALAPPDATA\Google\Chrome\Application\chrome.exe"
  ) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1
}
if (-not $chrome) {
  Write-Host ""
  Write-Host "  Couldn't find Google Chrome on this PC, so no shortcut was made."
  return
}

# Windows remembers an icon by its file name, so the shortcut uses a copy whose name
# changes whenever the picture does. If copying fails, it uses the icon in this folder.
try {
  $code = (Get-FileHash -LiteralPath $icon -Algorithm SHA256 -ErrorAction Stop).Hash.Substring(0, 8)
  $icons = Join-Path $env:LOCALAPPDATA 'Min App Icons'
  $copy = Join-Path $icons "MinTools $code.ico"
  New-Item -ItemType Directory -Path $icons -Force -ErrorAction Stop | Out-Null
  Copy-Item -LiteralPath $icon -Destination $copy -Force -ErrorAction Stop
  $icon = $copy
  Get-ChildItem -LiteralPath $icons -Filter 'MinTools *.ico' | Where-Object { $_.FullName -ne $copy } |
    Remove-Item -Force -ErrorAction SilentlyContinue
} catch { }

$url = ([System.Uri]$index).AbsoluteUri
$shell = New-Object -ComObject WScript.Shell
foreach ($dir in @([Environment]::GetFolderPath('Programs'))) {
  # Removes the shortcut from before the rename, so there aren't two.
  Remove-Item -LiteralPath "$dir\Mindy's Media Tools.lnk" -ErrorAction SilentlyContinue
  $lnk = $shell.CreateShortcut("$dir\MinTools.lnk")
  $lnk.TargetPath = $chrome
  $lnk.Arguments = "--app=`"$url`""
  $lnk.WorkingDirectory = $folder
  if (Test-Path -LiteralPath $icon) { $lnk.IconLocation = $icon }
  $lnk.Save()
}

# Asks Windows to redraw its icons now.
Start-Process ie4uinit.exe -ArgumentList '-show' -WindowStyle Hidden -ErrorAction SilentlyContinue

Write-Host ""
Write-Host "  Done. MinTools is in your Start menu (under All apps, or search for it)."
Write-Host "  It opens: $index"
