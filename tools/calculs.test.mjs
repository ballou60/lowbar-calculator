// Tests des formules du calculateur.
// Usage : node --test tools/calculs.test.mjs
// Le bloc <script id="calc"> de index.html est extrait tel quel et exécuté ici : on teste
// exactement le code que la page utilise, sans dépendance ni navigateur.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const racine = new URL('../', import.meta.url);
const html = readFileSync(new URL('index.html', racine), 'utf8');
const D = JSON.parse(readFileSync(new URL('data.json', racine), 'utf8'));

const bloc = html.match(/<script id="calc">([\s\S]*?)<\/script>/);
assert.ok(bloc, 'bloc <script id="calc"> introuvable dans index.html');
const makeCalc = new Function(`${bloc[1]}\nreturn makeCalc;`)();
const C = makeCalc(D);

const proche = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps, `${a} ≠ ${b}`);
const sansBonus = { xpPct: 0, potXp: 0, speedPct: 0, autoTool: null };

test('rythme d’XP : plein tarif, plancher, et linéaire entre les deux', () => {
  const p = D.pacing;
  assert.equal(C.pacing(1), 1);
  assert.equal(C.pacing(+p.full_rate_until_level), 1);
  assert.equal(C.pacing(+p.floor_from_level), +p.floor_factor);
  assert.equal(C.pacing(D.meta.level_cap), +p.floor_factor);
  const mid = Math.round((+p.full_rate_until_level + +p.floor_from_level) / 2);
  const v = C.pacing(mid);
  assert.ok(v < 1 && v > +p.floor_factor);
});

test('table d’XP : 120 niveaux strictement croissants', () => {
  assert.equal(D.xp.length, D.meta.level_cap);
  for (let i = 1; i < D.xp.length; i++) assert.ok(D.xp[i] > D.xp[i - 1], `niveau ${i + 1}`);
});

test('vitesse : un outil à +10 % raccourcit l’action de 10 %', () => {
  const task = D.skills.woodcutting.tasks[0];
  const r0 = C.rate(task, 1, sansBonus);
  const r1 = C.rate(task, 1, { ...sansBonus, speedPct: 10 });
  proche(r1.ts, r0.ts * 0.9);
  proche(r1.xph, r0.xph / 0.9, 1e-6);
});

test('vitesse : plafonnée à 95 % de réduction', () => {
  const task = D.skills.woodcutting.tasks[0];
  proche(C.rate(task, 1, { ...sansBonus, speedPct: 500 }).ts, task.t * 0.05);
});

test('outil auto : prend le meilleur outil débloqué au niveau', () => {
  const axes = D.tools.filter(t => t.sk === 'woodcutting');
  const best1 = Math.max(...axes.filter(t => t.ul <= 1).map(t => t.sp));
  assert.equal(C.autoToolSp('woodcutting', 1), best1);
  assert.ok(C.autoToolSp('woodcutting', D.meta.level_cap) >= best1);
});

test('outils : chaque modèle a cinq niveaux à vitesse croissante', () => {
  for (const base of new Set(D.tools.map(t => t.base))) {
    const lv = C.toolLevels(base);
    assert.deepEqual(lv.map(t => t.lv), [1, 2, 3, 4, 5], base);
    for (let i = 1; i < 5; i++) assert.ok(lv[i].sp > lv[i - 1].sp, `${base} Lv${i + 1}`);
  }
});

test('outils : hache en bronze, +1 % au Lv1 puis +0,25 % par niveau', () => {
  assert.deepEqual(C.toolLevels('Bronze axe').map(t => t.sp), [1, 1.25, 1.5, 1.75, 2]);
});

test('outils : copies Lv1 pour monter un outil', () => {
  const lv = C.toolLevels('Bronze axe');
  const total = 1 + lv.slice(0, 4).reduce((a, t) => a + t.mc, 0);
  assert.equal(C.lv1Copies('Bronze axe', 0, 5), total);
  assert.equal(C.lv1Copies('Bronze axe', 0, 1), 1);
  assert.equal(C.lv1Copies('Bronze axe', 2, 3), lv[1].mc);
  assert.equal(C.lv1Copies('Bronze axe', 3, 3), 0);
});

