*[Français](README.md) · **English***

# Lowbar Legends Calculator

### → **[Open the calculator](https://ballou60.github.io/lowbar-calculator/)**

An unofficial calculator for **Lowbar Legends**. Nothing to install, no account to create:
open the link and use it.

**In all 30 of the game's languages.** Pick yours from the list in the top bar; the choice is remembered.
The page opens in your browser's language by default. Item, skill and monster names are the game's own;
the rest of the text is translated for the calculator.

## What it works out

- **Progression** — how long and how many actions it takes to get from one level to another,
  in any skill, counting your tool, potion, homestead, clan hall and pet.
- **Tasks** — which task gives the most XP per hour at your level, and what the next level unlocks.
- **Farm** — pick a resource and either a quantity (1,000 logs, 5,000 bars…) or an amount of play
  time. You get the time it takes or the amount you end up with, the XP earned, the levels gained
  on the way, and the ingredients you need compared with your stock.
- **Winter Feast** — shown only while the event runs. Your Wishbones when the hunt ends, from your
  daily task and Turkey Flock hours, the date each shop item becomes affordable, your basket, and
  the Supply Chests your leftovers will turn into.
- **Combat** — the best target for your gear, with hit chance, kills per hour, XP/h and drops.
  Monsters and bosses. Every piece takes its honing level (+0 to +10), and you can compare your
  weapon with another one, monster by monster.
- **Crafting** — list what you want to make and it walks the whole chain back to tell you what to
  gather. One button adds all five tools of a tier at once.
- **Tools** — the full cost of taking a tool from the level you have to the level you want, with
  or without the chain from Bronze.
- **XP table** — total XP for every level up to 120.
- **Items** — every item in the game by level, with pets and their bonus.
- **Inventory** — paste your bag's list (or drop a `.txt` file) and your stock fills itself in:
  the game's own quantity formats are read as they are (`x1 234`, `: 850`, `12.5k`), and item names
  in English, French, Korean or the language on screen all work.

## My character

The **My character** button opens your sheet: your level in every skill and the tool you own,
with its upgrade level (for instance *Bronze axe Lv2, +1.25%*). Fill it in once and every tab
uses it; changing a level in a tab updates the sheet too. The Tools tab starts from your tool
to suggest the next step.

## Sharing a calculation

The **Share** button copies a link that reopens the current tab with your settings. Whoever
opens it sees your calculation without losing theirs: their own settings come back as soon as
they reload, and are only replaced if they change something.

## Your data stays with you

Your stock and settings are kept in your browser (`localStorage`). Nothing is sent to a
server, there is no account, and nobody else sees what you type. To move it to another device
(or to the Windows app), open **My character** → **Save my data**: you get a `.json` file to
load on the other side with **Load a backup**.

## Offline

Once opened, the site also works without a connection. On a phone, or in Chrome and Edge, you
can install it like an app (“Add to Home screen”, or the install icon in the address bar).

## Game version

Up to date for game **1.0.26** (checked 2027-01-02). The values come from the game's public
data file. A daily check flags any change to that file, and fixes go live straight after.

## Windows app

The calculator also exists as a standalone Windows app: a single `.exe`, no installation, and
it works **offline**. It is built from [desktop/](desktop/) — see
[desktop/README.en.md](desktop/README.en.md).

## Found a bug, a wrong number, or have an idea?

Open an [issue](https://github.com/ballou60/lowbar-calculator/issues). If a figure looks wrong,
say which one and what you see in game — that helps most.

## License

**Copyright © 2026 ballou60. All rights reserved.** The calculator is yours to use, online or
in the Windows app, as much as you like. Copying it, republishing it elsewhere, modifying it
or embedding it in something else needs my prior permission — open an
[issue](https://github.com/ballou60/lowbar-calculator/issues) to ask. The details are in
[LICENSE.md](LICENSE.md).

The repository is public so the calculator stays readable and verifiable — public does not
mean free to reuse.

## Credits

Lowbar Legends and its data belong to its developer ([westgames.no](https://westgames.no)).
This calculator is a fan project with no connection to the studio.

---

Want to change the calculator or update the data? See [MAINTENANCE.en.md](MAINTENANCE.en.md).
