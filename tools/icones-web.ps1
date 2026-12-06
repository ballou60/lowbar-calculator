# Fabrique les icones du site installable (icon-192.png, icon-512.png) a la racine du depot :
# le meme "LL" dore sur fond sombre que l'application Windows (desktop/make-icon.ps1).
# A relancer seulement si tu changes l'icone.
Add-Type -AssemblyName System.Drawing
$ErrorActionPreference = 'Stop'

$root = Split-Path $PSScriptRoot -Parent
$bg = [System.Drawing.Color]::FromArgb(255, 20, 24, 32)
$gold = [System.Drawing.Color]::FromArgb(255, 232, 182, 76)

foreach ($s in 192, 512) {
    $bmp = New-Object System.Drawing.Bitmap($s, $s, [System.Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.TextRenderingHint = 'AntiAliasGridFit'

    # fond plein : les systemes decoupent eux-memes l'icone (cercle, carre arrondi)
    $g.Clear($bg)

    # "LL" dans la zone sure du masque (80 % central)
    $font = New-Object System.Drawing.Font('Consolas', ($s * 0.40), [System.Drawing.FontStyle]::Bold, [System.Drawing.GraphicsUnit]::Pixel)
    $fmt = New-Object System.Drawing.StringFormat
    $fmt.Alignment = 'Center'; $fmt.LineAlignment = 'Center'
    $rect = New-Object System.Drawing.RectangleF(0, 0, $s, $s)
    $g.DrawString('LL', $font, (New-Object System.Drawing.SolidBrush($gold)), $rect, $fmt)

    $g.Dispose()
    $out = Join-Path $root "icon-$s.png"
    $bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    Write-Host "OK  $out"
}
