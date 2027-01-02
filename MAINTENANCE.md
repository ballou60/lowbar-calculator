*__Français__ · [English](MAINTENANCE.en.md)*

# Maintenance

Tout ce qui sert à faire tourner le projet. Les joueurs n'ont pas besoin de cette page :
pour eux, c'est le [README](README.md).

## Les fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Toute la page : HTML, CSS et JavaScript dans un seul fichier. Les formules vivent dans le bloc `<script id="calc">` (`makeCalc`), sans DOM. |
| `data.json` | Les données du jeu, tirées de `https://lowbar.westgames.no/gamedata` et des noms français et coréens du client (`fr`, `ko`). |
| `i18n/<code>.json` | Une langue du jeu en plus du français, de l'anglais et du coréen : textes de la page (`ui`), paliers d'outils (`paliers`) et noms du jeu (`names`). Chargé seulement pour la langue choisie. |
| `tools/noms-client.mjs` | Remplit les noms du jeu de chaque langue (`ko` dans `data.json`, `names` dans `i18n/`) à partir de `fr` et des traductions du client. |
| `tools/verifier-i18n.mjs` | Contrôle les fichiers `i18n/` face aux textes de `index.html`. |
| `tools/verifier-data.mjs` | Recoupe `data.json` avec le fichier public du jeu. |
| `tools/calculs.test.mjs` | Tests des formules : extrait le bloc `calc` de `index.html` et le teste sous Node. |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Site installable et hors ligne. Les icônes se refont avec `tools/icones-web.ps1`. |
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

**Tout `git push` sur `main` qui touche `index.html`, `data.json` ou les fichiers du site
installable republie le site en une minute environ.** Rien d'autre à faire. Le workflow est
[deploy.yml](.github/workflows/deploy.yml) ; il refuse de publier si un test des formules
échoue ou si `data.json` est illisible, ce qui évite de mettre un site cassé en ligne.

Le service worker (`sw.js`) sert la page et `data.json` **réseau d'abord** : une mise à jour
arrive donc dès la visite suivante, sans rien changer à `sw.js`. Ne monte `VERSION` que pour
vider les caches des visiteurs. Il n'est enregistré que sur `github.io` et `localhost` ;
l'application Windows embarque déjà tout et s'en passe.

## Tests

```powershell
node --test tools/calculs.test.mjs
```

Sans dépendance ni navigateur : le test lit le bloc `<script id="calc">` de `index.html` et
l'exécute avec le vrai `data.json`. Il couvre le rythme d'XP, la vitesse des outils, les copies
pour monter un outil, le farm (quantité ou durée), les Bréchets du Festin d'hiver, l'affûtage, le combat (dont le cas de référence du fichier public :
niv. 70 mêlée +80 → coup max 18), la chaîne de fabrication avec stock, l'import de texte et les
liens partageables. Une formule qui décide d'un chiffre affiché va dans ce bloc, avec son test.

Pour republier sans rien modifier : onglet **Actions** → *Publier sur GitHub Pages* →
**Run workflow**.

## Mettre à jour après un patch du jeu

`data.json` reflète le jeu au 02/01/2027 (jeu 1.0.26, fichier public `gamedata` 0.2-data).

Attention : la version du fichier public (`0.2-data`) est une version de balance, pas celle
du client. Le jeu peut passer de 1.0.19 à 1.0.21 sans que le fichier bouge d'un octet — c'est
exactement ce qui s'est passé en décembre 2026.

### 1. Tu es prévenu automatiquement

Chaque jour à 6 h 17 UTC, [surveiller-gamedata.yml](.github/workflows/surveiller-gamedata.yml)
compare le fichier public à l'empreinte dans `tools/gamedata.stamp.json`. S'il a changé, une
issue s'ouvre (une seule à la fois). Ce workflow ne touche jamais au dépôt : c'est ton commit
de mise à jour qui enregistre la nouvelle empreinte (étape 3). Tant qu'elle n'est pas à jour,
l'issue se rouvre le lendemain si tu la fermes.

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
équipement, monstres, boss, nourriture, homestead (prérequis compris), clan, événement en cours —
et affiche chaque écart.

**Événements.** `data.json` reprend dans `event` l'événement du fichier public (`events`) : dates,
taux, boutique, paliers de clan. L'onglet *Festin* ne s'affiche qu'entre l'ouverture et la
fermeture de la boutique ; à l'événement suivant, régénère `event` et vérifie ses textes.

