# ASHENVEIL
### Chapter I — The Drowned Belfry

A dark-fantasy 2D action-platformer built for the browser with Phaser 3.

> The Hollow Flame has gone out. Beneath the kingdom of Veyr, something has begun to answer the bells.

## Browser release

The project is configured for deployment to GitHub Pages from the `chapter-one-ready` branch using the GitHub Actions workflow in `.github/workflows/deploy-pages.yml`.

## Run locally

1. Install Node.js 22 LTS or newer.
2. Clone this repository.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local URL printed by Vite.

Use `npm run build` to create a production build in `dist/`.

## Controls

| Input | Action |
|---|---|
| A / D or ← / → | Move |
| Space / W / ↑ | Jump (jump buffering and coyote time supported) |
| J / Left mouse | Gravecut — quick sword slash |
| L | Cinderfall — slower, stronger strike that can break Oathbound guards |
| K / Shift | Ashen Dash — unlocked after the Bellkeeper |
| E | Talk, use the forge or activate a checkpoint |
| Esc | Pause / resume |
| R | Reset chapter from pause; retry after defeat |

## Chapter I content

- Five distinct regions: Broken Chapel, Ashen Village, Weeping Woods, Drowned Belfry and Bellkeeper's Crypt
- Opening scene with Mira and the mystery of Ash's mark
- Mira and Bram as interactable NPCs
- Hollowed Pilgrim enemies with patrol, pursuit, attack telegraph and recovery states
- Cinderling ambushers in the Weeping Woods and Drowned Belfry, with a pulsing wind-up and leaping strike
- Oathbound shield guardians in the Drowned Belfry: frontal light attacks are blocked, while Cinderfall heavy strikes break their guard and open a punish window
- Two persistent checkpoints
- Bellkeeper boss encounter with three escalating phases, armour-break transitions and travelling bell shockwaves in phases two and three
- Bell Shard reward, Ashen Dash unlock and Bram's Mourning Edge reforging
- Chapter completion scene after the crypt

Progress is stored in the browser's local storage. Use the pause menu's reset option to clear the chapter save.

## Project structure

```
assets/             Original SVG character art and Ash movement sprite sheet
src/entities/       Player, NPC, enemy and boss actors
src/scenes/         Chapter world and game scene
src/systems/        Dialogue and save systems
src/ui/             HUD and presentation
docs/               Development notes and production roadmap
index.html          Browser entry point
styles.css          Game shell and loading screen
```

## Art and licensing

The SVG artwork in `assets/` is original project artwork. Phaser is loaded from its public CDN in `index.html`; the game currently requires an internet connection for the Phaser runtime and web fonts. A self-contained offline release should vendor and pin those dependencies.

## Quality gate

The Vite production build has passed in GitHub Actions. The current eight-frame Ash sheet is a first-pass pose-variation prototype built from the existing drawing; it is not finished frame-by-frame character animation. A successful build does not replace a real browser playtest, combat tuning, visual inspection or accessibility review. Do not label the chapter release-ready until those checks pass.

## Next production pass

- Replace the current pose-variation prototype with genuinely redrawn frame-by-frame idle, run, jump, fall, dash and attack art
- Dedicated frame-by-frame animation sets for NPCs, Hollowed and Bellkeeper
- More enemy families and environmental hazards
- Forge menu, weapon upgrade feedback and additional progression rewards
- More authored set pieces, dialogue branches and lore
- Sound design, music, accessibility options and gamepad support
- Full browser playtest and balance pass
