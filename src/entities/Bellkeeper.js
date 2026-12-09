export class Bellkeeper extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "bellkeeper");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(24);
    this.setScale(1.2);
    this.setSize(74, 116);
    this.setOffset(35, 34);
    this.body.setCollideWorldBounds(true);
    this.maxHealth = 18;
    this.health = 18;
    this.phase = 1;
    this.lastPhase = 1;
    this.state = "dormant";
    this.stateUntil = 0;
    this.direction = -1;
    this.attackCooldown = 0;
    this.dead = false;
    this.tell = scene.add.graphics().setDepth(28);
    this.healthBar = scene.add.graphics().setScrollFactor(0).setDepth(150);
    this.label = scene.add.text(640, 92, "THE BELLKEEPER", {
      fontFamily: "Cinzel, serif", fontSize: "14px", color: "#d9c7b2", letterSpacing: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(151).setAlpha(0);
  }

  awaken() {
    if (this.state !== "dormant") return;
    this.state = "stalk";
    this.label.setAlpha(1);
    this.scene.hud.announce("THE BELLS BEGIN TO MOVE.");
    this.scene.cameras.main.shake(450, 0.008);
  }

  update(time, player) {
    if (this.dead || this.state === "dormant" || !this.active) return;
    this.phase = this.health <= 6 ? 3 : this.health <= 12 ? 2 : 1;
    if (this.phase !== this.lastPhase) {
      this.lastPhase = this.phase;
      this.setTint(this.phase === 3 ? 0xffb18d : 0xe7c7a8);
      this.scene.time.delayedCall(260, () => {
        if (this.active) this.clearTint();
      });
      this.scene.hud.announce(this.phase === 2
        ? "THE BELLKEEPER'S ARMOUR BEGINS TO SPLIT."
        : "THE HOLLOW THING BREAKS FREE.");
      this.scene.cameras.main.shake(320, this.phase === 3 ? 0.009 : 0.006);
      this.scene.spawnDust(this.x, this.y - 28, 28, 0xc18a64);
    }
    this.direction = player.x < this.x ? -1 : 1;
    this.setFlipX(this.direction < 0);
    this.tell.clear();
    if (this.state === "stalk") {
      const distance = Math.abs(player.x - this.x);
      if (distance > 112) this.setVelocityX(this.direction * (this.phase === 3 ? 125 : 82));
      else {
        this.setVelocityX(0);
        this.state = "windup";
        this.stateUntil = time + (this.phase === 3 ? 420 : 680);
      }
    } else if (this.state === "windup") {
      this.setVelocityX(0);
      this.tell.lineStyle(5, 0xb85c4c, 0.8);
      this.tell.strokeCircle(this.x, this.y - 28, 65 + Math.sin(time / 55) * 5);
      if (time >= this.stateUntil) {
        this.state = "strike";
        const distance = Math.abs(player.x - this.x);
        if (this.phase === 1) {
          this.stateUntil = time + 230;
          if (distance < 190 && Math.abs(player.y - this.y) < 100) {
            player.takeDamage(1, this.x, time);
            player.setVelocityX(this.direction * -340);
          }
        } else {
          this.stateUntil = time + 310;
          this.scene.spawnBellWave(this.x, this.direction, this.phase === 3);
          this.setVelocityX(this.direction * 105);
        }
        this.scene.cameras.main.shake(170, 0.006);
        this.scene.spawnDust(this.x, this.y, 18, 0xb68a69);
      }
    } else if (this.state === "strike") {
      if (this.phase === 1) this.setVelocityX(this.direction * 190);
      else this.setVelocityX(this.direction * 105);
      if (time >= this.stateUntil) {
        this.state = "recover";
        this.stateUntil = time + 540;
        this.setVelocityX(0);
      }
    } else if (this.state === "recover") {
      this.setVelocityX(0);
      if (time >= this.stateUntil) this.state = "stalk";
    }
    this.rotation = this.state === "windup" ? Math.sin(time / 35) * 0.055 : Math.sin(time / 230) * 0.018;
    this.drawHealth();
  }

  drawHealth() {
    this.healthBar.clear();
    this.healthBar.fillStyle(0x08090d, 0.82);
    this.healthBar.fillRoundedRect(390, 118, 500, 10, 4);
    this.healthBar.fillStyle(this.phase === 3 ? 0xc06a4e : 0x9b7762, 1);
    this.healthBar.fillRoundedRect(390, 118, 500 * (this.health / this.maxHealth), 10, 4);
    this.healthBar.lineStyle(1, 0x756357, 0.8);
    this.healthBar.strokeRoundedRect(390, 118, 500, 10, 4);
  }

  takeDamage(amount, knockback) {
    if (this.dead || this.state === "dormant" || this.state === "strike") return;
    this.health = Math.max(0, this.health - amount);
    this.setVelocityX(knockback * 140);
    this.setTint(0xffd9b8);
    this.scene.time.delayedCall(90, () => this.active && this.clearTint());
    this.scene.spawnDust(this.x, this.y - 30, 10, 0xd3b08b);
    if (this.health <= 0) this.defeat();
  }

  defeat() {
    this.dead = true;
    this.state = "dead";
    this.setVelocity(0, 0);
    this.scene.physics.world.disable(this);
    this.scene.cameras.main.shake(700, 0.012);
    this.scene.spawnDust(this.x, this.y, 44, 0xc18a64);
    this.scene.tweens.add({
      targets: this, alpha: 0, scale: 1.8, duration: 1400,
      onComplete: () => {
        const scene = this.scene;
        this.destroy();
        scene.onBellkeeperDefeated();
      }
    });
  }

  destroy(fromScene) {
    this.tell?.destroy();
    this.healthBar?.destroy();
    this.label?.destroy();
    super.destroy(fromScene);
  }
}
