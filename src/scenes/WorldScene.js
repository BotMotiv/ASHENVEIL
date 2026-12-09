import { Player } from "../entities/Player.js";
import { Hollowed } from "../entities/Hollowed.js";
import { HUD } from "../ui/HUD.js";

export class WorldScene extends Phaser.Scene {
  constructor() { super("WorldScene"); }

  preload() {
    this.load.image("ash", "./assets/ash.svg");
    this.load.image("hollowed", "./assets/hollowed.svg");
    this.load.image("chapel-bg", "./assets/broken-chapel.svg");
  }

  create() {
    this.worldWidth = 3600;
    this.physics.world.setBounds(0, 0, this.worldWidth, 720);
    this.cameras.main.setBounds(0, 0, this.worldWidth, 720);

    this.add.tileSprite(0, 0, this.worldWidth, 720, "chapel-bg")
      .setOrigin(0).setScrollFactor(0.22).setTileScale(1, 1);
    this.add.rectangle(1800, 600, this.worldWidth, 240, 0x10151b, 0.36).setDepth(2);

    this.createArchitecture();
    this.platforms = this.physics.add.staticGroup();
    this.addPlatform(1800, 695, this.worldWidth, 90, 0x17191d);
    this.addPlatform(620, 530, 230, 22, 0x28292b);
    this.addPlatform(1030, 455, 190, 22, 0x28292b);
    this.addPlatform(1570, 540, 250, 22, 0x28292b);
    this.addPlatform(2110, 470, 230, 22, 0x28292b);
    this.addPlatform(2710, 535, 260, 22, 0x28292b);
    this.addPlatform(3180, 440, 210, 22, 0x28292b);

    this.player = new Player(this, 160, 575);
    this.physics.add.collider(this.player, this.platforms);
    this.enemies = this.physics.add.group({ allowGravity: true });
    this.spawnEnemy(820, 585, 700, 970);
    this.spawnEnemy(1420, 585, 1270, 1560);
    this.spawnEnemy(2300, 585, 2140, 2490);
    this.spawnEnemy(3000, 585, 2810, 3220);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.enemies, this.enemies);

    this.hud = new HUD(this);
    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(340, 190);
    this.cameras.main.setZoom(1);
    this.input.mouse.disableContextMenu();

    this.paused = false;
    this.defeated = false;
    this.pauseLayer = this.add.container(0, 0).setScrollFactor(0).setDepth(200).setVisible(false);
    const shade = this.add.rectangle(640, 360, 1280, 720, 0x05070a, 0.78);
    const pauseTitle = this.add.text(640, 300, "THE BELLS ARE SILENT", {
      fontFamily: "Cinzel, serif", fontSize: "27px", color: "#e1d5c4", letterSpacing: 5
    }).setOrigin(0.5);
    const pauseSub = this.add.text(640, 355, "PRESS ESC TO RETURN", {
      fontFamily: "Inter, sans-serif", fontSize: "11px", color: "#9a8f85", letterSpacing: 3
    }).setOrigin(0.5);
    this.pauseLayer.add([shade, pauseTitle, pauseSub]);

    this.input.keyboard.on("keydown-ESC", () => {
      if (this.defeated) return;
      this.paused = !this.paused;
      this.physics.world.isPaused = this.paused;
      this.pauseLayer.setVisible(this.paused);
      if (this.paused) this.tweens.pauseAll(); else this.tweens.resumeAll();
    });

    this.input.on("pointerdown", (pointer) => {
      if (pointer.leftButtonDown() && !this.paused && !this.defeated) {
        this.player.attackUntil = this.time.now + 230;
        this.player.attackCooldownUntil = this.time.now + 390;
        this.player.hitTargets.clear();
      }
    });

