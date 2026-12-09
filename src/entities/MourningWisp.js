export class MourningWisp extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, patrolMin, patrolMax) {
    super(scene, x, y, "mourning-wisp");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(17);
    this.setScale(0.82);
    this.setSize(48, 68);
    this.setOffset(40, 38);
    this.body.setAllowGravity(false);
    this.body.setCollideWorldBounds(true);
    this.maxHealth = 2;
    this.health = 2;
    this.patrolMin = patrolMin;
    this.patrolMax = patrolMax;
    this.originY = y;
    this.phase = Math.random() * Math.PI * 2;
    this.state = "drift";
    this.stateUntil = 0;
    this.cooldownUntil = scene.time.now + 900;
    this.flashUntil = 0;
    this.dead = false;
    this.tell = scene.add.graphics().setDepth(19);
    this.projectile = null;
  }

  update(time, player, delta) {
    if (!this.active || this.dead) return;
    const dx = player.x - this.x;
    const distance = Math.hypot(dx, player.y - this.y);
    this.phase += delta * 0.0018;
    this.setY(this.originY + Math.sin(this.phase) * 23);
    this.setFlipX(dx < 0);
    this.rotation = Math.sin(this.phase * 0.7) * 0.055;
    if (time < this.flashUntil) this.setTint(0xffe0c6);
    else this.clearTint();

    if (this.projectile) {
      const p = this.projectile;
      p.x += p.vx * delta / 1000;
      p.y += p.vy * delta / 1000;
      p.life -= delta;
      p.gfx.setPosition(p.x, p.y);
      p.gfx.setScale(1 + Math.sin(time / 35) * 0.12);
      if (!p.hit && Math.hypot(player.x - p.x, player.y - p.y) < 34) {
        p.hit = true;
        player.takeDamage(1, p.x, time);
        this.destroyProjectile();
      } else if (p.life <= 0 || p.x < 0 || p.x > this.scene.worldWidth) {
        this.destroyProjectile();
      }
    }

    if (this.state === "windup") {
      this.setVelocity(0, 0);
      this.tell.clear();
      const pulse = 1 + Math.sin(time / 38) * 0.16;
      this.tell.lineStyle(3, 0xc98d83, 0.9);
      this.tell.strokeCircle(this.x, this.y, 34 * pulse);
      this.tell.lineStyle(1, 0xf0d2b5, 0.7);
      this.tell.strokeCircle(this.x, this.y, 45 * pulse);
      if (time >= this.stateUntil) {
        this.fireAt(player);
        this.state = "recover";
        this.stateUntil = time + 850;
        this.cooldownUntil = time + 2350;
      }
    } else if (this.state === "recover") {
      this.setVelocity(0, 0);
      this.tell.clear();
      if (time >= this.stateUntil) this.state = "drift";
    } else {
      this.tell.clear();
      if (distance < 510 && time >= this.cooldownUntil) {
        this.state = "windup";
        this.stateUntil = time + 720;
        this.setVelocity(0, 0);
      } else {
        const targetX = Phaser.Math.Clamp(player.x + (dx > 0 ? -190 : 190), this.patrolMin, this.patrolMax);
        const targetY = Phaser.Math.Clamp(player.y - 95, 245, 485);
        this.setVelocity(
          Phaser.Math.Clamp((targetX - this.x) * 0.7, -115, 115),
          Phaser.Math.Clamp((targetY - this.y) * 0.55, -85, 85)
        );
      }
    }
  }

  fireAt(player) {
    const angle = Phaser.Math.Angle.Between(this.x, this.y, player.x, player.y);
    const speed = 245;
    const gfx = this.scene.add.graphics().setDepth(21);
    gfx.fillStyle(0xc58d81, 0.2);
    gfx.fillCircle(0, 0, 17);
    gfx.fillStyle(0xe7c7a9, 0.95);
    gfx.fillCircle(0, 0, 7);
    gfx.lineStyle(2, 0xe4b9a1, 0.8);
    gfx.strokeCircle(0, 0, 12);
    gfx.setPosition(this.x, this.y);
    this.projectile = {
      x: this.x, y: this.y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed,
      life: 2500, hit: false, gfx
    };
    this.scene.spawnDust(this.x, this.y, 7, 0xc58d81);
  }

  destroyProjectile() {
    this.projectile?.gfx.destroy();
    this.projectile = null;
  }

  takeDamage(amount, knockback) {
    if (this.dead) return;
    this.health -= amount;
    this.flashUntil = this.scene.time.now + 140;
    this.state = "recover";
    this.stateUntil = this.scene.time.now + 420;
    this.setVelocityX(knockback * 175);
    this.setVelocityY(-65);
    this.scene.spawnDust(this.x, this.y, 9, 0xc58d81);
    if (this.health <= 0) {
      this.dead = true;
      this.destroyProjectile();
      this.scene.spawnDust(this.x, this.y, 23, 0xd0a18b);
      this.scene.tweens.add({
        targets: this, alpha: 0, scale: 0.1, duration: 320,
        onComplete: () => this.destroy()
      });
      this.scene.onEnemyDefeated();
    }
  }

  destroy(fromScene) {
    this.destroyProjectile();
    this.tell?.destroy();
    super.destroy(fromScene);
  }
}
