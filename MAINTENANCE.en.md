*[Français](MAINTENANCE.md) · **English***

# Maintenance

Everything needed to keep the project running. Players don't need this page — the
[README](README.en.md) is for them.

## The files

| File | Role |
|---|---|
| `index.html` | The whole page: HTML, CSS and JavaScript in a single file. The formulas live in the `<script id="calc">` block (`makeCalc`), with no DOM. |
| `data.json` | Game data, taken from `https://lowbar.westgames.no/gamedata` and the client's French and Korean names (`fr`, `ko`). |
| `i18n/<code>.json` | One of the game's languages besides French, English and Korean: page text (`ui`), tool tiers (`paliers`) and game names (`names`). Loaded only for the chosen language. |
| `tools/noms-client.mjs` | Fills the game names in every language (`ko` in `data.json`, `names` in `i18n/`) from `fr` and the client's translations. |
| `tools/verifier-i18n.mjs` | Checks the `i18n/` files against the text in `index.html`. |
| `tools/verifier-data.mjs` | Cross-checks `data.json` against the game's public data file. |
| `tools/calculs.test.mjs` | Formula tests: pulls the `calc` block out of `index.html` and runs it under Node. |
| `sw.js`, `manifest.webmanifest`, `icon-*.png` | Installable, offline site. Rebuild the icons with `tools/icones-web.ps1`. |
| `tools/gamedata.stamp.json` | Fingerprint of the public file at the last check. |
| `desktop/` | The standalone Windows app. See [desktop/README.en.md](desktop/README.en.md). |
| `.github/workflows/` | Site publishing and data monitoring. |

## Running it locally

The page loads `data.json` with `fetch`. Double-clicking `index.html` opens it over `file://`,
which the browser blocks, so you need a small local server.

- **VS Code**: install the **Live Server** extension (Ritwick Dey), then right-click
  `index.html` → **Open with Live Server**.
- **Terminal**: `npx serve .` or `python -m http.server` in this folder.

## Publishing the site

The site runs on GitHub Pages: **https://ballou60.github.io/lowbar-calculator/**

**Any `git push` to `main` that touches `index.html`, `data.json` or the installable-site files
republishes the site in about a minute.** Nothing else to do. The workflow is
[deploy.yml](.github/workflows/deploy.yml); it refuses to publish when a formula test fails or
`data.json` is unreadable, which keeps a broken site from going live.

The service worker (`sw.js`) serves the page and `data.json` **network first**, so an update
reaches visitors on their next visit with no change to `sw.js`. Only bump `VERSION` to clear
visitors' caches. It is registered on `github.io` and `localhost` only; the Windows app already
bundles everything and does without it.

## Tests

```powershell
node --test tools/calculs.test.mjs
```

No dependency, no browser: the test reads the `<script id="calc">` block from `index.html` and
runs it against the real `data.json`. It covers XP pacing, tool speed, the copies needed to
level a tool, farming (quantity or time), Winter Feast Wishbones, honing, combat (including the public file's reference case: lv. 70 melee +80 →
max hit 18), the crafting chain with stock, text import and shareable links. A formula that
decides a displayed number belongs in that block, with its test.

To republish without changing anything: **Actions** tab → *Publier sur GitHub Pages* →
**Run workflow**.

## Updating after a game patch

`data.json` reflects the game as of 2027-01-02 (game 1.0.26, public `gamedata` file 0.2-data).

Careful: the public file's version (`0.2-data`) is a balance version, not the client's. The
game can go from 1.0.19 to 1.0.21 without that file changing by a single byte — which is
exactly what happened in December 2026.

### 1. You get told automatically

Every day at 06:17 UTC, [surveiller-gamedata.yml](.github/workflows/surveiller-gamedata.yml)
compares the public file to the fingerprint in `tools/gamedata.stamp.json`. If it changed, an
issue is opened (only one at a time). That workflow never touches the repository: your update
commit records the new fingerprint (step 3). Until it is up to date, the issue reopens the next
day if you close it.

The game's patch notes live on its Steam page:

```powershell
curl -s "https://api.steampowered.com/ISteamNews/GetNewsForApp/v2/?appid=5011370&count=5&maxlength=0&format=json"
```

### 2. Check `data.json`

