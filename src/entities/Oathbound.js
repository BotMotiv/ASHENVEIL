export class Oathbound extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, patrolMin, patrolMax) {
    super(scene, x, y, "oathbound");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(18);
    this.setScale(0.92);
    this.setSize(46, 78);
    this.setOffset(17, 27);
    this.body.setCollideWorldBounds(true);
    this.maxHealth = 5;
    this.health = 5;
    this.patrolMin = patrolMin;
    this.patrolMax = patrolMax;
    this.direction = -1;
    this.speed = 43;
    this.state = "guard";
    this.stateUntil = 0;
    this.flashUntil = 0;
    this.guardBrokenUntil = 0;
    this.attackCooldownUntil = 0;
    this.dead = false;
    this.tell = scene.add.graphics().setDepth(19);
    this.shieldFx = scene.add.graphics().setDepth(18);
  }

  update(time, player) {
    if (!this.active || this.dead) return;
    const dx = player.x - this.x;
    const distance = Math.abs(dx);
    const vertical = Math.abs(player.y - this.y);
    if (distance < 360 && vertical < 115) this.direction = dx < 0 ? -1 : 1;
    this.setFlipX(this.direction < 0);

    if (time < this.flashUntil) this.setTint(0xffd4aa);
    else this.clearTint();

    if (time < this.guardBrokenUntil) {
      this.state = "stagger";
      this.setVelocityX(0);
      this.drawBrokenGuard(time);
      if (time >= this.stateUntil) this.state = "recover";
    } else if (this.state === "windup") {
      this.setVelocityX(0);
      this.drawAttackTell(time);
      if (time >= this.stateUntil) {
        this.state = "recover";
        this.stateUntil = time + 720;
        this.attackCooldownUntil = time + 1450;
        if (distance < 112 && vertical < 95) {
          player.takeDamage(1, this.x, time);
          player.setVelocityX(this.direction * 300);
        }
        this.scene.spawnDust(this.x + this.direction * 36, this.y + 12, 10, 0x9d755b);
      }
    } else if (this.state === "recover") {
      this.setVelocityX(0);
      this.tell.clear();
      if (time >= this.stateUntil) this.state = "guard";
    } else if (distance < 150 && vertical < 105 && time >= this.attackCooldownUntil) {
      this.state = "windup";
      this.stateUntil = time + 680;
      this.setVelocityX(0);
      this.tell.clear();
    } else {
      if (distance < 360 && vertical < 115) {
        this.state = "advance";
        this.setVelocityX(this.direction * this.speed * (distance > 145 ? 1.25 : 0.35));
      } else {
        this.state = "guard";
        if (this.x < this.patrolMin) this.direction = 1;
        if (this.x > this.patrolMax) this.direction = -1;
        this.setVelocityX(this.direction * this.speed * 0.55);
      }
      this.tell.clear();
    }

    if (time >= this.guardBrokenUntil) this.drawShield(time);
  }

  drawShield(time) {
    this.shieldFx.clear();
    this.shieldFx.fillStyle(0x252a30, 0.95);
    const x = this.x + this.direction * 28;
    this.shieldFx.fillRoundedRect(x - 13, this.y - 31, 26, 54, 7);
    this.shieldFx.lineStyle(2, 0xa58b6d, 0.9);
    this.shieldFx.strokeRoundedRect(x - 13, this.y - 31, 26, 54, 7);
    this.shieldFx.lineBetween(x, this.y - 26, x, this.y + 18);
    this.shieldFx.lineBetween(x - 8, this.y - 4, x + 8, this.y - 4);
    if (this.state === "guard" || this.state === "advance") {
      this.shieldFx.lineStyle(2, 0xb58b64, 0.35 + Math.sin(time / 240) * 0.1);
      this.shieldFx.strokeCircle(x, this.y - 4, 20);
    }
  }

  drawAttackTell(time) {
    this.tell.clear();
    const pulse = 1 + Math.sin(time / 45) * 0.12;
    this.tell.lineStyle(3, 0xc36f55, 0.9);
    this.tell.strokeCircle(this.x + this.direction * 34, this.y - 4, 27 * pulse);
    this.tell.lineStyle(2, 0xe2b18a, 0.65);
    this.tell.lineBetween(this.x + this.direction * 17, this.y - 42, this.x + this.direction * 57, this.y + 20);
  }

  drawBrokenGuard(time) {
    this.shieldFx.clear();
    this.tell.clear();
    this.tell.lineStyle(3, 0xe6a06f, 0.85);
    this.tell.strokeCircle(this.x, this.y - 10, 34 + Math.sin(time / 32) * 4);
  }

  takeDamage(amount, knockback, attackKind = "light") {
    if (this.dead) return;
    const fromFront = Math.sign(knockback) === -this.direction;
    const guarding = this.scene.time.now >= this.guardBrokenUntil &&
      (this.state === "guard" || this.state === "advance" || this.state === "windup");
    if (guarding && fromFront && attackKind !== "heavy") {
      this.scene.spawnDust(this.x + this.direction * 34, this.y - 5, 5, 0xc5a77e);
      this.scene.hud.announce("THE OATHBOUND'S SHIELD TURNS THE BLADE.");
      this.setVelocityX(-this.direction * 70);
      return;
    }

    if (guarding && fromFront && attackKind === "heavy") {
      this.guardBrokenUntil = this.scene.time.now + 1050;
      this.state = "stagger";
      this.stateUntil = this.guardBrokenUntil;
      this.scene.hud.announce("GUARD BROKEN. STRIKE NOW.");
      this.scene.cameras.main.shake(100, 0.003);
      this.scene.spawnDust(this.x + this.direction * 30, this.y - 8, 14, 0xb98a68);
    }

    this.health -= amount;
    this.flashUntil = this.scene.time.now + 130;
    this.state = "recover";
    this.stateUntil = this.scene.time.now + 330;
    this.setVelocityX(knockback * 230);
    this.setVelocityY(-125);
    this.scene.spawnDust(this.x, this.y, 8, 0xb9785e);
    if (this.health <= 0) {
      this.dead = true;
      this.scene.spawnDust(this.x, this.y, 24, 0x9b897c);
      this.scene.tweens.add({
        targets: [this, this.shieldFx], alpha: 0, scale: 0.2, angle: 35, duration: 300,
        onComplete: () => this.destroy()
      });
      this.scene.onEnemyDefeated();
    }
  }

  destroy(fromScene) {
    this.tell?.destroy();
    this.shieldFx?.destroy();
    super.destroy(fromScene);
  }
}
