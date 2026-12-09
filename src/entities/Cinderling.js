export class Cinderling extends Phaser.Physics.Arcade.Sprite {
  constructor(scene,x,y,patrolMin,patrolMax) {
    super(scene,x,y,"hollowed");
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setDepth(17).setScale(0.62).setTint(0xd8794f);
    this.setSize(30,48).setOffset(21,34);
    this.body.setCollideWorldBounds(true);
    this.maxHealth=2;
    this.health=2;
    this.patrolMin=patrolMin;
    this.patrolMax=patrolMax;
    this.direction=-1;
    this.state="skitter";
    this.stateUntil=0;
    this.speed=105;
    this.hitThisLeap=false;
    this.dead=false;
    this.emberGlow=scene.add.graphics().setDepth(16);
  }

  update(time,player) {
    if(!this.active||this.dead)return;
    const dx=player.x-this.x;
    const distance=Math.abs(dx);
    const vertical=Math.abs(player.y-this.y);
    if(this.state==="tell") {
      this.setVelocity(0,0);
      this.drawTell(time);
      if(time>=this.stateUntil) {
        this.state="leap";
        this.stateUntil=time+430;
        this.hitThisLeap=false;
        this.direction=dx<0?-1:1;
        this.setVelocity(this.direction*310,-390);
        this.scene.spawnDust(this.x,this.y,8,0xd8794f);
      }
    } else if(this.state==="leap") {
      this.emberGlow.clear();
      this.emberGlow.fillStyle(0xe8874d,0.17);
      this.emberGlow.fillCircle(this.x,this.y,27);
      if(!this.hitThisLeap&&distance<38&&vertical<56) {
        this.hitThisLeap=true;
        player.takeDamage(1,this.x,time);
        this.setVelocityX(this.direction*-145);
      }
      if(time>=this.stateUntil||(this.body.blocked.down&&this.body.velocity.y>=0)) {
        this.state="recover";
        this.stateUntil=time+510;
        this.setVelocityX(0);
      }
    } else if(this.state==="recover") {
      this.setVelocityX(0);
      if(time>=this.stateUntil)this.state="skitter";
    } else if(distance<235&&vertical<150) {
      this.direction=dx<0?-1:1;
      this.state="tell";
      this.stateUntil=time+560;
      this.setVelocityX(0);
    } else {
      if(this.x<this.patrolMin)this.direction=1;
      if(this.x>this.patrolMax)this.direction=-1;
      this.setVelocityX(this.direction*this.speed);
      if(this.body.blocked.down&&Math.abs(this.body.velocity.x)>20&&Math.random()<0.012) {
        this.setVelocityY(-115);
      }
    }
    this.setFlipX(this.direction<0);
  }

  drawTell(time) {
    this.emberGlow.clear();
    const pulse=1+Math.sin(time/42)*0.12;
    this.emberGlow.fillStyle(0xe8874d,0.18);
    this.emberGlow.fillCircle(this.x,this.y,30*pulse);
    this.emberGlow.lineStyle(2,0xf2a16a,0.85);
    this.emberGlow.strokeCircle(this.x,this.y,22*pulse);
  }

  takeDamage(amount,knockback) {
    if(this.dead)return;
    this.health-=amount;
    this.setTint(0xffd2a8);
    this.scene.time.delayedCall(110,()=>{if(this.active&&!this.dead)this.setTint(0xd8794f);});
    this.state="recover";
    this.stateUntil=this.scene.time.now+280;
    this.setVelocity(knockback*220,-160);
    this.scene.spawnDust(this.x,this.y,7,0xd8794f);
    if(this.health<=0) {
      this.dead=true;
      this.scene.spawnDust(this.x,this.y,16,0xe8874d);
      this.scene.tweens.add({targets:this,alpha:0,scale:0.1,duration:220,onComplete:()=>this.destroy()});
      this.scene.onEnemyDefeated();
    }
  }

  destroy(fromScene) {
    this.emberGlow?.destroy();
    super.destroy(fromScene);
  }
}
