import Phaser from "phaser";

// The entity and scene modules use Phaser as a shared global. Importing it
// here bundles the engine with the app instead of relying on a third-party CDN.
window.Phaser = Phaser;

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
  }
};

async function startGame() {
  try {
    const { WorldScene } = await import("./scenes/WorldScene.js");
    const game = new Phaser.Game({ ...config, scene: [WorldScene] });
    window.__ASHENVEIL_GAME__ = game;
  } catch (error) {
    console.error("ASHENVEIL failed to start:", error);
    const boot = document.getElementById("boot-message");
    if (boot) {
      boot.classList.remove("ready");
      boot.innerHTML = "THE HOLLOW FLAME FALTERS<span>Game startup failed. Open the browser console (F12) for details.</span>";
    }
  }
}

if (document.readyState === "complete") {
  startGame();
} else {
  window.addEventListener("load", startGame, { once: true });
}
