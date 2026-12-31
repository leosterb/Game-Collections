export const moves={
 jump:['Jump','Hop over the fence.','Space'],duck:['Duck','Bend both knees and lower your hips.','↓'],
 left:['Step left','Step left of your starting spot.','←'],right:['Step right','Step right of your starting spot.','→'],
 center:['Center','Return to your standing spot.','C'],
 punchL:['Left punch','Punch forward with your left hand.','A'],
 punchR:['Right punch','Punch forward with your right hand.','D'],
 kick:['Kick','Lift a knee and extend your foot gently.','K'],
 slash:['Slash','Sweep one arm quickly across your chest.','S'],
 charge:['Charge','Hold both hands above your head.','Q'],
 blast:['Blast','After charging, push both hands toward the camera.','E'],
 shield:['Shield','Cross your wrists over your chest.','F']
};
export const hazards={
 fence:['Jump','jump'],beam:['Duck','duck'],crate:['Punch','punchR'],
 rock:['Kick','kick'],wall:['Slash','slash'],orb:['Dodge','left']
};
export const cooldowns={slash:3,blast:10,shield:7};
export const keys={Space:'jump',ArrowUp:'jump',ArrowDown:'duck',ArrowLeft:'left',ArrowRight:'right',
 KeyA:'punchL',KeyD:'punchR',KeyK:'kick',KeyS:'slash',KeyQ:'charge',KeyE:'blast',KeyF:'shield',KeyC:'center'};
export const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
export class Run{
  constructor(signal=()=>{},practice=false){
    this.signal=signal;this.practice=practice;
    this.time=0;this.distance=0;this.speed=10;this.score=0;this.coins=0;
    this.combo=0;this.lives=3;this.x=this.lane=0;this.objects=[];
    this.spawnIn=1.35;this.count=0;this.anim={};this.cool={slash:0,blast:0,shield:0};
    this.shield=0;this.charged=0;this.flash=0;this.hurt=0;
    this.ducking=false;this.trail=0;this.leg=1;
    this.bag=[];this.lastType='';
  }
  get multiplier(){return Math.min(5,1+Math.floor(this.combo/3))}
  get next(){return this.objects.find(o=>o.type!=='coin'&&!o.done)}
  eta(obj){return obj.z/this.speed}
  // The first six obstacles teach each interaction. Later sets are shuffled.
  schedule(){
    const intro=['fence','crate','orb','beam','rock','wall'];
    if(!this.bag.length)this.bag=[...intro];
    let type=this.count<intro.length?intro[this.count]:
      this.bag.splice(Math.floor(Math.random()*this.bag.length),1)[0];
    if(type===this.lastType)type=type==='orb'?'crate':'orb';
    if(type==='wall'&&this.cool.slash>1.4)type='orb';
    this.lastType=type;this.count++;
    const lead=Math.max(2.4,3.25-this.time*.005);
    const gap=Math.max(2.72,4.45-this.time*.012);
    const lane=this.lane;
    this.objects.push({type,z:this.speed*lead,lane});
    this.spawnIn=gap+(['rock','fence','beam'].includes(type)?.36:0);
    // A short trail between challenges rewards moving to a free lane.
    const coins=type==='orb'?(lane===0?(Math.random()<.5?-1:1):0):
      this.count===1?0:Math.floor(Math.random()*3)-1;
    for(let i=0;i<3;i++)this.objects.push({type:'coin',z:this.speed*(lead+.65+i*.32),lane:coins});
  }
  hit(o,kind){
    if(o.done)return;
    o.done=true;this.combo++;
    const points=(kind==='shield'?35:100)*this.multiplier;
    this.score+=points;
    this.signal('clear',{...o,points,kind});
  }
  move(name,absolute=false,leg=1){
    if(this.lives<=0)return false;
    const o=this.next,eta=o?this.eta(o):Infinity;
    if(['left','right','center'].includes(name)){
      const dir=name==='center'?0:name==='left'?-1:1;
      this.lane=absolute||!dir?dir:clamp(this.lane+dir,-1,1);
      if(this.practice&&!absolute&&this.lane===0)name='center';
    }else if(name==='charge'){
      if(this.cool.blast>0||this.charged>0)return false;
      this.charged=4;
    }else if(cooldowns[name]){
      if(this.cool[name]>0||(name==='blast'&&!this.charged))return false;
      this.cool[name]=cooldowns[name];
      if(name==='shield')this.shield=2.9;
      if(name==='blast'){
        this.charged=0;this.flash=.65;
        for(const obj of this.objects)if(obj.type!=='coin'&&!obj.done)this.hit(obj,'blast');
      }
      if(name==='slash'){
        this.trail=.56;
        for(const obj of this.objects)if(obj.type!=='coin'&&!obj.done&&obj.z<=this.speed*3.5&&
          (obj.type!=='orb'||obj.lane===this.lane))this.hit(obj,'slash');
      }
    }else if(name==='jump'||name==='duck'){
      if(this.anim[name]>0)return false;
      this.anim[name==='jump'?'duck':'jump']=0;
      const aligned=o&&hazards[o.type][1]===name&&eta<1.75;
      const duration=aligned?Math.max(1,eta+.38):.92;
      this.anim[name]=duration;this.anim[name+'Max']=duration;
    }else if(name.startsWith('punch')||name==='kick'){
      if(this.anim.strike>.29)return false;
      this.anim.strike=.51;this.anim.hand=name;this.leg=leg;
      if(o&&eta<=1.9&&((o.type==='crate'&&name.startsWith('punch'))||
         (o.type==='rock'&&name==='kick')))this.hit(o,name);
    }else return false;
    if(name==='slash'||name==='blast'){this.anim.power=name;this.anim.release=.57}
    this.signal('move',name);
    return true;
  }
  update(dt){
    if(this.lives<=0)return;
    this.time+=dt;
    this.speed=10+8*(1-Math.exp(-this.time/95));
    this.distance+=dt*this.speed;
    this.x+=(this.lane-this.x)*(1-Math.exp(-15*dt));
    for(const k of ['jump','duck','strike','release'])this.anim[k]=Math.max(0,(this.anim[k]||0)-dt);
    for(const k of ['flash','hurt','trail','shield','charged'])this[k]=Math.max(0,this[k]-dt);
    for(const k in this.cool)this.cool[k]=Math.max(0,this.cool[k]-dt);
    if(this.practice)return;
    this.spawnIn-=dt;
    if(this.spawnIn<=0)this.schedule();
    for(const o of this.objects){
      o.z-=this.speed*dt;
      if(o.done||o.z>0)continue;
      if(o.type==='coin'){
        if(Math.abs(this.x-o.lane)<.53){
          this.coins++;this.score+=10*this.multiplier;
          this.signal('coin',o);
        }
        o.done=true;continue;
      }
      if(o.type==='orb'&&Math.abs(this.x-o.lane)>.52)this.hit(o,'dodge');
      else if(o.type==='fence'&&this.anim.jump>0)this.hit(o,'jump');
      else if(o.type==='beam'&&(this.anim.duck>0||this.ducking))this.hit(o,'duck');
      else if(this.shield>0)this.hit(o,'shield');
      else{
        // A small late window compensates for the last camera frame in flight.
        if(o.z>-.14*this.speed)continue;
        this.combo=0;this.lives--;this.hurt=.52;o.done=true;
        this.signal('hurt',o);
        if(!this.lives){this.signal('end');break}
      }
    }
    this.objects=this.objects.filter(o=>!o.done);
  }
}
