import { defineConfig } from "vite";

// Relative asset URLs let the game run both at the domain root and under
// GitHub Pages' /ASHENVEIL/ project path.
export default defineConfig({
  base: "./"
});
