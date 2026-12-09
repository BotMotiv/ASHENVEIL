import ashSheetUrl from "../../assets/ash-sheet.svg?url";
import hollowedUrl from "../../assets/hollowed.svg?url";
import oathboundUrl from "../../assets/oathbound.svg?url";
import mourningWispUrl from "../../assets/mourning-wisp.svg?url";
import chapelBgUrl from "../../assets/broken-chapel.svg?url";
import villageBgUrl from "../../assets/ashen-village.svg?url";
import woodsBgUrl from "../../assets/weeping-woods.svg?url";
import belfryBgUrl from "../../assets/drowned-belfry.svg?url";
import cryptBgUrl from "../../assets/bellkeepers-crypt.svg?url";
import miraUrl from "../../assets/mira.svg?url";
import bramUrl from "../../assets/bram.svg?url";
import bellkeeperUrl from "../../assets/bellkeeper.svg?url";

import { Player } from "../entities/Player.js";
import { Hollowed } from "../entities/Hollowed.js";
import { Cinderling } from "../entities/Cinderling.js";
import { Oathbound } from "../entities/Oathbound.js";
import { MourningWisp } from "../entities/MourningWisp.js";
import { NPC } from "../entities/NPC.js";
import { Bellkeeper } from "../entities/Bellkeeper.js";
import { HUD } from "../ui/HUD.js";
import { DialogueSystem } from "../systems/DialogueSystem.js";
import { SaveSystem } from "../systems/SaveSystem.js";

export class WorldScene extends Phaser.Scene {
  constructor() { super("WorldScene"); }

  preload() {
    // Vite resolves imported asset URLs for the deployed /ASHENVEIL/ path.
    // Report failures rather than silently showing Phaser missing-texture tiles.
    this.load.on("loaderror", file => {
      console.error("[ASHENVEIL] Failed to load " + file.key + ": " + file.src);
    });
    this.load.spritesheet("ash", ashSheetUrl, { frameWidth: 96, frameHeight: 128 });
    this.load.image("hollowed", hollowedUrl);
    this.load.image("oathbound", oathboundUrl);
    this.load.image("mourning-wisp", mourningWispUrl);
    this.load.image("chapel-bg", chapelBgUrl);
    this.load.image("village-bg", villageBgUrl);
    this.load.image("woods-bg", woodsBgUrl);
    this.load.image("belfry-bg", belfryBgUrl);
    this.load.image("crypt-bg", cryptBgUrl);
    this.load.image("mira", miraUrl);
    this.load.image("bram", bramUrl);
    this.load.image("bellkeeper", bellkeeperUrl);
  }

