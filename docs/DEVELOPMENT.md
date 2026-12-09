# Development workflow

## Local setup
1. Install Node.js LTS.
2. Clone the repository.
3. Run `npm install`.
4. Run `npm run dev`.
5. Open the local address printed by Vite.

The current Phaser runtime is loaded from the Phaser CDN in `index.html`. The Vite server serves the ES modules and local SVG artwork.

## Milestone quality gates
A milestone is not complete merely because source files exist. Before marking a milestone complete:
- Run a production build (`npm run build`).
- Launch the game in a real browser.
- Verify keyboard and mouse input.
- Verify collisions, camera bounds, death/restart and pause.
- Check the game at desktop and narrow viewport sizes.
- Record known defects and the exact test environment.

## Art pipeline
- Keep source artwork editable (SVG or layered source) where practical.
- Keep each character's silhouette readable at gameplay scale.
- Create animation states as coherent frames, not unrelated static poses.
- Keep source provenance and license information alongside third-party assets.
- Do not promote concept or placeholder art to final art without review.

## Current known limitations
- The current chapter foundation is a combat sandbox, not the complete narrative chapter.
- Ash and the Hollowed use static vector sprites; dedicated frame-by-frame animation is still required.
- Enemy combat is currently proximity-based and needs telegraphed attack states.
- The Bellkeeper boss, dialogue, NPCs, inventory, checkpoints and traversal upgrades are not implemented yet.
- Browser verification has not yet been performed in this environment.
