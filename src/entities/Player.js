export class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, "ash");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(20);
    this.setScale(0.92);
    this.setSize(34, 82);
    this.setOffset(31, 35);
    this.setCollideWorldBounds(true);
    this.setMaxVelocity(430, 1100);

    this.maxHealth = 5;
    this.health = 5;
    this.facing = 1;
    this.moveSpeed = 265;
    this.jumpSpeed = 650;
    this.dashSpeed = 690;
    this.dashUnlocked = scene.save?.dashUnlocked === true || scene.save?.bossDefeated === true;
    this.weaponLevel = scene.save?.weaponLevel || 0;
    this.dashUntil = 0;
    this.dashCooldownUntil = 0;
    this.attackUntil = 0;
    this.attackCooldownUntil = 0;
    this.attackDamage = 1 + this.weaponLevel;
    this.attackDuration = 230;
    this.jumpBufferUntil = 0;
    this.coyoteUntil = 0;
    this.invulnerableUntil = 0;
    this.lockedDashHintAt = 0;
    this.hitTargets = new Set();

    this.keys = scene.input.keyboard.addKeys({
      left: Phaser.Input.Keyboard.KeyCodes.A,
      right: Phaser.Input.Keyboard.KeyCodes.D,
      jump: Phaser.Input.Keyboard.KeyCodes.SPACE,
      up: Phaser.Input.Keyboard.KeyCodes.W,
      attack: Phaser.Input.Keyboard.KeyCodes.J,
      heavy: Phaser.Input.Keyboard.KeyCodes.L,
      dash: Phaser.Input.Keyboard.KeyCodes.K,
      shift: Phaser.Input.Keyboard.KeyCodes.SHIFT
    });
    this.cursors = scene.input.keyboard.createCursorKeys();
    this.attackFx = scene.add.graphics().setDepth(25);
    this.trailFx = scene.add.graphics().setDepth(18);
    scene.events.once("shutdown", () => {
      this.attackFx.destroy();
      this.trailFx.destroy();
    });
  }

  update(time, delta) {
    if (!this.active || !this.body) return;
    const left = this.keys.left.isDown || this.cursors.left.isDown;
    const right = this.keys.right.isDown || this.cursors.right.isDown;
    const jumpPressed = Phaser.Input.Keyboard.JustDown(this.keys.jump) ||
      Phaser.Input.Keyboard.JustDown(this.keys.up) ||
      Phaser.Input.Keyboard.JustDown(this.cursors.up);
    const dashPressed = Phaser.Input.Keyboard.JustDown(this.keys.dash) ||
      Phaser.Input.Keyboard.JustDown(this.keys.shift);
    const lightPressed = Phaser.Input.Keyboard.JustDown(this.keys.attack);
    const heavyPressed = Phaser.Input.Keyboard.JustDown(this.keys.heavy);

    if (left) this.facing = -1;
    if (right) this.facing = 1;
    const grounded = this.body.blocked.down || this.body.touching.down;
    if (grounded) this.coyoteUntil = time + 120;
    if (jumpPressed) this.jumpBufferUntil = time + 140;

    const dashing = time < this.dashUntil;
    if (dashPressed && !this.dashUnlocked && time > this.lockedDashHintAt) {
      this.lockedDashHintAt = time + 1800;
      this.scene.hud.announce("THE ASHEN DASH REMAINS SEALED.");
    }
    if (dashPressed && this.dashUnlocked && time >= this.dashCooldownUntil && !dashing) {
      this.dashUntil = time + 190;
      this.dashCooldownUntil = time + 850;
      this.invulnerableUntil = Math.max(this.invulnerableUntil, time + 230);
      this.scene.cameras.main.shake(75, 0.0025);
      this.scene.spawnDust(this.x, this.y + 35, 9, 0xb9a18b);
    }

    if (dashing) {
      this.setVelocityX(this.facing * this.dashSpeed);
      this.setVelocityY(0);
      this.body.allowGravity = false;
      this.trailFx.clear();
      this.trailFx.fillStyle(0xb8a18b, 0.14);
      for (let i=0;i<4;i++) this.trailFx.fillEllipse(this.x-this.facing*(i*17),this.y+4,34-i*4,58-i*5);
    } else {
      this.body.allowGravity = true;
      this.trailFx.clear();
      const target = (right ? 1 : 0) - (left ? 1 : 0);
      const accel = grounded ? 1900 : 1050;
      this.setVelocityX(Phaser.Math.Linear(this.body.velocity.x,target*this.moveSpeed,
        Math.min(1,accel*delta/1000/this.moveSpeed)));
      if (!target && Math.abs(this.body.velocity.x)<9) this.setVelocityX(0);
      if (time<this.jumpBufferUntil && time<this.coyoteUntil) {
        this.setVelocityY(-this.jumpSpeed);
        this.jumpBufferUntil=0;
        this.coyoteUntil=0;
        this.scene.spawnDust(this.x,this.y+44,7,0x9d958a);
      }
    }

    if (lightPressed && time>=this.attackCooldownUntil) this.beginAttack(time,1+this.weaponLevel,225,390);
    if (heavyPressed && time>=this.attackCooldownUntil && !dashing) {
      this.beginAttack(time,2+this.weaponLevel,380,820,"heavy");
      this.setVelocityX(this.facing*65);
      this.scene.cameras.main.shake(65,0.002);
      this.scene.spawnDust(this.x+this.facing*36,this.y+5,11,0xc18a68);
    }

    this.setFlipX(this.facing<0);
    const moving=Math.abs(this.body.velocity.x)>35;
    if(grounded&&!dashing)this.rotation=moving?Math.sin(time/65)*0.035:Math.sin(time/410)*0.012;
    else this.rotation=Phaser.Math.Clamp(this.body.velocity.y/900,-0.16,0.16);

    const attacking = time < this.attackUntil;
    const animationKey = attacking ? (this.attackKind === "heavy" ? "ash-heavy" : "ash-attack") :
      dashing ? "ash-run" :
      this.body.velocity.y < -55 ? "ash-jump" :
      this.body.velocity.y > 75 ? "ash-fall" :
      grounded && moving ? "ash-run" : "ash-idle";
    if(this.anims.currentAnim?.key!==animationKey)this.anims.play(animationKey,true);

    this.setAlpha(time<this.invulnerableUntil?(Math.floor(time/55)%2?0.48:1):1);
    this.drawAttack(time);
    if(time<this.attackUntil)this.resolveAttack();
  }

  beginAttack(time, damage, duration, cooldown, kind = "light") {
    this.attackDamage=damage;
    this.attackKind=kind;
    this.attackDuration=duration;
    this.attackUntil=time+duration;
    this.attackCooldownUntil=time+cooldown;
    this.hitTargets.clear();
    this.scene.spawnDust(this.x+this.facing*28,this.y+2,5,0xd4b08a);
  }

  drawAttack(time) {
    this.attackFx.clear();
    if(time>=this.attackUntil)return;
    const progress=1-(this.attackUntil-time)/this.attackDuration;
    const cx=this.x+this.facing*25,cy=this.y-1;
    const reach=62+Math.sin(progress*Math.PI)*18;
    this.attackFx.lineStyle(this.attackDamage>1?7:5,this.attackDamage>1?0xd9a477:0xd9c6a6,0.92-progress*0.35);
    this.attackFx.beginPath();
    this.attackFx.arc(cx,cy,reach,this.facing>0?-1.12:Math.PI+0.12,this.facing>0?0.92:Math.PI+2.2,false);
    this.attackFx.strokePath();
    this.attackFx.lineStyle(1,0xf1dfc5,0.8);
    this.attackFx.strokeCircle(cx+this.facing*38,cy-5,4);
  }

  resolveAttack() {
    const targets=this.scene.enemies.getChildren().slice();
    if(this.scene.boss?.active&&!this.scene.boss.dead)targets.push(this.scene.boss);
    for(const target of targets){
      if(!target.active||this.hitTargets.has(target))continue;
      const dx=target.x-this.x,dy=Math.abs(target.y-this.y);
      if(Math.sign(dx)===this.facing&&Math.abs(dx)<116&&dy<82){
        this.hitTargets.add(target);
        target.takeDamage(this.attackDamage,this.facing,this.attackKind);
      }
    }
  }

  takeDamage(amount,sourceX,time) {
    if(time<this.invulnerableUntil||time<this.dashUntil)return false;
    this.health=Math.max(0,this.health-amount);
    this.invulnerableUntil=time+950;
    this.setVelocity((this.x<sourceX?-1:1)*260,-250);
    this.scene.cameras.main.shake(180,0.006);
    this.scene.spawnDust(this.x,this.y,14,0x9d5548);
    this.scene.hud.updateHealth(this.health,this.maxHealth);
    if(this.health<=0)this.scene.onPlayerDefeated();
    return true;
  }

  unlockDash() {
    this.dashUnlocked=true;
    this.scene.hud.hint.setText("K  ·  ASHEN DASH UNSEALED");
  }

  upgradeWeapon(level=1) {
    this.weaponLevel=level;
    this.scene.save.weaponLevel=level;
  }

  restore() {
    this.health=this.maxHealth;
    this.invulnerableUntil=0;
    this.setAlpha(1);
    this.scene.hud.updateHealth(this.health,this.maxHealth);
  }
}
