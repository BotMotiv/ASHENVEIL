import { WorldScene } from "./scenes/WorldScene.js";

const config = {
  type: Phaser.AUTO,
  parent: "game",
  width: 1280,
  height: 720,
  backgroundColor: "#0b1017",
  render: {
    antialias: true,
    pixelArt: false,
    roundPixels: false,
    powerPreference: "high-performance"
  },
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: 1280,
    height: 720
  },
  physics: {
    default: "arcade",
    arcade: {
      gravity: { y: 1700 },
      debug: false
    }
  },
  scene: [WorldScene]
};

window.addEventListener("load", () => {
  const game = new Phaser.Game(config);
  window.__ASHENVEIL_GAME__ = game;
});
