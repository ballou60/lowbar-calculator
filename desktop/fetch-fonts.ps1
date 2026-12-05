<#
.SYNOPSIS
    Telecharge les polices de la page (Inter, JetBrains Mono, VT323) pour les embarquer.

.DESCRIPTION
    Ecrit desktop\assets\fonts\ : les .woff2 et un fonts.css qui pointe dessus.
    Seuls les sous-ensembles latin et latin-ext sont gardes (suffisant pour le francais).
    A relancer seulement pour mettre les polices a jour. Les trois sont sous licence
    SIL Open Font License, donc redistribuables avec l'application.
#>
[CmdletBinding()]
param()

$ErrorActionPreference = 'Stop'
Set-StrictMode -Version Latest

$dir = Join-Path $PSScriptRoot 'assets\fonts'
New-Item -ItemType Directory -Force -Path $dir | Out-Null

# L'User-Agent d'un navigateur recent fait servir du woff2 plutot que du ttf.
$ua = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36'
$url = 'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=VT323&display=swap'

$css = (Invoke-WebRequest -Uri $url -UserAgent $ua -UseBasicParsing).Content

# Les blocs @font-face sont precedes d'un commentaire qui nomme le sous-ensemble.
$keep = [System.Text.StringBuilder]::new()
$subset = ''
$block = [System.Text.StringBuilder]::new()
$inBlock = $false
foreach ($line in $css -split "`r?`n") {
    if ($line -match '^/\* (.+) \*/$') { $subset = $Matches[1]; continue }
    if ($line -match '^@font-face') { $inBlock = $true; [void]$block.Clear() }
    if ($inBlock) { [void]$block.AppendLine($line) }
    if ($inBlock -and $line -match '^\}') {
        $inBlock = $false
        if ($subset -in 'latin', 'latin-ext') { [void]$keep.Append($block.ToString()) }
    }
}
$out = $keep.ToString()
if ([string]::IsNullOrWhiteSpace($out)) { throw "Aucun bloc @font-face latin trouve : le format de la reponse a change." }

$urls = [regex]::Matches($out, 'https://[^\)]+\.woff2') | ForEach-Object { $_.Value } | Sort-Object -Unique
foreach ($u in $urls) {
    $name = Split-Path $u -Leaf
    Invoke-WebRequest -Uri $u -UserAgent $ua -UseBasicParsing -OutFile (Join-Path $dir $name)
    $out = $out.Replace($u, $name)
}
Set-Content -Path (Join-Path $dir 'fonts.css') -Value $out -Encoding UTF8

$kb = [math]::Round((Get-ChildItem $dir -File | Measure-Object Length -Sum).Sum / 1KB)
Write-Output "$($urls.Count) polices embarquees dans $dir ($kb Ko)"
