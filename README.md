# ASHENVEIL
### Chapter I — The Drowned Belfry

A dark-fantasy 2D action-platformer built for the browser with Phaser 3.

> The Hollow Flame has gone out. Beneath the kingdom of Veyr, something has begun to answer the bells.

## Run locally
No build step is required for this first browser milestone. Serve the repository root with any static HTTP server (ES modules and SVG assets should be served over HTTP, not opened as file://).

Examples:
- VS Code: install the free Live Server extension, then open `index.html`.
- Node.js: `npx http-server .`
- Python: `python -m http.server 8080`

Open the local URL shown by the server.

## Controls
| Input | Action |
|---|---|
| A / D or ← / → | Move |
| Space / W / ↑ | Jump |
| J / Left mouse | Gravecut (sword attack) |
| K / Shift | Ashen Dash |
| Esc | Pause / resume |

## Current milestone
- Phaser 3 browser runtime and responsive scaling
- Player movement, jump, dash, attack and invulnerability frames
- Enemy pursuit, contact damage, health and defeat
- Camera-follow exploration space with layered SVG scenery
- HUD, pause state, checkpoint-style restart after defeat

## Project structure
```
assets/             Original SVG game art
src/entities/       Player and enemy actors
src/scenes/         Phaser scenes and world setup
src/ui/             HUD and presentation
index.html          Browser entry point
styles.css          Game shell and loading screen
```

## Art and licensing
The initial art in `assets/` is original project artwork authored for ASHENVEIL. Phaser is loaded from its public CDN for this prototype; Phaser is an open-source framework. Before release, pin and vendor the runtime if an offline/self-contained build is required.

## Development principles
- Keep gameplay systems modular and testable.
- Prefer original assets or assets with clearly compatible licenses.
- Never treat generated or placeholder art as final production art.
- Verify gameplay in an actual browser before calling a milestone complete.

## Roadmap
1. **Foundation** — playable movement/combat test area (current).
2. **The Broken Chapel** — opening sequence, dialogue, checkpoint and first encounter.
3. **Ashen Village** — NPCs, shops, lore and first branching paths.
4. **Weeping Woods** — traversal challenge and enemy variety.
5. **The Drowned Belfry** — Bellkeeper boss and Ashen Dash unlock.
6. **Bellkeeper's Crypt** — chapter finale and revelation.

