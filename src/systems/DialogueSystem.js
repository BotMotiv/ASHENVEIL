export class DialogueSystem {
  constructor(scene) {
    this.scene = scene;
    this.active = false;
    this.lines = [];
    this.index = 0;
    this.charIndex = 0;
    this.lastAdvance = 0;
    this.root = scene.add.container(0, 0).setScrollFactor(0).setDepth(180).setVisible(false);
    this.panel = scene.add.graphics();
    this.name = scene.add.text(58, 520, "", {
      fontFamily: "Cinzel, serif", fontSize: "14px", color: "#d9b99c", letterSpacing: 3
    });
    this.body = scene.add.text(58, 550, "", {
      fontFamily: "Inter, sans-serif", fontSize: "17px", color: "#e5e0d7",
      lineSpacing: 9, wordWrap: { width: 1120 }, maxLines: 3
    });
    this.prompt = scene.add.text(1220, 655, "E / SPACE  ·  CONTINUE", {
      fontFamily: "Inter, sans-serif", fontSize: "10px", color: "#9c8e81", letterSpacing: 2
    }).setOrigin(1, 0);
    this.root.add([this.panel, this.name, this.body, this.prompt]);
  }

  start(lines) {
    if (this.active || !lines?.length) return;
    this.lines = lines;
    this.index = 0;
    this.active = true;
    this.root.setVisible(true);
    this.scene.player.setVelocity(0, this.scene.player.body.velocity.y);
    this.scene.physics.world.isPaused = true;
    this.renderLine();
  }

  renderLine() {
    const line = this.lines[this.index];
    this.charIndex = 0;
    this.name.setText(line.name.toUpperCase());
    this.body.setText("");
    this.panel.clear();
    this.panel.fillStyle(0x080a0f, 0.94);
    this.panel.fillRoundedRect(30, 500, 1220, 190, 8);
    this.panel.lineStyle(1, 0x66584f, 0.95);
    this.panel.strokeRoundedRect(30, 500, 1220, 190, 8);
    this.panel.lineStyle(2, 0xb0785c, 0.75);
    this.panel.lineBetween(50, 514, 1228, 514);
    this.prompt.setText("E / SPACE  ·  CONTINUE");
  }

  update(time, delta) {
    if (!this.active) return;
    const line = this.lines[this.index];
    this.charIndex = Math.min(line.text.length, this.charIndex + Math.max(1, Math.floor(delta * 0.055)));
    this.body.setText(line.text.slice(0, this.charIndex));
    const key = this.scene.keys.interact;
    const space = this.scene.keys.space;
    if (Phaser.Input.Keyboard.JustDown(key) || Phaser.Input.Keyboard.JustDown(space)) {
      if (this.charIndex < line.text.length) {
        this.charIndex = line.text.length;
        this.body.setText(line.text);
      } else {
        this.index++;
        if (this.index >= this.lines.length) this.close();
        else this.renderLine();
      }
    }
  }

  close() {
    this.active = false;
    this.root.setVisible(false);
    this.scene.physics.world.isPaused = false;
    this.scene.hud.announce("THE SILENCE RETURNS.");
  }

  destroy() { this.root.destroy(true); }
}
