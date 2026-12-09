export class HUD {
  constructor(scene) {
    this.scene = scene;
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(100);
    this.graphics = scene.add.graphics();
    this.root.add(this.graphics);
    this.title = scene.add.text(28, 22, "THE BROKEN CHAPEL", {
      fontFamily: "Cinzel, serif", fontSize: "13px", color: "#e0d6c8", letterSpacing: 3
    });
    this.subtitle = scene.add.text(29, 43, "VEYR · THE LOWER KINGDOM", {
      fontFamily: "Inter, sans-serif", fontSize: "8px", color: "#92908c", letterSpacing: 2
    });
    this.root.add([this.title, this.subtitle]);
    this.health = [];
    for (let i = 0; i < 5; i++) {
      const heart = scene.add.graphics();
      this.health.push(heart);
      this.root.add(heart);
    }
    this.hint = scene.add.text(1248, 26, "J  ·  GRAVECUT     L  ·  CINDERFALL     K  ·  SEALED", {
      fontFamily: "Inter, sans-serif", fontSize: "9px", color: "#a9a39b", letterSpacing: 1
    }).setOrigin(1, 0);
    this.root.add(this.hint);
    this.status = scene.add.text(640, 650, "THE AIR TASTES OF COLD ASH.", {
      fontFamily: "Cinzel, serif", fontSize: "11px", color: "#c4b6a4", letterSpacing: 2
    }).setOrigin(0.5).setAlpha(0);
    this.root.add(this.status);
    this.updateHealth(5, 5);
  }

  updateHealth(current, max) {
    this.graphics.clear();
    this.graphics.fillStyle(0x090b10, 0.55);
    this.graphics.fillRoundedRect(25, 65, 172, 30, 5);
    this.graphics.lineStyle(1, 0x71655d, 0.7);
    this.graphics.strokeRoundedRect(25, 65, 172, 30, 5);
    this.health.forEach((g, i) => {
      g.clear();
      const x = 43 + i * 29;
      g.fillStyle(i < current ? 0xb86c58 : 0x39383a, i < current ? 0.95 : 0.8);
      g.lineStyle(1, i < current ? 0xe0a18a : 0x6b6260, 0.8);
      g.beginPath();
      g.moveTo(x, 82);
      g.lineTo(x - 7, 75);
      g.lineTo(x - 7, 71);
      g.lineTo(x - 3, 68);
      g.lineTo(x, 72);
      g.lineTo(x + 3, 68);
      g.lineTo(x + 7, 71);
      g.lineTo(x + 7, 75);
      g.closePath();
      g.fillPath();
      g.strokePath();
    });
  }

  announce(message) {
    this.status.setText(message).setAlpha(1);
    this.scene.tweens.killTweensOf(this.status);
    this.scene.tweens.add({ targets: this.status, alpha: 0, delay: 2100, duration: 900 });
  }

  destroy() { this.root.destroy(true); }
}