```powershell
curl -s https://lowbar.westgames.no/gamedata -o gamedata.json
node tools/verifier-data.mjs data.json gamedata.json
```

The script cross-checks over a thousand values — XP table, every skill's tasks, tools, gear,
monsters, bosses, food, homestead (prerequisites included), clan, the running event — and prints
every mismatch.

**Events.** `data.json` copies the public file's event (`events`) into `event`: dates, rates, shop,
clan tiers. The *Feast* tab only shows between the event's start and its shop closing; for the
next event, regenerate `event` and check its texts.

Monsters are matched **by name**: the game publishes only a 12-monster sample, and the five we
have on top of it (Drowned Knight, Hollow Colossus, Basilisk, Kraken, Stone Giant) are merely
reported, not counted as errors. Those five can't be checked against any public source.

### 3. Regenerate and publish

1. Ask Claude to regenerate `data.json` from `https://lowbar.westgames.no/gamedata` and the
   client's `resources/data/locales/french.json`. Keep the `hone` key (honing: `max`,
   `bonus`, `guard`), taken from `enchanting_upgrades`: the check verifies it.
   Then regenerate the game names in every language (`ko` in `data.json`, `names` in `i18n/`):
   `node tools/noms-client.mjs data.json "<game folder>/resources/data/locales"`.
   The script stops without writing anything if a French name has no match in the client.
   The footer's check date and game version are the `RELEVE` and `JEU` constants in
   `index.html`; translations only hold `{d}` and `{v}`, nothing else to change.
2. Re-run the check from step 2.
3. Record the new fingerprint:
   `node .github/scripts/comparer-gamedata.mjs gamedata.json tools/gamedata.stamp.json`,
   then `git add data.json tools/gamedata.stamp.json && git commit -m "Game data <version>" && git push`
   → the site republishes itself.
4. For the Windows app: `cd desktop` then `.\build.ps1`.

## Languages

The page speaks the client's 30 languages. French is the source: every text is written in French
in the code. English (`DICT`) and Korean (`KO`) live in `index.html`; the other 27 languages are in
`i18n/<code>.json`, which the page loads only for the chosen language (`LANGS` holds the list, the
display name and the number format). A text missing from a language shows in English.

- **Game names** (items, skills, monsters…): taken from the client by `tools/noms-client.mjs`.
- **Page text** (`ui`) and **tool tiers** (`paliers`): translated for the calculator using the
  client's terms. No native speaker has reviewed them.
- **New text**: add it to `DICT` and `KO` as usual, then ask Claude to add it to the 27 `i18n/`
  files. `node tools/verifier-i18n.mjs` lists missing texts (a warning) and rejects an unknown key,
  or a `{placeholder}` or tag that differs from the English (an error that stops publishing).

## Inventory import

Two routes, in the *Inventory* panel:

**From text** (`#inv-txt`) — works everywhere, offline included. `parseTexte()` (in
`makeCalc`) reads three
shapes per line: `name <separator> quantity`, `quantity name`, and a bare name meaning 1.
`qteDe()` accepts the game's thousands separators (`1 234`, `1,234`, `1.234`) and its short
forms (`12.5k`, `3M`). Names are matched through `byNorm`, which holds the English keys, the
French and Korean names **and** those of the language on screen, normalised without accents or punctuation; an unrecognised line is kept with
a dropdown to fix by hand. Duplicates are summed.

**From screenshots** (`#inv-ai`) — sends the images to Claude, which only works on claude.ai.
Everywhere else that block shows a message instead; the code tests `window.claude?.use?.('sample')`
and falls back when the call fails. Text import stays available.

## Character sheet, links and backup

- **Sheet**: `llc.perso` = `{ lv: { skill: level }, tool: { skill: tool name } }`. Tabs read
  the level with `fillLv()` and write it with `setLv()`; every change fires the `llc-perso`
  event, which the tabs listen to in order to refresh.
- **Links**: `#tab?d=…`, the form state as base64url-encoded JSON. Only the target tab's keys
  are taken (`PANES`), never the stock or the sheet. They stay in memory (`SHARED`) until the
  user's first edit.
- **Backup**: a `{ app: "lowbar-calculator", format: 1, data }` file holding every `llc.*` key
  from `localStorage`. Loading one replaces everything, after a confirmation.
