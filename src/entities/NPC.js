export class NPC extends Phaser.GameObjects.Container {
  constructor(scene,x,y,key,name,lines,accent=0xb68b70) {
    super(scene,x,y);
    scene.add.existing(this);
    this.scene=scene;
    this.npcName=name;
    this.lines=lines;
    this.sprite=scene.add.image(0,0,key).setOrigin(0.5,1);
    this.add(this.sprite);
    this.prompt=scene.add.text(0,-116,"E  ·  SPEAK",{
      fontFamily:"Inter, sans-serif",fontSize:"10px",color:"#e3d1bd",letterSpacing:2,
      backgroundColor:"#10141bcc",padding:{x:8,y:6}
    }).setOrigin(0.5).setAlpha(0);
    this.add(this.prompt);
    this.accent=accent;
    this.setDepth(22);
    this.near=false;
  }

  update(player) {
    if(!this.active||!player?.active)return;
    this.near=Phaser.Math.Distance.Between(this.x,this.y-48,player.x,player.y)<112;
    const canUpgrade=this.npcName==="Bram"&&this.scene.save.bellShard&&this.scene.save.weaponLevel<1;
    this.prompt.setText(canUpgrade?"E  ·  REFORGE":"E  ·  SPEAK");
    this.prompt.setAlpha(this.near?1:0);
    this.sprite.setTint(this.near?0xffffff:0xd0c9bf);
  }

  interact() {
    if(!this.near||this.scene.dialogue.active)return false;
    this.scene.dialogue.start(this.lines);
    return true;
  }
}
