// Compare data.json au fichier public du jeu, section par section.
// Usage : node verifier-data.mjs <data.json> <gamedata.json>
import { readFileSync } from 'node:fs';

const [fL, fR] = process.argv.slice(2);
const L = JSON.parse(readFileSync(fL, 'utf8'));
const R = JSON.parse(readFileSync(fR, 'utf8'));

let total = 0, ecarts = 0;
const lignes = [];

function verifier(section, attendu, obtenu, cle = '') {
  total++;
  const a = JSON.stringify(attendu), b = JSON.stringify(obtenu);
  if (a !== b) {
    ecarts++;
    lignes.push(`  ECART  ${section}${cle ? ' / ' + cle : ''}\n         jeu : ${a}\n         nous: ${b}`);
  }
}

function bloc(nom, fn) {
  const avant = ecarts, avantT = total;
  try { fn(); } catch (e) { ecarts++; lignes.push(`  ERREUR ${nom} : ${e.message}`); }
  const d = ecarts - avant, n = total - avantT;
  console.log(`${d === 0 ? 'OK  ' : 'DIFF'}  ${nom.padEnd(28)} ${n} controles${d ? `, ${d} ecart(s)` : ''}`);
}

bloc('meta.level_cap', () => verifier('meta', R.meta.level_cap, L.meta.level_cap));

bloc('table d XP', () => {
  verifier('xp/longueur', R.xp_table.length, L.xp.length);
  for (let i = 0; i < Math.min(R.xp_table.length, L.xp.length); i++)
    verifier('xp', R.xp_table[i], L.xp[i], 'niveau ' + (i + 1));
});

bloc('competences et taches', () => {
  verifier('skills/liste', Object.keys(R.skills).sort(), Object.keys(L.skills).sort());
  for (const [id, rs] of Object.entries(R.skills)) {
    const ls = L.skills[id];
    if (!ls) { verifier('skills', id, undefined, 'manquante'); continue; }
    verifier('skills.cat', rs.category, ls.cat, id);
    verifier('skills.nb_taches', rs.tasks.length, ls.tasks.length, id);
    rs.tasks.forEach((rt, i) => {
      const lt = ls.tasks[i] || {};
      verifier('tache', [rt.name, rt.level, rt.xp, rt.time_s], [lt.n, lt.l, lt.xp, lt.t], `${id}#${i + 1}`);
    });
  }
});

bloc('outils', () => {
  verifier('tools/nombre', R.tools.items.length, L.tools.length);
  R.tools.items.forEach((rt, i) => {
    const lt = L.tools[i] || {};
    verifier('outil', [rt.name, rt.skill, rt.tier_name, rt.use_level, rt.level, rt.speed_pct, rt.merge_copies, rt.gate ?? null],
      [lt.n, lt.sk, lt.tier, lt.ul, lt.lv, lt.sp, lt.mc, lt.gate ?? null], rt.name);
  });
});

bloc('equipement', () => {
  const items = R.equipment.items;
  const entrees = Array.isArray(items) ? items.map(o => [o.name, o]) : Object.entries(items);
  verifier('eq/nombre', entrees.length, Object.keys(L.eq).length);
  for (const [nom, ri] of entrees) {
    const li = L.eq[nom];
    if (!li) { verifier('eq', nom, undefined, 'manquant'); continue; }
    verifier('eq', [ri.slot, ri.style ?? null, ri.bonus ?? null, ri.wield_req ?? null, ri.speed_s ?? null, ri.damage_type ?? null],
      [li.slot, li.style ?? null, li.bonus ?? null, li.wield_req ?? null, li.speed_s ?? null, li.damage_type ?? null], nom);
  }
});

// Le jeu ne publie qu'un echantillon du bestiaire (monsters_sample), dans un autre
// ordre que le notre : on compare par nom, et les monstres en plus sont seulement signales.
bloc('monstres', () => {
  const parNom = new Map(L.monsters.map(m => [m.n, m]));
  for (const rm of R.monsters_sample) {
    const lm = parNom.get(rm.name);
    if (!lm) { verifier('monstre', rm.name, undefined, 'absent de data.json'); continue; }
    verifier('monstre', [rm.tier, rm.hp, rm.max_hit, rm.weakness ?? null],
      [lm.tier, lm.hp, lm.mh, lm.weak ?? null], rm.name);
    parNom.delete(rm.name);
  }
  if (parNom.size) console.log(`      (${parNom.size} monstres chez nous absents de l'echantillon du jeu : ${[...parNom.keys()].join(', ')})`);
});

bloc('boss', () => {
  verifier('bosses/nombre', R.bosses.list.length, L.bosses.length);
  R.bosses.list.forEach((rb, i) => {
    const lb = L.bosses[i] || {};
    verifier('boss', [rb.name, rb.family, rb.skill_req, rb.speed_s, rb.defense_level, rb.hp, rb.max_hit, rb.weakness ?? null, rb.xp_per_kill, rb.key_item ?? null],
      [lb.n, lb.fam, lb.req, lb.sp, lb.def, lb.hp, lb.mh, lb.weak ?? null, lb.xpk, lb.key ?? null], rb.name);
  });
});