test('affûtage : +3 % de bonus par +, plafonné à +10', () => {
  assert.equal(C.honedBonus(100, 0), 100);
  proche(C.honedBonus(100, 1), 103);
  proche(C.honedBonus(80, 10), 104);
  proche(C.honedBonus(80, 15), 104);
  proche(C.honedBonus(80, -2), 80);
  proche(C.honedGuard(30, 5), 34.5);
});

test('combat : cas de référence du jeu, niv. 70 mêlée +80 → coup max 18', () => {
  // « lv70 melee +80 => … max hit 18 », note du fichier public sur l'équipement
  const mon = { def: 1, hp: 10, mh: 2, sp: 3 };
  const r = C.fight(70, mon, { bonus: 80, speed: 2.4, respMult: 1, guard: 0, potDmg: 0 });
  assert.equal(r.mh, 18);
});

test('combat : l’affûtage augmente la touche et ne baisse jamais l’XP/h', () => {
  const o = { speed: 2.4, respMult: 1, guard: 0, potDmg: 0 };
  for (const mon of D.monsters) {
    const a = C.fight(60, mon, { ...o, bonus: 44 });
    const b = C.fight(60, mon, { ...o, bonus: C.honedBonus(44, 10) });
    assert.ok(b.hc >= a.hc, mon.n);
    assert.ok(b.killS <= a.killS, mon.n);
  }
});

test('combat : la garde réduit la nourriture consommée', () => {
  const mon = D.monsters[D.monsters.length - 1];
  const o = { bonus: 10, speed: 2.4, respMult: 1, potDmg: 0 };
  const nu = C.fight(20, mon, { ...o, guard: 0 }).food;
  const arm = C.fight(20, mon, { ...o, guard: 50 }).food;
  assert.ok(arm <= nu);
});

test('fabrication : le stock passe avant la fabrication et retire l’amont', () => {
  const [n, p] = Object.entries(C.prod).find(([, p]) => p.t.in);
  const sans = C.expand([[n, 10]], 0, {});
  const avec = C.expand([[n, 10]], 0, { [n]: 4 });
  assert.equal(avec.fromStock[n], 4);
  assert.ok(Math.abs((avec.crafted[n] || 0) - 6) < 1e-9);
  assert.ok(avec.totalS < sans.totalS);
  const tout = C.expand([[n, 10]], 0, { [n]: 10 });
  assert.equal(tout.totalS, 0);
  assert.ok(p);
});

test('inventaire : quantités du jeu', () => {
  assert.equal(C.qteDe('1 234'), 1234);
  assert.equal(C.qteDe('1 234'), 1234);
  assert.equal(C.qteDe('12,5k'), 12500);
  assert.equal(C.qteDe('1.2M'), 1200000);
  assert.equal(C.qteDe('850'), 850);
  assert.equal(C.qteDe('abc'), null);
});

test('inventaire : lecture d’un texte collé', () => {
  const noms = { 'oak log': 'Oak log', 'bûche de chêne': 'Oak log', 'iron ore': 'Iron ore' };
  const match = s => noms[s.toLowerCase()];
  const r = C.parseTexte('Bûche de chêne x1 234\n• Iron ore : 850\n120 Oak log\nTruc inconnu 3', match);
  const oak = r.find(x => x.n === 'Oak log');
  assert.equal(oak.q, 1354);
  assert.equal(r.find(x => x.n === 'Iron ore').q, 850);
  assert.equal(r.filter(x => !x.n).length, 1);
});

test('inventaire : un texte copié du jeu en coréen est lu', () => {
  const match = s => ({ '참나무 원목': 'Oak log', '철광석': 'Iron ore' })[s];
  const r = C.parseTexte('참나무 원목 x1,234\n철광석: 850', match);
  assert.equal(r.find(x => x.n === 'Oak log').q, 1234);
  assert.equal(r.find(x => x.n === 'Iron ore').q, 850);
});