    this.spawnAtmosphere();
    this.hud.announce("THE AIR TASTES OF COLD ASH.");
    document.getElementById("boot-message")?.classList.add("ready");
  }

  createArchitecture() {
    const g = this.add.graphics().setDepth(4);
    // Broken chapel nave: pillars, cracked masonry, iron ribs and hanging chains.
    for (let i = 0; i < 18; i++) {
      const x = 100 + i * 205;
      const h = 130 + ((i * 47) % 170);
      g.fillStyle(0x171c23, 0.92);
      g.fillPoints([
        {x:x-35,y:620},{x:x-28,y:620-h},{x:x-12,y:620-h-22},
        {x:x+10,y:620-h-8},{x:x+31,y:620},{x:x+18,y:620}
      ], true);
      g.lineStyle(2, 0x34383d, 0.55);
      g.lineBetween(x-22, 620-h+18, x+18, 620-h+48);
      g.lineBetween(x+18, 620-h+48, x-8, 620-h+92);
      g.fillStyle(0x0a0d12, 0.7);
      g.fillRect(x-5, 620-h+4, 10, h-4);
    }
    for (let i = 0; i < 28; i++) {
      const x = 70 + i * 129;
      const len = 60 + ((i * 31) % 130);
      g.lineStyle(1, 0x77716a, 0.35);
      g.lineBetween(x, 0, x + Math.sin(i) * 9, len);
      g.fillStyle(0x77716a, 0.25);
      g.fillCircle(x + Math.sin(i) * 9, len, 2);
    }
    // Foreground rubble silhouettes.
    for (let i = 0; i < 75; i++) {
      const x = i * 51 + ((i * 17) % 29);
      const y = 650 + ((i * 13) % 34);
      g.fillStyle(i % 3 ? 0x25272a : 0x373434, 0.9);
      g.fillTriangle(x, y, x + 14 + i % 11, y - 5 - i % 9, x + 28, y + 5);
    }
    // A distant extinguished brazier.
    g.fillStyle(0x252a30, 1);
    g.fillRoundedRect(3350, 525, 38, 110, 4);
    g.fillStyle(0x6d4b3d, 0.3);
    g.fillEllipse(3369, 520, 46, 18);
  }

  addPlatform(x, y, width, height, color) {
    const p = this.add.rectangle(x, y, width, height, color).setStrokeStyle(2, 0x49413b, 0.8);
    this.physics.add.existing(p, true);
    this.platforms.add(p);
    const cap = this.add.rectangle(x, y - height / 2 + 2, width, 4, 0x777066, 0.35).setDepth(3);
    return p;
  }

  spawnEnemy(x, y, min, max) {
    const enemy = new Hollowed(this, x, y, min, max);
    this.enemies.add(enemy);
    return enemy;
  }

  spawnDust(x, y, count, color) {
    for (let i = 0; i < count; i++) {
      const dot = this.add.circle(x, y, Phaser.Math.Between(2, 4), color, Phaser.Math.FloatBetween(0.35, 0.8)).setDepth(30);
      this.tweens.add({
        targets: dot,
        x: x + Phaser.Math.Between(-42, 42),
        y: y + Phaser.Math.Between(-35, 25),
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(240, 520),
        onComplete: () => dot.destroy()
      });
    }
  }

  spawnAtmosphere() {
    this.embers = [];
    for (let i = 0; i < 38; i++) {
      const mote = this.add.circle(Phaser.Math.Between(0, this.worldWidth), Phaser.Math.Between(80, 650),
        Phaser.Math.FloatBetween(1, 2.5), i % 4 === 0 ? 0xb87558 : 0xb5aaa0,
        Phaser.Math.FloatBetween(0.12, 0.35)).setDepth(8);
      this.embers.push({ mote, speed: Phaser.Math.FloatBetween(7, 19), sway: Phaser.Math.FloatBetween(4, 16), phase: Math.random() * 6.28 });
    }
  }

  onEnemyDefeated() {
    this.hud.announce("THE HOLLOWED FALLS QUIET.");
  }

  onPlayerDefeated() {
    if (this.defeated) return;
    this.defeated = true;
    this.physics.world.isPaused = true;
    const veil = this.add.rectangle(640, 360, 1280, 720, 0x08090d, 0.84).setScrollFactor(0).setDepth(250);
    const title = this.add.text(640, 295, "ASH RETURNS TO ASH", {
      fontFamily: "Cinzel, serif", fontSize: "28px", color: "#d7c5b5", letterSpacing: 4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    const sub = this.add.text(640, 360, "PRESS R TO RISE AGAIN", {
      fontFamily: "Inter, sans-serif", fontSize: "11px", color: "#a69a8d", letterSpacing: 3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.input.keyboard.once("keydown-R", () => this.scene.restart());
  }

  update(time, delta) {
    if (this.paused || this.defeated) return;
    this.player.update(time, delta);
    for (const enemy of this.enemies.getChildren()) enemy.update(time, this.player);
    for (const e of this.embers) {
      e.mote.y -= e.speed * delta / 1000;
      e.mote.x += Math.sin(time / 1100 + e.phase) * e.sway * delta / 1000;
      if (e.mote.y < 30) { e.mote.y = 700; e.mote.x = Phaser.Math.Between(0, this.worldWidth); }
    }
  }
}
