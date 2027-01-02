// Compare les donnees publiques du jeu a l'empreinte enregistree dans le depot.
// Met a jour le fichier d'empreinte et publie le verdict dans GITHUB_OUTPUT.
//
// Usage : node comparer-gamedata.mjs <gamedata.json telecharge> <tools/gamedata.stamp.json>

import { createHash } from 'node:crypto';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';

const [fichierDonnees, fichierEmpreinte] = process.argv.slice(2);
if (!fichierDonnees || !fichierEmpreinte) {
  console.error('Usage : node comparer-gamedata.mjs <gamedata.json> <gamedata.stamp.json>');
  process.exit(2);
}

const brut = readFileSync(fichierDonnees);
let donnees;
try {
  donnees = JSON.parse(brut);
} catch (e) {
  console.error('Les donnees telechargees ne sont pas du JSON valide : ' + e.message);
  process.exit(1);
}

const actuel = {
  version: donnees?.meta?.version ?? 'inconnue',
  sha256: createHash('sha256').update(brut).digest('hex'),
  octets: brut.length,
  releve: new Date().toISOString().slice(0, 10),
};

let ancien = {};
try {
  ancien = JSON.parse(readFileSync(fichierEmpreinte, 'utf8'));
} catch {
  // Pas d'empreinte encore : le premier passage enregistre l'etat sans rien signaler.
}

const change = ancien.sha256 !== undefined && ancien.sha256 !== actuel.sha256;
const ecart = actuel.octets - (ancien.octets ?? actuel.octets);

const resume = change
  ? `Version ${ancien.version} vers ${actuel.version}, taille ${ancien.octets} vers ${actuel.octets} octets (${ecart >= 0 ? '+' : ''}${ecart}).`
  : `Aucun changement : version ${actuel.version}, ${actuel.octets} octets.`;

console.log(resume);

if (change || ancien.sha256 === undefined) {
  writeFileSync(fichierEmpreinte, JSON.stringify(actuel, null, 2) + '\n');
}

if (change) {
  writeFileSync('corps-issue.md', [
    'Les donnees publiques du jeu ont change depuis le dernier releve.',
    '',
    resume,
    '',
    'Source : https://lowbar.westgames.no/gamedata',
    '',
    'A faire : regenerer `data.json` et mettre a jour l\'empreinte, puis pousser sur `main`. Le site se republie tout seul.',
    '',
    '```',
    'curl -s https://lowbar.westgames.no/gamedata -o gamedata.json',
    'node .github/scripts/comparer-gamedata.mjs gamedata.json tools/gamedata.stamp.json',
    '```',
    '',
    'Tant que `tools/gamedata.stamp.json` n\'est pas a jour sur `main`, cette issue se rouvre si on la ferme.',
    'Pense aussi a reconstruire l\'application Windows : `cd desktop` puis `.\\build.ps1`.',
    '',
  ].join('\n'));
}

const sortie = process.env.GITHUB_OUTPUT;
if (sortie) {
  appendFileSync(sortie, `change=${change ? 'oui' : 'non'}\n`);
  appendFileSync(sortie, `version=${actuel.version}\n`);
  appendFileSync(sortie, `resume=${resume}\n`);
}
