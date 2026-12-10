// Remplit data.json → ko avec les noms coréens du client, à partir des noms français déjà présents.
// Usage : node tools/noms-coreens.mjs data.json "<jeu>/resources/data/locales"
//
// Chaque nom de D.fr est retrouvé dans french.json (même texte français et même texte anglais),
// puis la même clé est lue dans koreana.json. Les niveaux du hall viennent de hall.* directement.
// Le script échoue si un nom n'est pas retrouvé : rien n'est écrit dans ce cas.
import fs from 'node:fs';

const [, , dataPath, locDir] = process.argv;
if (!dataPath || !locDir) { console.error('Usage : node tools/noms-coreens.mjs data.json "<jeu>/resources/data/locales"'); process.exit(2); }
const lire = f => JSON.parse(fs.readFileSync(f, 'utf8'));
const aplatir = (o, p = '', r = {}) => { for (const k in o) { const v = o[k]; if (v && typeof v === 'object') aplatir(v, p + k + '.', r); else r[p + k] = v; } return r; };
const F = aplatir(lire(`${locDir}/french.json`)), E = aplatir(lire(`${locDir}/english.json`)), K = aplatir(lire(`${locDir}/koreana.json`));

const brut = fs.readFileSync(dataPath, 'utf8');
const D = JSON.parse(brut);
const norm = s => String(s).toLowerCase().replace(/[_\s]+/g, ' ').trim();
const parFr = {}, parEn = {};
for (const k in F) (parFr[F[k]] ||= []).push(k);
for (const k in E) (parEn[norm(E[k])] ||= []).push(k);
// Pour départager deux clés de même texte, on préfère la famille qui correspond à la section.
const famille = { names: /^(item|monster|boss|tag|site)\./, skill: /^skill\./, dmg: /^damage_type\./, tier: /^bosstier\./, diary: /^diary\./, rarity: /^(rarity|item_type)\./ };

const ko = {}, manquants = [];
for (const sec in D.fr) {
  ko[sec] = {};
  const re = famille[sec] || /./;
  for (const [en, fr] of Object.entries(D.fr[sec])) {
    const cand = [...(parFr[fr] || []), ...(parEn[norm(en)] || [])].filter(k => K[k]);
    const lesDeux = cand.filter(k => F[k] === fr && norm(E[k]) === norm(en));
    const cle = lesDeux.find(k => re.test(k)) || lesDeux[0]
      || cand.find(k => re.test(k) && norm(E[k]) === norm(en)) || cand.find(k => re.test(k) && F[k] === fr);
    if (cle) ko[sec][en] = K[cle]; else manquants.push(`${sec} : ${en} / ${fr}`);
  }
}
ko.hall = {};
for (const h of D.hall) {
  const v = K['hall.' + h.n.toLowerCase()];
  if (v) ko.hall[h.n] = v; else manquants.push(`hall : ${h.n}`);
}
if (manquants.length) { console.error(`${manquants.length} nom(s) introuvable(s) dans le client :\n` + manquants.join('\n')); process.exit(1); }

// ko juste après fr, le reste du fichier inchangé
const sortie = {};
for (const k in D) { if (k === 'ko') continue; sortie[k] = D[k]; if (k === 'fr') sortie.ko = ko; }
fs.writeFileSync(dataPath, JSON.stringify(sortie) + (brut.endsWith('\n') ? '\n' : ''));
console.log('ko :', Object.entries(ko).map(([k, v]) => `${k} ${Object.keys(v).length}`).join(', '));