  create() {
    const requiredTextures = ["ash","hollowed","oathbound","mourning-wisp","chapel-bg","village-bg","woods-bg","belfry-bg","crypt-bg","mira","bram","bellkeeper"];
    const missingTextures = requiredTextures.filter(key => !this.textures.exists(key));
    if (missingTextures.length) {
      const message = "ASHENVEIL could not load: " + missingTextures.join(", ");
      console.error(message);
      const boot = document.getElementById("boot-message");
      if (boot) {
        boot.classList.remove("ready");
        boot.innerHTML = "THE HOLLOW FLAME FALTERS<span>Some game art failed to load. Refresh the page; if it persists, open F12 → Console.</span>";
      }
      throw new Error(message);
    }
    this.worldWidth = 5200;
    this.save = SaveSystem.read();
    this.chapterComplete = false;
    this.bellWaves = [];
    this.physics.world.setBounds(0, 0, this.worldWidth, 720);
    this.createAnimations();
    this.cameras.main.setBounds(0, 0, this.worldWidth, 720);

    const regions = [
      [0, 1280, "chapel-bg"],
      [1280, 1120, "village-bg"],
      [2400, 1100, "woods-bg"],
      [3500, 1200, "belfry-bg"],
      [4700, 500, "crypt-bg"]
    ];
    for (const [x, width, key] of regions) {
      this.add.tileSprite(x, 0, width, 720, key)
        .setOrigin(0).setScrollFactor(0.22).setTileScale(1, 1);
    }
    this.add.rectangle(2600, 600, this.worldWidth, 240, 0x10151b, 0.24).setDepth(2);
    this.createArchitecture();

    this.platforms = this.physics.add.staticGroup();
    this.addPlatform(2600, 695, this.worldWidth, 90, 0x17191d);
    [
      [620,530,230],[1030,455,190],[1570,540,250],[2110,470,230],
      [2710,535,260],[3180,440,210],[3740,525,270],[4210,465,240],
      [4700,545,300],[5010,455,180]
    ].forEach(([x,y,w]) => this.addPlatform(x,y,w,22,0x28292b));

    this.player = new Player(this, this.save.checkpoint || 160, 575);
    this.physics.add.collider(this.player, this.platforms);

    this.enemies = this.physics.add.group({ allowGravity: true });
    [
      [820,585,700,970],[1420,585,1270,1560],[2300,585,2140,2490],
      [3000,585,2810,3220],[3880,585,3730,4050],[4350,585,4200,4490]
    ].forEach(args => this.spawnEnemy(...args));
    this.spawnCinderling(2580,585,2460,2770);
    this.spawnCinderling(3970,585,3800,4080);
    this.spawnOathbound(4185,575,4100,4380);
    this.spawnMourningWisp(3740,410,3600,3990);
    this.physics.add.collider(this.enemies, this.platforms);
    this.physics.add.collider(this.enemies, this.enemies);

    this.mira = new NPC(this, 410, 620, "mira", "Mira", [
      {name:"Mira",text:"You woke beneath a dead altar. Most things that wake there do not leave."},
      {name:"Ash",text:"Then I suppose I should be grateful for the exception."},
      {name:"Mira",text:"Do not mistake survival for a blessing. The mark on your hand has been seen before."},
      {name:"Ash",text:"By whom?"},
      {name:"Mira",text:"The royal house. They called it a gift. The things below called it a lock."}
    ]);
    this.bram = new NPC(this, 1910, 620, "bram", "Bram", [
      {name:"Bram",text:"That sword is broken in three places. The fourth is probably hiding under the rust."},
      {name:"Ash",text:"It still cuts."},
      {name:"Bram",text:"So does a cracked bottle. Bring me a Bell Shard and I can make the edge remember what it was."},
      {name:"Bram",text:"The Hollowed telegraph their swings. Watch for the red flare, then punish the recovery."}
    ]);
    this.npcs = [this.mira, this.bram];

    this.boss = this.save.bossDefeated ? null : new Bellkeeper(this, 4510, 575);
    if (this.boss) this.physics.add.collider(this.boss, this.platforms);

    this.hud = new HUD(this);
    this.dialogue = new DialogueSystem(this);
    this.keys = this.input.keyboard.addKeys({
      interact: Phaser.Input.Keyboard.KeyCodes.E,
      space: Phaser.Input.Keyboard.KeyCodes.SPACE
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
      if(this.defeated||this.dialogue.active)return;
      this.paused=!this.paused;
      this.physics.world.isPaused=this.paused;
      this.pauseLayer.setVisible(this.paused);
    });
    this.input.keyboard.on("keydown-R", () => {
      if(!this.paused||this.dialogue.active)return;
      SaveSystem.reset();
      this.scene.restart();
    });
    this.input.on("pointerdown", pointer => {
      if(pointer.leftButtonDown()&&!this.paused&&!this.defeated&&!this.dialogue.active){
        this.player.beginAttack(this.time.now,1+this.player.weaponLevel,225,390);
      }
    });

    this.createCheckpoints();
    this.spawnAtmosphere();
    this.hud.announce("THE AIR TASTES OF COLD ASH.");
    document.getElementById("boot-message")?.classList.add("ready");

    if(!this.save.introSeen){
      this.save=SaveSystem.write({introSeen:true});
      this.dialogue.start([
        {name:"Mira",text:"Don't move. Something heard you wake."},
        {name:"Ash",text:"I was hoping for a warmer welcome."},
        {name:"Mira",text:"Stay behind me. If the chapel doors open, run."},
        {name:"Ash",text:"And if they don't?"},
        {name:"Mira",text:"Then we find out what has been knocking."}
      ]);
    }
  }