test('liens partageables : aller-retour sans perte, accents compris', () => {
  const o = { 'cb-lvl': '70', nom: 'Épée en acier', l: [{ n: 'Bronze axe', lv: 5 }] };
  const s = C.b64u.enc(o);
  assert.match(s, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(C.b64u.dec(s), o);
});

test('farm : sans changer de niveau, durée = actions × temps d’une action', () => {
  const task = D.skills.woodcutting.tasks[0];
  const r0 = C.rate(task, D.meta.level_cap, sansBonus);
  const r = C.farm(task, D.meta.level_cap, 0, sansBonus, { items: 100 });
  assert.equal(r.actions, Math.ceil(100 / (task.y || 1)));
  proche(r.secs, r.actions * r0.ts, 1e-6);
  proche(r.xp, r.actions * r0.xpa, 1e-6);
  assert.equal(r.L1, D.meta.level_cap);
});

test('farm : l’XP gagnée fait monter de niveau, comme Progression', () => {
  const task = D.skills.woodcutting.tasks[0];
  const r = C.farm(task, 1, 0, sansBonus, { items: 5000 });
  assert.ok(r.L1 > 1);
  assert.ok(D.xp[r.L1 - 1] <= r.xp && (r.L1 === D.meta.level_cap || r.xp < D.xp[r.L1]));
  proche(r.segs.reduce((a, s) => a + s.a, 0), r.actions);
  proche(r.segs.reduce((a, s) => a + s.s, 0), r.secs, 1e-6);
});

test('farm : en mode durée, seules les actions terminées comptent', () => {
  const task = D.skills.woodcutting.tasks[0];
  const r = C.farm(task, 50, 0, sansBonus, { secs: 3600 });
  const ts = C.rate(task, 50, sansBonus).ts;
  assert.ok(r.secs <= 3600 + 1e-6 && r.secs > 3600 - ts - 1e-6);
  assert.equal(C.farm(task, 50, 0, sansBonus, { secs: 0 }).actions, 0);
});

test('farm : une tâche de fabrication consomme ses ingrédients', () => {
  const sk = Object.keys(D.skills).find(s => D.skills[s].tasks.some(t => t.in));
  const task = D.skills[sk].tasks.find(t => t.in);
  const r = C.farm(task, D.meta.level_cap, 0, sansBonus, { items: 10 });
  for (const [n, q] of Object.entries(task.in)) proche(r.inputs[n], q * r.actions);
});

test('festin : 24 h de tâches sur tout l’événement = taux × durée', () => {
  const E = D.event, h = (E.end - E.start) / 3600000;
  const r = C.feast({ now: E.start, have: 0, hTask: 24, hFlock: 0, tiers: 0 });
  assert.equal(r.earned, Math.floor(E.rates.task * h));
  assert.equal(r.total, r.earned);
  assert.equal(r.petP, 0);
});

test('festin : la Bande remplace la tâche, jamais plus de 24 h par jour', () => {
  const E = D.event, h = (E.end - E.start) / 3600000;
  const r = C.feast({ now: E.start, have: 0, hTask: 24, hFlock: 24, tiers: 0 });
  assert.equal(r.perDay, 24 * E.rates.flock);
  assert.equal(r.earned, Math.floor(E.rates.flock * h));
  assert.ok(r.petP > 0 && r.petP < 1);
});

test('festin : paliers de clan et date d’achat', () => {
  const E = D.event, now = E.start + 86400000;
  const r = C.feast({ now, have: 100, hTask: 24, hFlock: 0, tiers: 2 });
  assert.equal(r.clan, E.clan.tiers[0].wb + E.clan.tiers[1].wb);
  assert.equal(r.when(50), now);
  proche(r.when(100 + 24 * E.rates.task), now + 86400000, 1e-3);
  assert.equal(r.when(1e9), null);
  assert.equal(C.feast({ now: E.end + 1, have: 0, hTask: 24, hFlock: 0, tiers: 0 }).earned, 0);
});
