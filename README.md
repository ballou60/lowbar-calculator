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

## Site en ligne

**https://ballou60.github.io/lowbar-calculator/**

Le site est publié par GitHub Pages et se met à jour tout seul : **tout `git push` sur `main`
qui touche `index.html` ou `data.json` republie le site en une minute environ.** Rien à faire
de plus, pas de bouton à cliquer.

Le workflow est [.github/workflows/deploy.yml](.github/workflows/deploy.yml). Il refuse de
publier si `data.json` est illisible, ce qui évite de mettre un site cassé en ligne. L'onglet
**Actions** du dépôt montre chaque publication ; l'adresse du site apparaît dans
**Settings → Pages**.

Pour publier à la main sans rien modifier : onglet **Actions** → *Publier sur GitHub Pages*
→ **Run workflow**.

## Limites hors de claude.ai

- **Import d'inventaire par capture** : il utilise Claude, ce qui ne marche que sur claude.ai. Ailleurs, la page affiche un message à la place. Tout le reste marche normalement, y compris le stock saisi à la main.
- **Données propres à chaque visiteur** : le stock et les réglages sont gardés dans le navigateur de chaque visiteur (localStorage). Rien n'est envoyé à un serveur.

## Mettre à jour après un patch du jeu

`data.json` reflète le jeu au 05/12/2026 (jeu 1.0.21, fichier public `gamedata` 0.2-data).

**Tu es prévenu automatiquement.** Chaque jour à 6 h 17 UTC, le workflow
[surveiller-gamedata.yml](.github/workflows/surveiller-gamedata.yml) compare les données
publiques du jeu à l'empreinte enregistrée dans [tools/gamedata.stamp.json](tools/gamedata.stamp.json).
Si elles ont bougé, il ouvre une issue dans le dépôt (une seule à la fois, pas de spam) et
enregistre la nouvelle empreinte. Il ne touche jamais à `data.json`.

**Vérifier `data.json` à tout moment :**

```powershell
curl -s https://lowbar.westgames.no/gamedata -o gamedata.json
node tools/verifier-data.mjs data.json gamedata.json
```

Le script recoupe plus de mille valeurs (table d'XP, tâches de chaque compétence, outils,
équipement, monstres, boss, nourriture, homestead, clan) et affiche chaque écart. Les
monstres sont comparés par nom : le jeu n'en publie qu'un échantillon, et ceux que nous
avons en plus sont seulement signalés, pas comptés comme des erreurs.

Ensuite, à faire :

1. Demande à Claude de régénérer `data.json` depuis `https://lowbar.westgames.no/gamedata`
   et le fichier `resources/data/locales/french.json` du jeu.
2. `git add data.json && git commit -m "Donnees du jeu <version>" && git push`
   → le site est à jour tout seul.
3. Pour l'application Windows : `cd desktop` puis `.\build.ps1`, et rediffuse le `.exe`.

## Crédits

Lowbar Legends et ses données appartiennent à leur développeur (westgames.no). Ce calculateur est un projet de fan, sans lien avec le studio.
