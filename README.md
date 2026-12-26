*__Français__ · [English](README.en.md)*

# Calculateur Lowbar Legends

### → **[Ouvrir le calculateur](https://ballou60.github.io/lowbar-calculator/)**

Calculateur non officiel pour **Lowbar Legends**. Rien à installer, rien à créer :
tu ouvres le lien et tu t'en sers.

**Dans les 30 langues du jeu.** Choisis ta langue dans la liste en haut de la page ; ton choix est
retenu. La page s'ouvre dans la langue de ton navigateur. Les noms des objets, compétences et
monstres sont ceux du jeu ; les autres textes sont traduits pour le calculateur.

## Ce qu'il calcule

- **Progression** — le temps et le nombre d'actions qu'il te faut pour aller d'un niveau
  à un autre, dans n'importe quelle compétence, en tenant compte de ton outil, de ta potion,
  de ton homestead, de ton hall de clan et de ton familier.
- **Tâches** — quelle tâche rapporte le plus d'XP par heure à ton niveau, et ce que débloque
  le niveau suivant.
- **Farm** — tu choisis une ressource et soit une quantité (1 000 bûches, 5 000 lingots…), soit
  un temps de jeu. Tu obtiens la durée ou la quantité obtenue, l'XP gagnée, les niveaux pris en
  route, et les ingrédients à prévoir comparés à ton stock.
- **Festin d'hiver** — affiché seulement pendant l'événement. Tes Bréchets à la fin de la chasse
  selon tes heures de tâches et de Bande de dindons par jour, la date où chaque article de la
  boutique devient abordable, ton panier, et les Coffres de vivres que donneront les restes.
- **Combat** — la meilleure cible selon ton équipement, avec la chance de toucher, les kills
  par heure, l'XP/h et le butin. Monstres et boss. Chaque pièce se règle avec son affûtage
  (+0 à +10), et tu peux comparer ton arme à une autre, monstre par monstre.
- **Fabrication** — tu listes ce que tu veux fabriquer, il remonte toute la chaîne et te dit
  ce qu'il faut récolter. Un bouton ajoute les cinq outils d'un palier d'un coup.
- **Outils** — le coût complet pour passer un outil du niveau que tu as à celui que tu veux,
  avec ou sans la chaîne depuis le Bronze.
- **Table d'XP** — l'XP totale de chaque niveau jusqu'à 120.
- **Objets** — tous les objets du jeu par niveau, avec les familiers et leur bonus.
- **Inventaire** — colle la liste de ton sac (ou dépose un fichier `.txt`) et ton stock se
  remplit tout seul : les quantités du jeu sont reconnues telles quelles (`x1 234`, `: 850`,
  `12,5k`), et les noms en anglais, en français, en coréen ou dans la langue affichée.

## Mon perso

Le bouton **Mon perso** ouvre ta fiche : le niveau de chaque compétence et l'outil que tu
possèdes, avec son niveau d'amélioration (par exemple *Hache en bronze Lv2, +1,25 %*). Tu la
remplis une fois et tous les onglets s'en servent ; changer un niveau dans un onglet met aussi
la fiche à jour. L'onglet Outils part de ton outil pour te proposer l'étape suivante.

## Partager un calcul

Le bouton **Partager** copie un lien qui rouvre l'onglet en cours avec tes réglages. Celui qui
l'ouvre voit ton calcul sans perdre les siens : ses propres réglages reviennent dès qu'il
recharge la page, et ne sont remplacés que s'il modifie quelque chose.

## Tes données restent chez toi

Ton stock et tes réglages sont gardés dans ton navigateur (`localStorage`). Rien n'est
envoyé à un serveur, il n'y a pas de compte, et personne d'autre ne voit ce que tu saisis.
Pour les passer d'un appareil à l'autre (ou dans l'application Windows), ouvre **Mon perso** →
**Enregistrer mes données** : tu obtiens un fichier `.json` à recharger de l'autre côté avec
**Charger une sauvegarde**.

## Hors ligne

Une fois ouvert, le site marche aussi sans connexion. Sur téléphone ou dans Chrome et Edge, tu
peux l'installer comme une application (« Ajouter à l'écran d'accueil » ou l'icône
d'installation dans la barre d'adresse).

## Version des données

À jour pour le jeu **1.0.25** (relevé du 26/12/2026). Les valeurs viennent du fichier public
du jeu. Un contrôle quotidien signale dès que ce fichier change, et les corrections partent
en ligne dans la foulée.

## Application Windows

Le calculateur existe aussi en application Windows autonome : un seul `.exe`, pas
d'installation, et il marche **hors ligne**. Elle se construit depuis le dossier
[desktop/](desktop/) — voir [desktop/README.md](desktop/README.md).

## Un bug, une valeur fausse, une idée ?

Ouvre une [issue](https://github.com/ballou60/lowbar-calculator/issues). Si c'est un chiffre
qui te semble faux, dis lequel et ce que tu vois en jeu : c'est ce qui aide le plus.

## Licence

**Copyright © 2026 ballou60. Tous droits réservés.** Le calculateur est à toi pour t'en
servir, en ligne ou dans l'application Windows, autant que tu veux. En revanche, le copier,
le republier ailleurs, le modifier ou l'intégrer à autre chose demande mon accord préalable :
ouvre une [issue](https://github.com/ballou60/lowbar-calculator/issues) pour le demander.
Le détail est dans [LICENSE.md](LICENSE.md).

Le dépôt est public pour que le calculateur reste lisible et vérifiable — public ne veut pas
dire libre de droits.

## Crédits

Lowbar Legends et ses données appartiennent à leur développeur ([westgames.no](https://westgames.no)).
Ce calculateur est un projet de fan, sans aucun lien avec le studio.

---

Tu veux modifier le calculateur ou mettre les données à jour ? C'est dans
[MAINTENANCE.md](MAINTENANCE.md).