bloc('nourriture', () => {
  verifier('food/nombre', Object.keys(R.food_heals).length, Object.keys(L.food).length);
  for (const [n, v] of Object.entries(R.food_heals)) verifier('food', v, L.food[n], n);
});

bloc('emplacements potions', () => verifier('potions', R.potions.groups, L.potSlots));

bloc('hall de clan', () => {
  verifier('hall/nombre', R.clans.hall_tiers.length, L.hall.length);
  R.clans.hall_tiers.forEach((rh, i) => {
    const lh = L.hall[i] || {};
    verifier('hall', [rh.name, rh.xp_pct], [lh.n, lh.xp], rh.name);
  });
  verifier('squad', R.clans.squad_bonus_pct, L.squad);
});

bloc('familiers', () => {
  verifier('pets.skill', R.pets.effects.skill.xp_pct, L.pets.skill?.xp_pct);
  verifier('pets.boss', R.pets.effects.boss.dmg_pct, L.pets.boss?.dmg_pct);
  verifier('pets.all', R.pets.effects.all?.xp_pct ?? null, L.pets.all?.xp_pct ?? null);
  // Familiers « boost all » (journaux, Wattle depuis 1.0.25) : +XP dans toutes les compétences.
  const rAll = R.cosmetics.catalog.filter(c => c.kind === 'pet' && c.boost === 'all').map(c => c.name).sort();
  const lAll = [...L.petList.filter(p => p.all).map(p => p.n), ...(L.event?.pet?.all ? [L.event.pet.n] : [])].sort();
  verifier('pets.all/liste', rAll, lAll);
});

bloc('affutage', () => {
  const H = R.enchanting_upgrades;
  verifier('hone', [H.max_plus, H.bonus_pct_per_plus, H.guard_pct_per_plus], [L.hone?.max, L.hone?.bonus, L.hone?.guard]);
});

bloc('homestead', () => {
  verifier('hs/nombre', R.homestead.rooms.length, L.hs.length);
  R.homestead.rooms.forEach((rr, i) => {
    const lr = L.hs[i] || {};
    verifier('homestead', [rr.id, rr.group, rr.name, rr.skill, rr.speed_pct, rr.cost_items, rr.requires ?? null],
      [lr.id, lr.g, lr.n, lr.sk, lr.sp, lr.cost, lr.req ?? null], rr.id);
  });
});

// Événement en cours (le premier de events hors _comment). Absent des deux côtés : rien à comparer.
bloc('evenement', () => {
  const ent = Object.entries(R.events || {}).find(([k]) => !k.startsWith('_'));
  if (!ent && !L.event) return;
  if (!ent || !L.event) { verifier('event', ent?.[0] ?? null, L.event?.id ?? null); return; }
  const [id, e] = ent, v = L.event;
  verifier('event', [id, e.name, e.currency, e.start_utc_ms, e.end_utc_ms, e.shop_close_utc_ms], [v.id, v.name, v.cur, v.start, v.end, v.shopClose]);
  verifier('event.rates', [e.rates.any_task_per_h, e.rates.flock_per_h], [v.rates?.task, v.rates?.flock]);
  verifier('event.flock', [e.flock.name, e.flock.of, e.flock.size, e.flock.regroup_s], [v.flock?.n, v.flock?.of, v.flock?.size, v.flock?.regroup]);
  verifier('event.pet', [e.pet.item, e.pet.chance, e.pet.ref_s, e.pet.min_total_level], [v.pet?.n, v.pet?.ch, v.pet?.ref, v.pet?.minTotal]);
  verifier('event.shop/nombre', e.shop.length, v.shop?.length);
  e.shop.forEach((s, i) => {
    const l = v.shop?.[i] || {};
    verifier('event.shop', [s.id, s.kind === 'tag' ? s.tag : s.item, s.price, s.limit, s.min_total_level ?? null],
      [l.id, l.n, l.price, l.limit, l.minTotal ?? null], s.id);
  });
  verifier('event.exchange', [e.exchange.item, e.exchange.price], [v.exchange?.n, v.exchange?.price]);
  verifier('event.clan', [e.clan_goal.turkeys_per_member, e.clan_goal.member_min_turkeys, e.clan_goal.tiers.map(t => [t.of_goal, t.clan_points, t.wishbones])],
    [v.clan?.perMember, v.clan?.minTurkeys, v.clan?.tiers?.map(t => [t.of, t.pts, t.wb])]);
});

console.log('');
console.log(`${total} controles, ${ecarts} ecart(s).`);
if (lignes.length) console.log('\n' + lignes.slice(0, 40).join('\n'));
if (lignes.length > 40) console.log(`\n… et ${lignes.length - 40} autre(s).`);
