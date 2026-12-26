// Noms du jeu dans chaque langue du client, à partir des noms français de data.json.
// Usage : node tools/noms-client.mjs data.json "<jeu>/resources/data/locales"
//
// Chaque nom de D.fr est retrouvé dans french.json (même texte français et même texte anglais),
// puis la même clé est lue dans le fichier de chaque langue. Les niveaux du hall viennent de hall.*.
// - coréen : écrit dans data.json → ko, comme avant ; un nom introuvable arrête tout sans rien écrire ;
// - autres langues : écrit dans i18n/<code>.json → names (le reste du fichier, dont ui, est gardé).
//   Un nom absent du client y reste en anglais (la page retombe alors sur la clé anglaise).
import fs from 'node:fs';
import path from 'node:path';

// Fichier du client → code de la page (BCP 47). fr et en sont la source, ko va dans data.json.
export const LANGUES = {
  koreana: 'ko', brazilian: 'pt-BR', bulgarian: 'bg', czech: 'cs', danish: 'da', dutch: 'nl', finnish: 'fi',
  german: 'de', greek: 'el', hungarian: 'hu', indonesian: 'id', italian: 'it', japanese: 'ja', latam: 'es-419',
  malay: 'ms', norwegian: 'nb', polish: 'pl', portuguese: 'pt', romanian: 'ro', russian: 'ru', schinese: 'zh-CN',
  spanish: 'es', swedish: 'sv', tchinese: 'zh-TW', thai: 'th', turkish: 'tr', ukrainian: 'uk', vietnamese: 'vi',
};

const [, , dataPath, locDir] = process.argv;
if (!dataPath || !locDir) { console.error('Usage : node tools/noms-client.mjs data.json "<jeu>/resources/data/locales"'); process.exit(2); }
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const aplatir = (o, p = '', r = {}) => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') aplatir(v, p + k + '.', r); else r[p + k] = v; } return r; };
const F = aplatir(lire(`${locDir}/french.json`)), E = aplatir(lire(`${locDir}/english.json`));

const brut = fs.readFileSync(dataPath, 'utf8');
const D = JSON.parse(brut);
const norm = s => String(s).toLowerCase().replace(/[_\s]+/g, ' ').trim();
const parFr = {}, parEn = {};
for (const k in F) (parFr[F[k]] ||= []).push(k);
for (const k in E) (parEn[norm(E[k])] ||= []).push(k);
// Pour départager deux clés de même texte, on préfère la famille qui correspond à la section.
const famille = { names: /^(item|monster|boss|tag|site)\./, skill: /^skill\./, dmg: /^damage_type\./, tier: /^bosstier\./, diary: /^diary\./, rarity: /^(rarity|item_type)\./ };

// Clé du client pour chaque nom de D.fr, cherchée une seule fois (elle ne dépend pas de la langue).
const cles = {}, manquants = [];
for (const sec in D.fr) {
  cles[sec] = {};
  const re = famille[sec] || /./;
  for (const [en, fr] of Object.entries(D.fr[sec])) {
    const cand = [...(parFr[fr] || []), ...(parEn[norm(en)] || [])];
    const lesDeux = cand.filter(k => F[k] === fr && norm(E[k]) === norm(en));
    const cle = lesDeux.find(k => re.test(k)) || lesDeux[0]
      || cand.find(k => re.test(k) && norm(E[k]) === norm(en)) || cand.find(k => re.test(k) && F[k] === fr);
    if (cle) cles[sec][en] = cle; else manquants.push(`${sec} : ${en} / ${fr}`);
  }
}
for (const h of D.hall) if (!E['hall.' + h.n.toLowerCase()]) manquants.push(`hall : ${h.n}`);
if (manquants.length) { console.error(`${manquants.length} nom(s) introuvable(s) dans le client :\n` + manquants.join('\n')); process.exit(1); }

function noms(X, strict) {
  const r = {}, absents = [];
  for (const sec in cles) {
    r[sec] = {};
    for (const [en, cle] of Object.entries(cles[sec])) {
      if (X[cle]) r[sec][en] = X[cle]; else if (strict) absents.push(`${sec} : ${en}`); else r[sec][en] = en;
    }
  }
  r.hall = {};
  for (const h of D.hall) { const v = X['hall.' + h.n.toLowerCase()]; if (v) r.hall[h.n] = v; else if (strict) absents.push(`hall : ${h.n}`); else r.hall[h.n] = h.n; }
  return { r, absents };
}

const dossier = path.join(path.dirname(dataPath), 'i18n');
fs.mkdirSync(dossier, { recursive: true });
let ko = null;
for (const [fichier, code] of Object.entries(LANGUES)) {
  const X = aplatir(lire(`${locDir}/${fichier}.json`));
  const { r, absents } = noms(X, code === 'ko');
  if (code === 'ko') {
    if (absents.length) { console.error(`ko : ${absents.length} nom(s) sans traduction :\n` + absents.join('\n')); process.exit(1); }
    ko = r; continue;
  }
  const f = path.join(dossier, code + '.json');
  const prev = fs.existsSync(f) ? lire(f) : {};
  fs.writeFileSync(f, JSON.stringify({ ...prev, names: r }) + '\n');
  const n = Object.values(r).reduce((a, s) => a + Object.keys(s).length, 0);
  console.log(`${code.padEnd(6)} ${n} noms`);
}

// ko juste après fr, le reste de data.json inchangé
const sortie = {};
for (const k in D) { if (k === 'ko') continue; sortie[k] = D[k]; if (k === 'fr') sortie.ko = ko; }
fs.writeFileSync(dataPath, JSON.stringify(sortie) + (brut.endsWith('\n') ? '\n' : ''));
console.log('ko     ' + Object.entries(ko).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(', ') + ' (data.json)');
