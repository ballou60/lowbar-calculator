<#
.SYNOPSIS
    Fabrique l'application Windows du Calculateur Lowbar Legends.

.DESCRIPTION
    1. Copie index.html, data.json et i18n\ du dossier parent dans desktop\assets\,
       en remplacant le lien Google Fonts par les polices embarquees.
    2. Publie un executable Windows avec `dotnet publish`.

.PARAMETER Portable
    Un seul .exe qui embarque aussi .NET : il marche sur un PC sans rien installer
    (hors WebView2, deja present sur Windows 11). C'est le mode par defaut.

.PARAMETER Light
    Un .exe bien plus petit, mais qui exige le runtime .NET 8 Desktop sur le PC.

.PARAMETER Arch
    win-x64 (defaut) ou win-arm64.

.EXAMPLE
    .\build.ps1
    .\build.ps1 -Light
#>
[CmdletBinding()]
param(
    [switch]$Light,
    [ValidateSet('win-x64', 'win-arm64')][string]$Arch = 'win-x64'
)

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$root = $PSScriptRoot
$src = Split-Path $root -Parent
$assets = Join-Path $root 'assets'
$out = Join-Path $root 'dist'

# --- 1. Preparation des fichiers web -------------------------------------
foreach ($f in 'index.html', 'data.json') {
    $p = Join-Path $src $f
    if (-not (Test-Path $p)) { throw "Fichier introuvable : $p" }
}
if (-not (Test-Path (Join-Path $assets 'fonts\fonts.css'))) {
    throw "Les polices manquent dans $assets\fonts. Relance fetch-fonts.ps1."
}

New-Item -ItemType Directory -Force -Path $assets | Out-Null
Copy-Item (Join-Path $src 'data.json') (Join-Path $assets 'data.json') -Force
# Fichiers de langue (textes et noms du jeu) : copie neuve, pour ne pas garder une langue retiree.
$i18n = Join-Path $assets 'i18n'
if (Test-Path $i18n) { Remove-Item $i18n -Recurse -Force }
Copy-Item (Join-Path $src 'i18n') $i18n -Recurse -Force

# Hors ligne, le lien vers fonts.googleapis.com ne repond pas : on pointe sur les polices embarquees.
$html = Get-Content (Join-Path $src 'index.html') -Raw -Encoding UTF8
$patched = [regex]::Replace(
    $html,
    '<link rel="preconnect"[^>]*>\s*<link rel="stylesheet" href="https://fonts\.googleapis\.com/[^"]*">',
    '<link rel="stylesheet" href="fonts/fonts.css">')
if ($patched -eq $html) {
    Write-Warning "Le lien Google Fonts n'a pas ete trouve dans index.html : la page gardera ses polices de secours hors ligne."
}
Set-Content -Path (Join-Path $assets 'index.html') -Value $patched -Encoding UTF8 -NoNewline

Write-Host "Fichiers web prepares dans $assets" -ForegroundColor DarkGray

# --- 2. Publication -------------------------------------------------------
if (Test-Path $out) { Remove-Item $out -Recurse -Force }

$publishArgs = @(
    'publish', (Join-Path $root 'LowbarCalculator.csproj'),
    '-c', 'Release',
    '-r', $Arch,
    '-o', $out,
    '-p:PublishSingleFile=true',
    '-p:DebugType=none',
    '--nologo'
)
if ($Light) {
    $publishArgs += '--self-contained:false'
} else {
    $publishArgs += @('--self-contained:true', '-p:EnableCompressionInSingleFile=true')
}

& dotnet @publishArgs
if ($LASTEXITCODE -ne 0) { throw "dotnet publish a echoue (code $LASTEXITCODE)." }

$exe = Get-ChildItem $out -Filter '*.exe' | Select-Object -First 1
$mb = [math]::Round($exe.Length / 1MB, 1)
Write-Host ""
Write-Host "Termine : $($exe.FullName)  ($mb Mo)" -ForegroundColor Green
if ($Light) { Write-Host "Ce .exe a besoin du runtime .NET 8 Desktop sur le PC cible." -ForegroundColor Yellow }
