import { Player } from "../entities/Player.js";
import { Hollowed } from "../entities/Hollowed.js";
import { NPC } from "../entities/NPC.js";
import { Bellkeeper } from "../entities/Bellkeeper.js";
import { HUD } from "../ui/HUD.js";
import { DialogueSystem } from "../systems/DialogueSystem.js";
import { SaveSystem } from "../systems/SaveSystem.js";

export class WorldScene extends Phaser.Scene {
  constructor() { super("WorldScene"); }

  preload() {
    this.load.image("ash", "./assets/ash.svg");
    this.load.image("hollowed", "./assets/hollowed.svg");
    this.load.image("chapel-bg", "./assets/broken-chapel.svg");\n    this.load.image("village-bg", "./assets/ashen-village.svg");\n    this.load.image("woods-bg", "./assets/weeping-woods.svg");\n    this.load.image("belfry-bg", "./assets/drowned-belfry.svg");\n    this.load.image("crypt-bg", "./assets/bellkeepers-crypt.svg");
    this.load.image("mira", "./assets/mira.svg");
    this.load.image("bram", "./assets/bram.svg");
    this.load.image("bellkeeper", "./assets/bellkeeper.svg");
  }

  create() {
    this.worldWidth = 5200;
    this.save = SaveSystem.read();
    this.physics.world.setBounds(0, 0, this.worldWidth, 720);
    this.cameras.main.setBounds(0, 0, this.worldWidth, 720);

    this.add.tileSprite(0, 0, this.worldWidth, 720, "chapel-bg")
      .setOrigin(0).setScrollFactor(0.22).setTileScale(1, 1);
    this.add.rectangle(2600, 600, this.worldWidth, 240, 0x10151b, 0.36).setDepth(2);
    this.createArchitecture();

    this.platforms = this.physics.add.staticGroup();
    this.addPlatform(2600, 695, this.worldWidth, 90, 0x17191d);
    [
      [620,530,230],[1030,455,190],[1570,540,250],[2110,470,230],
      [2710,535,260],[3180,440,210],[3740,525,270],[4210,465,240],
      [4700,545,300],[5010,455,180]
    ].forEach(([x,y,w]) => this.addPlatform(x,y,w,22,0x28292b));

    const spawnX = this.save.checkpoint || 160;
    this.player = new Player(this, spawnX, 575);
    this.physics.add.collider(this.player, this.platforms);

    this.enemies = this.physics.add.group({ allowGravity: true });
    [
      [820,585,700,970],[1420,585,1270,1560],[2300,585,2140,2490],
      [3000,585,2810,3220],[3880,585,3730,4050],[4350,585,4200,4490]
    ].forEach(args => this.spawnEnemy(...args));
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.enemies, this.enemies);

    this.mira = new NPC(this, 410, 620, "mira", "Mira", [
      {name:"Mira",text:"You woke beneath a dead altar. Most things that wake there do not leave."},
      {name:"Ash",text:"Then I suppose I should be grateful for the exception."},
      {name:"Mira",text:"Do not mistake survival for a blessing. The mark on your hand has been seen before."},
      {name:"Ash",text:"By whom?"},
      {name:"Mira",text:"The royal house. They called it a gift. The things below called it a lock."}
    ],0xb68b70);
    this.bram = new NPC(this, 1910, 620, "bram", "Bram", [
      {name:"Bram",text:"That sword is broken in three places. The fourth is probably hiding under the rust."},
      {name:"Ash",text:"It still cuts."},
      {name:"Bram",text:"So does a cracked bottle. Bring me a Bell Shard and I can make the edge remember what it was."},
      {name:"Bram",text:"Until then, keep your guard high. The Hollowed telegraph their swings, but they do not forgive mistakes."}
    ],0xc09a72);
    this.npcs = [this.mira,this.bram];

    this.boss = new Bellkeeper(this, 4510, 575);
    this.physics.add.collider(this.boss, this.platforms);
    this.boss.setActive(true);
    if (this.save.bossDefeated) {
      this.boss.destroy();
      this.boss = null;
    }

    this.hud = new HUD(this);
    this.dialogue = new DialogueSystem(this);
    this.keys = this.input.keyboard.addKeys({
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE,
      esc: Phaser.Input.Keyboard.KeyCodes.ESC
    });

