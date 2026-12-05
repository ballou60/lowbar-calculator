*__Français__ · [English](MAINTENANCE.en.md)*

# Maintenance

Tout ce qui sert à faire tourner le projet. Les joueurs n'ont pas besoin de cette page :
pour eux, c'est le [README](README.md).

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Toute la page : HTML, CSS et JavaScript dans un seul fichier. |
| `data.json` | Les données du jeu, tirées de `https://lowbar.westgames.no/gamedata` et des noms français du client. |
| `tools/verifier-data.mjs` | Recoupe `data.json` avec le fichier public du jeu. |
| `tools/gamedata.stamp.json` | L'empreinte du fichier public au dernier relevé. |
| `desktop/` | L'application Windows autonome. Voir [desktop/README.md](desktop/README.md). |
| `.github/workflows/` | Publication du site et surveillance des données. |

## Ouvrir en local

La page charge `data.json` avec `fetch`. Un double-clic sur `index.html` l'ouvre en `file://`,
ce que le navigateur bloque : il faut un petit serveur local.

- **VS Code** : installe l'extension **Live Server** (Ritwick Dey), puis clic droit sur
  `index.html` → **Open with Live Server**.
- **Terminal** : `npx serve .` ou `python -m http.server` dans ce dossier.

## Publication du site

Le site est sur GitHub Pages : **https://ballou60.github.io/lowbar-calculator/**

**Tout `git push` sur `main` qui touche `index.html` ou `data.json` republie le site en une
minute environ.** Rien d'autre à faire. Le workflow est
[deploy.yml](.github/workflows/deploy.yml) ; il refuse de publier si `data.json` est
illisible, ce qui évite de mettre un site cassé en ligne.

Pour republier sans rien modifier : onglet **Actions** → *Publier sur GitHub Pages* →
**Run workflow**.

## Mettre à jour après un patch du jeu

`data.json` reflète le jeu au 05/12/2026 (jeu 1.0.21, fichier public `gamedata` 0.2-data).

Attention : la version du fichier public (`0.2-data`) est une version de balance, pas celle
du client. Le jeu peut passer de 1.0.19 à 1.0.21 sans que le fichier bouge d'un octet — c'est
exactement ce qui s'est passé en décembre 2026.

### 1. Tu es prévenu automatiquement

Chaque jour à 6 h 17 UTC, [surveiller-gamedata.yml](.github/workflows/surveiller-gamedata.yml)
compare le fichier public à l'empreinte dans `tools/gamedata.stamp.json`. S'il a changé, une
issue s'ouvre (une seule à la fois) et la nouvelle empreinte est enregistrée. Ce workflow ne
touche jamais à `data.json`.

Les notes de patch du jeu, elles, sont sur sa page Steam :

```powershell
curl -s "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=5011370&count=5&maxlength=0&format=json"
```

### 2. Vérifier `data.json`

```powershell
curl -s https://lowbar.westgames.no/gamedata -o gamedata.json
node tools/verifier-data.mjs data.json gamedata.json
```

Le script recoupe plus de mille valeurs — table d'XP, tâches de chaque compétence, outils,
équipement, monstres, boss, nourriture, homestead, clan — et affiche chaque écart.

Les monstres sont comparés **par nom** : le jeu ne publie qu'un échantillon de 12 monstres,
et les cinq que nous avons en plus (Chevalier noyé, Colosse Creux, Basilic, Kraken, Géant de
pierre) sont seulement signalés, pas comptés comme des erreurs. Ceux-là ne sont vérifiables
contre aucune source publique.

### 3. Régénérer et publier

1. Demande à Claude de régénérer `data.json` depuis `https://lowbar.westgames.no/gamedata`
   et le fichier `resources/data/locales/french.json` du client.
2. Relance la vérification de l'étape 2.
3. `git add data.json && git commit -m "Donnees du jeu <version>" && git push`
   → le site se republie seul.
4. Pour l'application Windows : `cd desktop` puis `.\build.ps1`.

## Import d'inventaire par capture d'écran

Cette fonction envoie les captures à Claude, ce qui ne marche que sur claude.ai. Partout
ailleurs — site public, application Windows — la page affiche un message à la place et
tout le reste fonctionne, y compris le stock saisi à la main.

Le code teste `window.claude?.use?.('sample')` et bascule sur le message si l'appel échoue.
