*[Français](MAINTENANCE.md) · **English***

# Maintenance

Everything needed to keep the project running. Players don't need this page — the
[README](README.en.md) is for them.

## The files

| File | Role |
|---|---|
| `index.html` | The whole page: HTML, CSS and JavaScript in a single file. |
| `data.json` | Game data, taken from `https://lowbar.westgames.no/gamedata` and the French client's names. |
| `tools/verifier-data.mjs` | Cross-checks `data.json` against the game's public data file. |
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

**Any `git push` to `main` that touches `index.html` or `data.json` republishes the site in
about a minute.** Nothing else to do. The workflow is [deploy.yml](.github/workflows/deploy.yml);
it refuses to publish when `data.json` is unreadable, which keeps a broken site from going live.

To republish without changing anything: **Actions** tab → *Publier sur GitHub Pages* →
**Run workflow**.

## Updating after a game patch

`data.json` reflects the game as of 2026-12-05 (game 1.0.21, public `gamedata` file 0.2-data).

Careful: the public file's version (`0.2-data`) is a balance version, not the client's. The
game can go from 1.0.19 to 1.0.21 without that file changing by a single byte — which is
exactly what happened in December 2026.

### 1. You get told automatically

Every day at 06:17 UTC, [surveiller-gamedata.yml](.github/workflows/surveiller-gamedata.yml)
compares the public file to the fingerprint in `tools/gamedata.stamp.json`. If it changed, an
issue is opened (only one at a time) and the new fingerprint is recorded. That workflow never
touches `data.json`.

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
monsters, bosses, food, homestead, clan — and prints every mismatch.

Monsters are matched **by name**: the game publishes only a 12-monster sample, and the five we
have on top of it (Drowned Knight, Hollow Colossus, Basilisk, Kraken, Stone Giant) are merely
reported, not counted as errors. Those five can't be checked against any public source.

### 3. Regenerate and publish

1. Ask Claude to regenerate `data.json` from `https://lowbar.westgames.no/gamedata` and the
   client's `resources/data/locales/french.json`.
2. Re-run the check from step 2.
3. `git add data.json && git commit -m "Game data <version>" && git push`
   → the site republishes itself.
4. For the Windows app: `cd desktop` then `.\build.ps1`.

## Inventory import

Two routes, in the *Inventory* panel:

**From text** (`#inv-txt`) — works everywhere, offline included. `parseTexte()` reads three
shapes per line: `name <separator> quantity`, `quantity name`, and a bare name meaning 1.
`qteDe()` accepts the game's thousands separators (`1 234`, `1,234`, `1.234`) and its short
forms (`12.5k`, `3M`). Names are matched through `byNorm`, which holds the English keys **and**
the French names, normalised without accents or punctuation; an unrecognised line is kept with
a dropdown to fix by hand. Duplicates are summed.

**From screenshots** (`#inv-ai`) — sends the images to Claude, which only works on claude.ai.
Everywhere else that block shows a message instead; the code tests `window.claude?.use?.('sample')`
and falls back when the call fails. Text import stays available.