  createAnimations() {
    this.anims.create({
      key: "ash-idle",
      frames: this.anims.generateFrameNumbers("ash", { start: 0, end: 1 }),
      frameRate: 3,
      repeat: -1
    });
    this.anims.create({
      key: "ash-run",
      frames: this.anims.generateFrameNumbers("ash", { start: 2, end: 3 }),
      frameRate: 9,
      repeat: -1
    });
    this.anims.create({
      key: "ash-jump",
      frames: [{ key: "ash", frame: 4 }],
      frameRate: 1,
      repeat: 0
    });
    this.anims.create({
      key: "ash-fall",
      frames: [{ key: "ash", frame: 5 }],
      frameRate: 1,
      repeat: 0
    });
    this.anims.create({
      key: "ash-attack",
      frames: [{ key: "ash", frame: 6 }],
      frameRate: 1,
      repeat: 0
    });
    this.anims.create({
      key: "ash-heavy",
      frames: [{ key: "ash", frame: 7 }],
      frameRate: 1,
      repeat: 0
    });
  }

  createArchitecture() {
    const g=this.add.graphics().setDepth(4);
    for(let i=0;i<7;i++){
      const x=70+i*198,h=130+((i*47)%170);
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
      g.fillStyle(0x252a30,1);
      g.fillRoundedRect(x,525,38,110,4);
      g.fillStyle(0x6d4b3d,0.3);
      g.fillEllipse(x+19,520,46,18);
    }
    g.lineStyle(12,0x252a30,0.95);
    g.strokeCircle(4510,390,132);
    g.lineStyle(3,0x87745e,0.45);
    g.strokeCircle(4510,390,112);
    g.fillStyle(0x090d12,0.45);
    g.fillCircle(4510,390,104);
  }

  addPlatform(x,y,width,height,color){
    const p=this.add.rectangle(x,y,width,height,color).setStrokeStyle(2,0x49413b,0.8);
    this.platforms.add(p);
    this.add.rectangle(x,y-height/2+2,width,4,0x777066,0.35).setDepth(3);
    return p;
  }

  spawnEnemy(x,y,min,max){
    const enemy=new Hollowed(this,x,y,min,max).setDepth(16);
    this.enemies.add(enemy);
    return enemy;
  }

  spawnOathbound(x,y,min,max){
    const enemy=new Oathbound(this,x,y,min,max);
    this.enemies.add(enemy);
    return enemy;
  }

  spawnCinderling(x,y,min,max){
    const enemy=new Cinderling(this,x,y,min,max);
    this.enemies.add(enemy);
    return enemy;
  }

  spawnMourningWisp(x,y,min,max){
    const enemy=new MourningWisp(this,x,y,min,max);
    this.enemies.add(enemy);
    return enemy;
  }

