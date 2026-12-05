# Calculateur Lowbar Legends

Calculateur non officiel pour Lowbar Legends : progression, tâches, combat, fabrication, outils, table d'XP, et la liste de tous les objets par niveau avec les familiers.

## Fichiers

- `index.html` : toute la page (HTML, CSS et JavaScript dans un seul fichier).
- `data.json` : les données du jeu, tirées de l'adresse publique `https://lowbar.westgames.no/gamedata` (version `0.2-data`) et des noms français du jeu.
- `desktop/` : l'application Windows autonome (un seul `.exe`, marche hors ligne). Voir [desktop/README.md](desktop/README.md).

## Application Windows

`desktop\dist\Calculateur Lowbar Legends.exe` est la même page dans une fenêtre Windows,
sans navigateur ni serveur local : la page, les données et les polices sont embarquées,
donc tout marche hors ligne. Pour la reconstruire après avoir modifié `index.html` ou
`data.json` : `cd desktop` puis `.\build.ps1`.

## Ouvrir en local (VS Code)

La page charge `data.json` avec `fetch`. Si tu double-cliques sur `index.html`, le navigateur ouvre le fichier en `file://` et bloque ce chargement. Il faut donc passer par un petit serveur local :

1. Dans VS Code, installe l'extension **Live Server** (de Ritwick Dey).
2. Fais un clic droit sur `index.html`, puis choisis **Open with Live Server**.

Autre solution, dans un terminal ouvert sur ce dossier : `npx serve .` ou `python -m http.server`.

## Publier en public (gratuit)

- **GitHub Pages** : crée un dépôt, envoie `index.html` et `data.json`, puis va dans Settings → Pages → Deploy from branch → `main` / `/ (root)`. Le site sera à `https://<ton-pseudo>.github.io/<nom-du-depot>/`.
- **Netlify Drop** (sans compte Git) : va sur https://app.netlify.com/drop et glisse-dépose ce dossier.

## Limites hors de claude.ai

- **Import d'inventaire par capture** : il utilise Claude, ce qui ne marche que sur claude.ai. Ailleurs, la page affiche un message à la place. Tout le reste marche normalement, y compris le stock saisi à la main.
- **Données propres à chaque visiteur** : le stock et les réglages sont gardés dans le navigateur de chaque visiteur (localStorage). Rien n'est envoyé à un serveur.

## Mettre à jour après un patch du jeu

`data.json` reflète le jeu au 27/11/2026. Après une mise à jour du jeu, demande à Claude de régénérer `data.json` depuis `https://lowbar.westgames.no/gamedata` et le fichier `resources/data/locales/french.json` du jeu.

## Crédits

Lowbar Legends et ses données appartiennent à leur développeur (westgames.no). Ce calculateur est un projet de fan, sans lien avec le studio.