Les monstres sont comparés **par nom** : le jeu ne publie qu'un échantillon de 12 monstres,
et les cinq que nous avons en plus (Chevalier noyé, Colosse Creux, Basilic, Kraken, Géant de
pierre) sont seulement signalés, pas comptés comme des erreurs. Ceux-là ne sont vérifiables
contre aucune source publique.

### 3. Régénérer et publier

1. Demande à Claude de régénérer `data.json` depuis `https://lowbar.westgames.no/gamedata`
   et le fichier `resources/data/locales/french.json` du client. Garde la clé `hone`
   (affûtage : `max`, `bonus`, `guard`), reprise de `enchanting_upgrades` : la vérification
   la contrôle.
   Puis régénère les noms du jeu dans toutes les langues (`ko` dans `data.json`, `names` dans `i18n/`) :
   `node tools/noms-client.mjs data.json "<dossier du jeu>/resources/data/locales"`.
   Le script s'arrête sans rien écrire si un nom français n'a pas d'équivalent dans le client.
   La date du relevé et la version du jeu du pied de page sont les constantes `RELEVE` et `JEU`
   de `index.html` ; les traductions n'ont que `{d}` et `{v}`, rien d'autre à changer.
2. Relance la vérification de l'étape 2.
3. Enregistre la nouvelle empreinte :
   `node .github/scripts/comparer-gamedata.mjs gamedata.json tools/gamedata.stamp.json`,
   puis `git add data.json tools/gamedata.stamp.json && git commit -m "Donnees du jeu <version>" && git push`
   → le site se republie seul.
4. Pour l'application Windows : `cd desktop` puis `.\build.ps1`.

## Langues

La page parle les 30 langues du client. Le français est la source : chaque texte est écrit en
français dans le code. L'anglais (`DICT`) et le coréen (`KO`) sont dans `index.html` ; les
27 autres langues sont dans `i18n/<code>.json`, que la page ne charge que pour la langue choisie
(`LANGS` donne la liste, le nom affiché et le format des nombres). Un texte absent d'une langue
s'affiche en anglais.

- **Noms du jeu** (objets, compétences, monstres…) : tirés du client par `tools/noms-client.mjs`.
- **Textes de la page** (`ui`) et **paliers d'outils** (`paliers`) : traduits pour le calculateur
  avec les termes du client. Ils n'ont été relus par aucun locuteur.
- **Nouveau texte** : ajoute-le à `DICT` et `KO` comme d'habitude, puis demande à Claude de
  l'ajouter aux 27 fichiers `i18n/`. `node tools/verifier-i18n.mjs` liste les textes manquants
  (simple avertissement) et refuse une clé inconnue, un `{trou}` ou une balise différents de
  l'anglais (erreur, la publication s'arrête).

## Import d'inventaire

Deux chemins, dans le panneau *Inventaire* :

**Depuis un texte** (`#inv-txt`) — marche partout, y compris hors ligne. `parseTexte()`
(dans `makeCalc`) lit
trois formes par ligne : `nom <séparateur> quantité`, `quantité nom`, et un nom seul qui vaut 1.
`qteDe()` accepte les séparateurs de milliers du jeu (`1 234`, `1,234`, `1.234`) et les
abrégés (`12,5k`, `3M`). Les noms sont rapprochés via `byNorm`, qui contient les clés
anglaises, les noms français, coréens **et** ceux de la langue affichée, après normalisation sans accents ni ponctuation ; une
ligne non reconnue est gardée avec un sélecteur à corriger à la main. Les doublons
s'additionnent.

**Depuis des captures d'écran** (`#inv-ai`) — envoie les images à Claude, ce qui ne marche
que sur claude.ai. Partout ailleurs, ce bloc affiche un message à la place ; le code teste
`window.claude?.use?.('sample')` et bascule si l'appel échoue. L'import texte, lui, reste
disponible.

## Fiche, liens et sauvegarde

- **Fiche** : `llc.perso` = `{ lv: { compétence: niveau }, tool: { compétence: nom de l'outil } }`.
  Les onglets lisent le niveau avec `fillLv()` et l'écrivent avec `setLv()` ; chaque changement
  émet l'événement `llc-perso`, que les onglets écoutent pour se remettre à jour.
- **Liens** : `#onglet?d=…`, l'état du formulaire en JSON encodé base64url. Seules les clés de
  l'onglet visé sont reprises (`PANES`), jamais le stock ni la fiche. Elles restent en mémoire
  (`SHARED`) jusqu'à la première retouche de l'utilisateur.
- **Sauvegarde** : un fichier `{ app: "lowbar-calculator", format: 1, data }` qui reprend toutes
  les clés `llc.*` du `localStorage`. Le chargement remplace tout, après confirmation.
