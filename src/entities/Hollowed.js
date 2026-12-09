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
    this.state = "patrol";
    this.stateUntil = 0;
    this.flashUntil = 0;
    this.dead = false;
    this.tell = scene.add.graphics().setDepth(17);
  }

  update(time, player) {
    if (!this.active || this.dead) return;
    const dx = player.x - this.x;
    const distance = Math.abs(dx);
    const vertical = Math.abs(player.y - this.y);
    if (time < this.flashUntil) this.setTint(0xe7b59a);
    else this.clearTint();

    if (this.state === "windup") {
      this.setVelocityX(0);
      this.tell.clear();
      this.tell.lineStyle(3, 0xb95f4e, 0.8);
      this.tell.strokeCircle(this.x, this.y - 12, 34 + Math.sin(time / 35) * 3);
      if (time >= this.stateUntil) {
        this.state = "recover";
        this.stateUntil = time + 620;
        if (distance < 94 && vertical < 86) {
          player.takeDamage(1, this.x, time);
          player.setVelocityX(this.direction * 250);
        }
        this.scene.spawnDust(this.x + this.direction * 18, this.y, 7, 0x9d6251);
      }
    } else if (this.state === "recover") {
      this.setVelocityX(0);
      this.tell.clear();
      if (time >= this.stateUntil) this.state = "chase";
    } else if (distance < 76 && vertical < 86 && time >= this.stateUntil) {
      this.direction = dx < 0 ? -1 : 1;
      this.state = "windup";
      this.stateUntil = time + 460;
      this.setVelocityX(0);
    } else if (distance < this.noticeRange && vertical < 110) {
      this.state = "chase";
      this.direction = dx < 0 ? -1 : 1;
      this.setVelocityX(this.direction * this.speed * 1.55);
      this.tell.clear();
    } else {
      this.state = "patrol";
      if (this.x < this.patrolMin) this.direction = 1;
      if (this.x > this.patrolMax) this.direction = -1;
      this.setVelocityX(this.direction * this.speed);
      this.tell.clear();
    }
    this.setFlipX(this.direction < 0);
    this.rotation = Math.sin(time / 370 + this.x) * 0.025;
  }

  takeDamage(amount, knockback) {
    if (this.dead) return;
    this.health -= amount;
    this.flashUntil = this.scene.time.now + 120;
    this.state = "recover";
    this.stateUntil = this.scene.time.now + 250;
    this.setVelocityX(knockback * 260);
    this.setVelocityY(-115);
    this.scene.spawnDust(this.x, this.y, 8, 0xb9785e);
    if (this.health <= 0) {
      this.dead = true;
      this.scene.spawnDust(this.x, this.y, 20, 0x9b897c);
      this.scene.tweens.add({
        targets: this, alpha: 0, scale: 0.2, angle: this.angle + 45, duration: 260,
        onComplete: () => this.destroy()
      });
      this.scene.onEnemyDefeated();
    }
  }

  destroy(fromScene) {
    this.tell?.destroy();
    super.destroy(fromScene);
  }
}