    this.cameras.main.startFollow(this.player, true, 0.08, 0.08);
    this.cameras.main.setDeadzone(340, 190);
    this.input.mouse.disableContextMenu();
    this.paused = false;
    this.defeated = false;
    this.pauseLayer = this.add.container(0,0).setScrollFactor(0).setDepth(200).setVisible(false);
    const shade = this.add.rectangle(640,360,1280,720,0x05070a,0.82);
    const pauseTitle = this.add.text(640,300,"THE BELLS ARE SILENT",{
      fontFamily:"Cinzel, serif",fontSize:"27px",color:"#e1d5c4",letterSpacing:5
    }).setOrigin(0.5);
    const pauseSub = this.add.text(640,355,"ESC TO RETURN   ·   R TO RESET CHAPTER",{
      fontFamily:"Inter, sans-serif",fontSize:"10px",color:"#9a8f85",letterSpacing:2
    }).setOrigin(0.5);
    this.pauseLayer.add([shade,pauseTitle,pauseSub]);

    this.input.keyboard.on("keydown-ESC", () => {
      if (this.defeated || this.dialogue.active) return;
      this.paused = !this.paused;
      this.physics.world.isPaused = this.paused;
      this.pauseLayer.setVisible(this.paused);
    });
    this.input.keyboard.on("keydown-R", () => {
      if (!this.paused || this.dialogue.active) return;
      SaveSystem.reset();
      this.scene.restart();
    });
    this.input.on("pointerdown", pointer => {
      if (pointer.leftButtonDown() && !this.paused && !this.defeated && !this.dialogue.active) {
        this.player.attackUntil = this.time.now + 230;
        this.player.attackCooldownUntil = this.time.now + 390;
        this.player.hitTargets.clear();
      }
    });