  spawnDust(x,y,count,color){
    for(let i=0;i<count;i++){
      const dot=this.add.circle(x,y,Phaser.Math.Between(2,4),color,Phaser.Math.FloatBetween(0.35,0.8)).setDepth(30);
      this.tweens.add({
        targets:dot,x:x+Phaser.Math.Between(-42,42),y:y+Phaser.Math.Between(-35,25),
        alpha:0,scale:0.1,duration:Phaser.Math.Between(240,520),onComplete:()=>dot.destroy()
      });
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

  spawnBellWave(x,direction,bothDirections=false){
    const directions=bothDirections?[-1,1]:[direction];
    for(const dir of directions){
      const ring=this.add.ellipse(x+dir*54,650,54,18,0x9b7561,0.18)
        .setStrokeStyle(3,0xd1aa86,0.85).setDepth(15);
      this.bellWaves.push({ring,direction:dir,speed:bothDirections?310:370,age:0,hit:false});
    }
    this.cameras.main.shake(110,0.0028);
  }

  updateBellWaves(time,delta){
    for(let i=this.bellWaves.length-1;i>=0;i--){
      const wave=this.bellWaves[i];
      wave.age+=delta;
      wave.ring.x+=wave.direction*wave.speed*delta/1000;
      wave.ring.y=650+Math.sin(wave.age/42)*3;
      wave.ring.scaleX=1+Math.min(0.35,wave.age/1800);
      wave.ring.setAlpha(Math.max(0.18,0.9-wave.age/2600));
      if(!wave.hit&&Math.abs(wave.ring.x-this.player.x)<34&&Math.abs(this.player.y-585)<105){
        wave.hit=true;
        this.player.takeDamage(1,wave.ring.x,time);
        wave.ring.setStrokeStyle(4,0xe4c09a,1);
      }
      if(wave.age>2600||wave.ring.x<0||wave.ring.x>this.worldWidth){
        wave.ring.destroy();
        this.bellWaves.splice(i,1);
      }
    }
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

  updateCheckpoints(){
    for(const cp of this.checkpoints){
      const near=Math.abs(this.player.x-cp.x)<52&&Math.abs(this.player.y-620)<100;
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
    if(this.bram.near){
      if(this.save.bellShard&&this.save.weaponLevel<1){this.reforgeWeapon();return;}
      this.bram.interact();
      return;
    }
    const cp=this.checkpoints.find(c=>Math.abs(this.player.x-c.x)<60);
    if(cp){
      this.save=SaveSystem.write({checkpoint:cp.x});
      this.hud.announce("YOUR MARK IS REMEMBERED.");
    }
  }

  reforgeWeapon(){
    this.save=SaveSystem.write({bellShard:false,weaponLevel:1});
    this.player.upgradeWeapon(1);
    this.hud.announce("THE MOURNING EDGE REMEMBERS.");
    this.dialogue.start([
      {name:"Bram",text:"Hold still. This shard has a pulse. It needs to be folded into the old steel, not hammered through it."},
      {name:"Ash",text:"And now?"},
      {name:"Bram",text:"Now the blade can bite through things it could only scratch before. Try not to waste it."}
    ]);
  }

  onEnemyDefeated(){this.hud.announce("THE HOLLOWED FALLS QUIET.");}

  onBellkeeperDefeated(){
    this.save=SaveSystem.write({bossDefeated:true,bellShard:true,dashUnlocked:true});
    this.player.unlockDash();
    this.boss=null;
    this.hud.announce("BELL SHARD ACQUIRED. ASHEN DASH UNSEALED.");
    this.dialogue.start([
      {name:"Ash",text:"A royal crest. Beneath all that rust."},
      {name:"Mira",text:"The royal family called the mark a blessing. The things below called it a prison."},
      {name:"Ash",text:"And what does that make me?"},
      {name:"Mira",text:"The question they buried with the king."}
    ]);
  }

  onChapterComplete(){
    if(this.chapterComplete)return;
    this.chapterComplete=true;
    this.physics.world.isPaused=true;
    this.add.rectangle(640,360,1280,720,0x08090d,0.88).setScrollFactor(0).setDepth(250);
    this.add.text(640,270,"ASHENVEIL",{
      fontFamily:"Cinzel, serif",fontSize:"15px",color:"#a98a72",letterSpacing:8
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.add.text(640,330,"CHAPTER I COMPLETE",{
      fontFamily:"Cinzel, serif",fontSize:"34px",color:"#e4d8c8",letterSpacing:5
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.add.text(640,395,"THE BELLS HAVE FALLEN SILENT. SOMETHING ELSE HAS BEGUN TO SING.",{
      fontFamily:"Inter, sans-serif",fontSize:"11px",color:"#a99d91",letterSpacing:2
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.add.text(640,465,"PRESS R TO BEGIN AGAIN",{
      fontFamily:"Inter, sans-serif",fontSize:"10px",color:"#8c8178",letterSpacing:3
    }).setOrigin(0.5).setScrollFactor(0).setDepth(251);
    this.input.keyboard.once("keydown-R",()=>{SaveSystem.reset();this.scene.restart();});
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
    if(this.paused||this.defeated||this.chapterComplete)return;
    if(this.dialogue.active){this.dialogue.update(time,delta);return;}
    if(Phaser.Input.Keyboard.JustDown(this.keys.interact))this.interact();
    this.player.update(time,delta);
    const region=this.player.x<1280?"THE BROKEN CHAPEL":
      this.player.x<2400?"ASHEN VILLAGE":
      this.player.x<3500?"WEEPING WOODS":
      this.player.x<4700?"THE DROWNED BELFRY":"BELLKEEPER'S CRYPT";
    if(this.hud.title.text!==region)this.hud.title.setText(region);
    for(const enemy of this.enemies.getChildren())if(enemy.active)enemy.update(time,this.player,delta);
    for(const npc of this.npcs)npc.update(this.player);
    this.updateCheckpoints();
    if(this.boss&&this.player.x>4050)this.boss.awaken();
    if(this.boss?.active)this.boss.update(time,this.player);
    this.updateBellWaves(time,delta);
    if(this.save.bossDefeated&&this.player.x>5070)this.onChapterComplete();
    for(const e of this.embers){
      e.mote.y-=e.speed*delta/1000;
      e.mote.x+=Math.sin(time/1100+e.phase)*e.sway*delta/1000;
      if(e.mote.y<30){e.mote.y=700;e.mote.x=Phaser.Math.Between(0,this.worldWidth);}
    }
  }
}
