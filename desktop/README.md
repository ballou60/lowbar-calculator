*__Français__ · [English](README.en.md)*

# Application Windows (WebView2)

La même page, dans une vraie fenêtre Windows. Un seul `.exe`, rien à installer, et
tout fonctionne **hors ligne** : la page, les données du jeu et les polices sont
embarquées dans l'exécutable.

## Utiliser

Lance `dist\Calculateur Lowbar Legends.exe`. C'est tout — pas d'installateur, pas de
serveur local, pas de dossier à garder à côté. Tu peux le copier sur une clé USB ou sur
un autre PC Windows.

| Raccourci | Effet |
|---|---|
| `F11` / `Échap` | Plein écran |
| `F5` | Recharger |
| `Ctrl` + `+` / `-` / `0` | Zoom (gardé d'une fois sur l'autre) |
| `F12` | Outils de développement |

La taille et la position de la fenêtre sont retenues. Ton stock et tes réglages sont
gardés dans `%LOCALAPPDATA%\LowbarCalculator` — supprime ce dossier pour repartir de zéro.

## Ce qu'il faut sur le PC

- Windows 10 (1809) ou plus récent.
- **Microsoft Edge WebView2**, déjà présent sur Windows 11 et sur les Windows 10 à jour.
  S'il manque, l'application le dit au démarrage et propose la page de téléchargement.
- Rien d'autre : .NET est inclus dans l'exécutable.

Au premier lancement, Windows SmartScreen affiche peut-être un avertissement, parce que
l'exécutable n'est pas signé : *Informations complémentaires* → *Exécuter quand même*.

## Limite connue

L'**import d'inventaire par capture d'écran** passe par Claude, qui n'est accessible que
depuis claude.ai : dans l'application, ce bloc affiche un message à la place. L'**import
depuis un texte** juste en dessous marche normalement hors ligne — colle la liste de ton sac
ou dépose un fichier `.txt` — tout comme la saisie du stock à la main.

## Reconstruire

Il faut le SDK .NET 8 ou 9 ([download](https://dotnet.microsoft.com/download)).

```powershell
cd desktop
.\build.ps1              # un seul .exe autonome (~63 Mo), aucune installation requise
.\build.ps1 -Light       # .exe de ~2 Mo, mais exige le runtime .NET 8 Desktop sur le PC
.\build.ps1 -Arch win-arm64
```

`build.ps1` recopie `..\index.html`, `..\data.json` et `..\i18n\` dans `assets\`, en remplaçant le lien
Google Fonts par les polices locales, puis publie dans `dist\`. **Après une mise à jour de
`index.html` ou de `data.json`, relance `build.ps1`** : les fichiers d'`assets\` sont générés,
ne les modifie pas à la main.

## Licence

Copyright © 2026 ballou60, tous droits réservés : l'application se distribue telle quelle,
et toute copie ou redécoupe demande mon accord préalable — voir [LICENSE.md](../LICENSE.md).
Les polices embarquées gardent leur propre licence (SIL Open Font).

## Fichiers

- `build.ps1` — prépare les fichiers web et publie l'exécutable.
- `fetch-fonts.ps1` — retélécharge les polices (Inter, JetBrains Mono, VT323) dans `assets\fonts\`.
  À ne relancer que pour les mettre à jour. Les trois sont sous licence SIL Open Font,
  donc redistribuables avec l'application.
- `make-icon.ps1` — regénère `app.ico`.
- `Program.cs` — l'hôte WinForms : il déballe la page dans `%LOCALAPPDATA%`, la sert sous
  `https://lowbar.calculateur/` (une vraie origine, donc un `localStorage` stable) et
  renvoie les liens externes vers le navigateur par défaut.
- `LowbarCalculator.csproj` — le projet. `assets\**` y est embarqué comme ressource.
- `assets\` — généré par `build.ps1` (sauf `assets\fonts\`).
- `dist\`, `bin\`, `obj\` — sorties de compilation.
