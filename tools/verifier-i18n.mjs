// Contrôle des fichiers i18n/<code>.json face aux textes de index.html.
// Usage : node tools/verifier-i18n.mjs [code…]   (sans argument : toutes les langues)
//
// Erreur (code de sortie 1) : clé inconnue de DICT, trous {x} ou balises HTML différents
// de l'anglais, palier ou section de noms absents, fichier illisible.
// Simple avertissement : texte de DICT pas encore traduit (la page l'affiche alors en anglais).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const racine = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const html = fs.readFileSync(path.join(racine, 'index.html'), 'utf8');
function objet(nom) {
  const i = html.indexOf(`const ${nom} = {`), j = html.indexOf('\n};', i);
  if (i < 0 || j < 0) throw new Error(`${nom} introuvable dans index.html`);
  return Function(`return (${html.slice(i + `const ${nom} = `.length, j + 2)})`)();
}
const DICT = objet('DICT');
const LANGS = objet('LANGS');
const PALIERS = ['Bronze', 'Iron', 'Steel', 'Platinum', 'Starfall', 'Titanium', 'Astral', 'Voidsteel', 'Orichalcum'];
const SECTIONS = ['names', 'skill', 'dmg', 'tier', 'diary', 'rarity', 'hall'];

const trous = s => (String(s).match(/\{\w+\}/g) || []).sort().join(' ');
const balises = s => (String(s).match(/<\/?[a-z]+/gi) || []).join(' ');

const dossier = path.join(racine, 'i18n');
const demandes = process.argv.slice(2);
const codes = demandes.length ? demandes : Object.keys(LANGS).filter(c => !['fr', 'en', 'ko'].includes(c));
let erreurs = 0;
for (const c of codes) {
  const f = path.join(dossier, c + '.json'), err = [], avert = [];
  if (!fs.existsSync(f)) { console.log(`ECHEC ${c} : ${f} absent`); erreurs++; continue; }
  let X;
  try { X = JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { console.log(`ECHEC ${c} : ${e.message}`); erreurs++; continue; }
  const ui = X.ui || {};
  for (const [k, v] of Object.entries(ui)) {
    if (!Object.hasOwn(DICT, k)) { err.push(`clé inconnue : ${JSON.stringify(k).slice(0, 70)}`); continue; }
    if (typeof v !== 'string' || !v.trim()) { err.push(`texte vide : ${k.slice(0, 60)}`); continue; }
    if (trous(v) !== trous(DICT[k])) err.push(`trous ${trous(v) || '∅'} au lieu de ${trous(DICT[k]) || '∅'} : ${k.slice(0, 60)}`);
    if (balises(v) !== balises(DICT[k])) err.push(`balises différentes : ${k.slice(0, 60)}`);
  }
  const manque = Object.keys(DICT).filter(k => !Object.hasOwn(ui, k));
  if (manque.length) avert.push(`${manque.length} texte(s) non traduit(s), affichés en anglais : ` + manque.slice(0, 3).map(k => JSON.stringify(k.slice(0, 40))).join(', ') + (manque.length > 3 ? '…' : ''));
  for (const p of PALIERS) if (!X.paliers?.[p]) err.push(`palier absent : ${p}`);
  for (const s of SECTIONS) if (!X.names?.[s] || !Object.keys(X.names[s]).length) err.push(`noms absents : ${s} (relancer tools/noms-client.mjs)`);
  const etat = err.length ? 'ECHEC' : avert.length ? 'AVERT' : 'OK   ';
  console.log(`${etat} ${c.padEnd(6)} ${Object.keys(ui).length}/${Object.keys(DICT).length} textes`);
  for (const l of [...err.slice(0, 15), ...avert]) console.log('       ' + l);
  if (err.length > 15) console.log(`       … et ${err.length - 15} autre(s)`);
  erreurs += err.length;
}
console.log(erreurs ? `\n${erreurs} erreur(s).` : '\nAucune erreur.');
process.exit(erreurs ? 1 : 0);