    this.createCheckpoints();
    this.spawnAtmosphere();
    this.hud.announce("THE AIR TASTES OF COLD ASH.");
    document.getElementById("boot-message")?.classList.add("ready");
  }

  createArchitecture() {
    const g = this.add.graphics().setDepth(4);
    for (let i=0;i<27;i++) {
      const x=70+i*198, h=130+((i*47)%170);
      g.fillStyle(0x171c23,0.92);
      g.fillPoints([{x:x-35,y:620},{x:x-28,y:620-h},{x:x-12,y:620-h-22},{x:x+10,y:620-h-8},{x:x+31,y:620},{x:x+18,y:620}],true);
      g.lineStyle(2,0x34383d,0.55);
      g.lineBetween(x-22,620-h+18,x+18,620-h+48);
      g.lineBetween(x+18,620-h+48,x-8,620-h+92);
      g.fillStyle(0x0a0d12,0.7);
      g.fillRect(x-5,620-h+4,10,h-4);
    }
    for(let i=0;i<12;i++){
      const x=45+i*124,len=60+((i*31)%130);
      g.lineStyle(1,0x77716a,0.35);
      g.lineBetween(x,0,x+Math.sin(i)*9,len);
      g.fillStyle(0x77716a,0.25);
      g.fillCircle(x+Math.sin(i)*9,len,2);
    }
    for(let i=0;i<112;i++){
      const x=i*47+((i*17)%29),y=650+((i*13)%34);
      g.fillStyle(i%3?0x25272a:0x373434,0.9);
      g.fillTriangle(x,y,x+14+i%11,y-5-i%9,x+28,y+5);
    }
    for(const x of [3350,5100]){
      g.fillStyle(0x252a30,1);g.fillRoundedRect(x,525,38,110,4);
      g.fillStyle(0x6d4b3d,0.3);g.fillEllipse(x+19,520,46,18);
    }
    // The sealed arch before the belfry.
    g.lineStyle(12,0x252a30,0.95);
    g.strokeCircle(4860,390,132);
    g.lineStyle(3,0x87745e,0.45);
    g.strokeCircle(4860,390,112);
    g.fillStyle(0x090d12,0.45);
    g.fillCircle(4860,390,104);
  }

  addPlatform(x,y,width,height,color){
    const p=this.add.rectangle(x,y,width,height,color).setStrokeStyle(2,0x49413b,0.8);
    this.platforms.add(p);
    this.add.rectangle(x,y-height/2+2,width,4,0x777066,0.35).setDepth(3);
    return p;
  }

  createCheckpoints(){
    this.checkpoints=[];
    for(const x of [1750,3520]){
      const glow=this.add.circle(x,645,23,0xa36d54,0.12).setDepth(6);
      const rune=this.add.graphics().setDepth(7);
      rune.lineStyle(2,0xb58d6e,0.7);
      rune.strokeCircle(x,645,12);
      rune.lineBetween(x-7,645,x+7,645);
      rune.lineBetween(x,638,x,652);
      this.checkpoints.push({x,glow,rune,active:this.save.checkpoint===x});
    }
  }

  spawnEnemy(x,y,min,max){
    const enemy = new Hollowed(this,x,y,min,max).setDepth(16);\n    this.enemies.add(enemy);\n    return enemy;
  }

  spawnDust(x,y,count,color){
    for(let i=0;i<count;i++){
      const dot=this.add.circle(x,y,Phaser.Math.Between(2,4),color,Phaser.Math.FloatBetween(0.35,0.8)).setDepth(30);
      this.tweens.add({targets:dot,x:x+Phaser.Math.Between(-42,42),y:y+Phaser.Math.Between(-35,25),alpha:0,scale:0.1,duration:Phaser.Math.Between(240,520),onComplete:()=>dot.destroy()});
    }
  }

  spawnAtmosphere(){
    this.embers=[];
    for(let i=0;i<58;i++){
      const mote=this.add.circle(Phaser.Math.Between(0,this.worldWidth),Phaser.Math.Between(80,650),
        Phaser.Math.FloatBetween(1,2.5),i%4===0?0xb87558:0xb5aaa0,Phaser.Math.FloatBetween(0.12,0.35)).setDepth(8);
      this.embers.push({mote,speed:Phaser.Math.FloatBetween(7,19),sway:Phaser.Math.FloatBetween(4,16),phase:Math.random()*6.28});
    }
  }

  updateCheckpoints(){
    for(const cp of this.checkpoints){
      const near=Math.abs(this.player.x-cp.x)<52 && Math.abs(this.player.y-620)<100;
      cp.glow.setAlpha(near?0.42:0.12);
      if(near&&!cp.active){
        cp.active=true;
        this.save=SaveSystem.write({checkpoint:cp.x});
        this.hud.announce("CHECKPOINT KINDLED.");
        this.spawnDust(cp.x,645,18,0xc18b68);
      }
    }
  }

  interact(){
    if(this.dialogue.active)return;
    if(this.mira.near){this.mira.interact();return;}
    if(this.bram.near){this.bram.interact();return;}
    const cp=this.checkpoints.find(c=>Math.abs(this.player.x-c.x)<60);
    if(cp){this.save=SaveSystem.write({checkpoint:cp.x});this.hud.announce("YOUR MARK IS REMEMBERED.");}
  }

  onEnemyDefeated(){this.hud.announce("THE HOLLOWED FALLS QUIET.");}

  onBellkeeperDefeated(){
    this.save=SaveSystem.write({bossDefeated:true});
    this.hud.announce("BELL SHARD ACQUIRED. THE SEAL IS BROKEN.");
    this.dialogue.start([
      {name:"Ash",text:"A royal crest. Beneath all that rust."},
      {name:"Mira",text:"The royal family called the mark a blessing. The things below called it a prison."},
      {name:"Ash",text:"And what does that make me?"},
      {name:"Mira",text:"The question they buried with the king."}
    ]);
  }

  onPlayerDefeated(){
    if(this.defeated)return;
    this.defeated=true;
    this.physics.world.isPaused=true;
    this.add.rectangle(640,360,1280,720,0x08090d,0.86).setScrollFactor(0).setDepth(250);
    this.add.text(640,295,"ASH RETURNS TO ASH",{
      fontFamily:"Cinzel, serif",fontSize:"28px",color:"#d7c5b5",letterSpacing:4
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.add.text(640,360,"PRESS R TO RISE AGAIN",{
      fontFamily:"Inter, sans-serif",fontSize:"11px",color:"#a69a8d",letterSpacing:3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.input.keyboard.once("keydown-R",()=>this.scene.restart());
  }

  update(time,delta){
    if(this.paused||this.defeated)return;
    if(this.dialogue.active){this.dialogue.update(time,delta);return;}
    if(Phaser.Input.Keyboard.JustDown(this.keys.interact))this.interact();
    this.player.update(time,delta);
    for(const enemy of this.enemies.getChildren())if(enemy.active)enemy.update(time,this.player);
    for(const npc of this.npcs)npc.update(this.player);
    this.updateCheckpoints();
    if(this.boss&&this.player.x>4050)this.boss.awaken();
    if(this.boss?.active)this.boss.update(time,this.player);
    for(const e of this.embers){
      e.mote.y-=e.speed*delta/1000;
      e.mote.x+=Math.sin(time/1100+e.phase)*e.sway*delta/1000;
      if(e.mote.y<30){e.mote.y=700;e.mote.x=Phaser.Math.Between(0,this.worldWidth);}
    }
  }
}
