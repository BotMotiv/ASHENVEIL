export class Hollowed extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, patrolMin, patrolMax) {
    super(scene, x, y, "hollowed");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(16);
    this.setScale(0.88);
    this.setSize(34, 66);
    this.setOffset(19, 25);
    this.body.setCollideWorldBounds(true);
    this.maxHealth = 3;
    this.health = 3;
    this.patrolMin = patrolMin;
    this.patrolMax = patrolMax;
    this.direction = -1;
    this.speed = 62;
    this.noticeRange = 340;
    this.attackCooldown = 0;
    this.flashUntil = 0;
    this.dead = false;
  }

  update(time, player) {
    if (!this.active || this.dead) return;
    const distance = Phaser.Math.Distance.Between(this.x, this.y, player.x, player.y);
    if (distance < this.noticeRange && Math.abs(player.y - this.y) < 100) {
      this.direction = player.x < this.x ? -1 : 1;
      this.setVelocityX(this.direction * this.speed * 1.55);
    } else {
      if (this.x < this.patrolMin) this.direction = 1;
      if (this.x > this.patrolMax) this.direction = -1;
      this.setVelocityX(this.direction * this.speed);
    }
    this.setFlipX(this.direction < 0);
    this.rotation = Math.sin(time / 370 + this.x) * 0.025;
    if (time < this.flashUntil) this.setTint(0xe7b59a);
    else this.clearTint();

    if (distance < 58 && Math.abs(player.y - this.y) < 68 && time > this.attackCooldown) {
      player.takeDamage(1, this.x, time);
      this.attackCooldown = time + 1150;
    }
  }

  takeDamage(amount, knockback) {
    if (this.dead) return;
    this.health -= amount;
    this.flashUntil = this.scene.time.now + 120;
    this.setVelocityX(knockback * 260);
    this.setVelocityY(-115);
    this.scene.spawnDust(this.x, this.y, 8, 0xb9785e);
    if (this.health <= 0) {
      this.dead = true;
      this.scene.spawnDust(this.x, this.y, 20, 0x9b897c);
      this.scene.tweens.add({
        targets: this,
        alpha: 0,
        scale: 0.2,
        angle: this.angle + 45,
        duration: 260,
        onComplete: () => this.destroy()
      });
      this.scene.onEnemyDefeated();
    }
  }
}
