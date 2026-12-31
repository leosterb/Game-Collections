// Landmarks use a mirrored display space in image-height units. Depth is positive
// toward the lens. MediaPipe's metric world coordinates avoid image aspect bias.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const mean=(a,b)=>(a+b)/2;
const length=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const middle=(a,b)=>({x:mean(a.x,b.x),y:mean(a.y,b.y)});
const bend=(a,b,c)=>{
  const d=(a.x-b.x)*(c.x-b.x)+(a.y-b.y)*(c.y-b.y);
  return Math.acos(clamp(d/Math.max(.00001,length(a,b)*length(c,b)),-1,1))*180/Math.PI;
};
function median(a){return [...a].sort((x,y)=>x-y)[a.length>>1]}
function sample(points,world,aspect){
  if(!points||points.length<33)return null;
  const p=points.map(({x,y,z,visibility},i)=>({
    x:(1-x)*aspect,y,z:world?.[i]?.z ?? z*aspect,v:visibility??1
  }));
  const sh=middle(p[11],p[12]),hip=middle(p[23],p[24]),ankle=middle(p[27],p[28]);
  const w=length(p[11],p[12]),sw=world?Math.hypot(world[11].x-world[12].x,world[11].z-world[12].z):w;
  return {p,sh,hip,ankle,w,sw,aspect,h:ankle.y-p[0].y,cx:mean(sh.x,hip.x)};
}
const visible=(p,ids,min=.45)=>ids.every(i=>p[i].v>=min&&p[i].y>0&&p[i].y<1);
function ready(s,strict){
  if(!s||!visible(s.p,[0,11,12,23,24],.5))return 'Step into view';
  const {p,h,w,sh,cx,hip,ankle,aspect}=s;
  if(!visible(p,[25,26,27,28],.38)||p[0].y<.053||Math.max(p[27].y,p[28].y)>.97||
      ![0,11,12,23,24,27,28].every(i=>p[i].x>.005&&p[i].x<aspect-.005))
    return 'Move farther back';
  if(!strict)return '';
  if(h<.38)return 'Move closer';
  if(h>.84||p[0].y<.09||Math.max(p[31].y,p[32].y)>.99)return 'Move farther back';
  if(Math.abs(cx-aspect/2)>Math.min(.11*aspect,w*.6))return 'Center your body';
  if(Math.abs(sh.x-hip.x)>w*.28||Math.abs(ankle.x-hip.x)>w*.5||
      w<h*.14||hip.y-sh.y<h*.2||ankle.y-hip.y<h*.41||
      [0,1].some(i=>bend(p[23+i],p[25+i],p[27+i])<148))return 'Stand straight';
  if(!visible(p,[15,16],.4)||Math.min(p[15].y,p[16].y)<sh.y+w*.5)return 'Relax both arms';
  return '';
}

export class Motion {
  constructor(){this.sensitivity=1;this.reset()}
  reset(){
    this.base=null;this.samples=[];this.lastFull=-Infinity;this.flush();
  }
  flush(){
    this.history=[];this.until={};this.latched={};this.lane=0;
    this.upSince=null;this.crossSince=null;this.charge=false;
    this.chargedAt=-Infinity;this.down=false;this.squatEnd=-Infinity;this.lastPose=null;
  }
  calibrate(s,t){
    const prompt=ready(s,true);
    if(prompt){this.samples=[];return {prompt,progress:0}}
    const first=this.samples[0];
    if(first&&(t-this.samples.at(-1).t>450||Math.abs(first.cx-s.cx)>s.w*.22||
        Math.abs(first.hip.y-s.hip.y)>s.h*.045))this.samples=[];
    this.samples.push({...s,t});
    const progress=Math.min(1,(t-this.samples[0].t)/1150);
    if(progress===1&&this.samples.length>=6){
      const med=f=>median(this.samples.map(f));
      this.base={h:med(a=>a.h),w:med(a=>a.w),sw:med(a=>a.sw),cx:med(a=>a.cx),
        hip:med(a=>a.hip.y),ankle:med(a=>a.ankle.y),sh:med(a=>a.sh.y),
        feet:[0,1].map(i=>med(a=>a.p[23+i].z-a.p[27+i].z)),aspect:s.aspect};
      this.samples=[];this.flush();
      return {prompt:'Ready',progress:1};
    }
    return {prompt:'Hold still',progress};
  }
  update(points,world,aspect,t){
    const s=sample(points,world,aspect);
    if(this.base&&Math.abs(this.base.aspect-aspect)>.09)this.reset();
    const problem=ready(s,false);
    if(!problem)this.lastFull=t;
    const out={events:[],visible:!problem,lost:t-this.lastFull>850,raised:0,lane:this.lane};
    if(!this.base)return {...out,...this.calibrate(s,t)};
    if(problem){
      if(t-this.lastFull>250)this.flush();
      return {...out,prompt:problem};
    }
    const b=this.base,k=1/clamp(this.sensitivity,.75,1.35);
    if(this.lastPose&&t-this.lastPose.t>380)this.flush();
    const prev=this.lastPose,alpha=prev?clamp(1-Math.exp(-(t-prev.t)/42),.36,.96):1;
    const p=s.p.map((v,i)=>{
      const old=prev?.p[i];
      if(!old||old.v<.34||v.v<.34)return v;
      const mix=key=>v[key]*alpha+old[key]*(1-alpha);
      return {x:mix('x'),y:mix('y'),z:mix('z'),v:v.v};
    });
    const sh=middle(p[11],p[12]),hip=middle(p[23],p[24]),ankle=middle(p[27],p[28]);
    const x=(.72*hip.x+.28*sh.x-b.cx)/b.w;
    const armed=visible(p,[15,16],.37);
    const a=[0,1].map(i=>{
      const shoulder=p[11+i],el=p[13+i],hand=p[15+i],foot=p[27+i],knee=p[25+i];
      return {ok:visible(p,[13+i,15+i],.35),rx:(hand.x-sh.x)/b.w,
        y:(hand.y-sh.y)/b.w,reach:(shoulder.z-hand.z)/b.sw,fore:(el.z-hand.z)/b.sw,
        knee:(hip.y-knee.y)/b.h,foot:(b.ankle-foot.y)/b.h,
        kick:(p[23+i].z-foot.z-b.feet[i])/b.sw,
        leg:bend(p[23+i],knee,foot),side:Math.abs(foot.x-p[23+i].x)/b.w};
    });
    const h=(b.hip-hip.y)/b.h,head=(b.sh-sh.y)/b.h,feet=(b.ankle-ankle.y)/b.h;
    const pose={p,t,h,head,feet,a};
    this.lastPose=pose;
    this.history=this.history.filter(f=>t-f.t<=320);
    const recent=this.history.filter(f=>t-f.t<=245);
    const prior=recent[0]||this.history[0]||pose;
    const dt=Math.max(.05,(t-prior.t)/1000);
    this.history.push(pose);
    const emit=(name,delay=380)=>{
      if(t<(this.until[name]||0))return;
      this.until[name]=t+delay;out.events.push(name);
    };
    const boundary=clamp(.61*k,.43,.77);
    const lane=Math.abs(x)>boundary?Math.sign(x):Math.abs(x)<boundary*.55?0:this.lane;
    if(lane!==this.lane){this.lane=lane;out.events.push(['left','center','right'][lane+1])}
    out.lane=lane;
    const raised=armed&&a.every(v=>v.y<-.52);
    if(!raised)this.upSince=null;
    else if(this.upSince==null)this.upSince=t;
    out.armsUp=raised;out.raised=raised?t-this.upSince:0;
    if(out.raised>=430&&!this.charge){
      this.charge=true;emit('charge');
    }
    if(raised)this.chargedAt=t;
    if(this.charge&&t-this.chargedAt>4000)this.charge=false;
    const pushed=armed&&a.every(v=>v.ok&&v.reach>1.01*k&&v.fore>.32&&Math.abs(v.rx)<1.24&&Math.abs(v.y-.22)<.76);
    if(this.charge&&pushed&&a.every((v,i)=>this.history.some(f=>v.reach-f.a[i].reach>.32*k))){
      emit('blast',1000);this.charge=false;
    }
    // Require actual wrist reversal on opposite sides of the chest.
    const crossed=armed&&a[0].rx>.06&&a[1].rx<-.06&&a.every(v=>v.y>-.48&&v.y<1.04);
    if(!crossed){this.crossSince=null;this.latched.shield=false}
    else if(this.crossSince==null)this.crossSince=t;
    if(crossed&&t-this.crossSince>=155&&!this.latched.shield){
      emit('shield',800);this.latched.shield=true;
    }
    const squatting=h<-.075*k&&head<-.06*k&&(a.some(v=>v.leg<160)||h<-.12*k||head<-.13*k);
    if(squatting&&!this.down){this.down=true;emit('duck')}
    if(this.down&&h>-.038){this.chargedAt=-Infinity;this.down=false;this.squatEnd=t}
    out.duck=this.down;
    // Both feet must leave the baseline, and hips must rise above standing.
    if(Math.abs(h)<.035&&feet<.027)this.latched.jump=false;
    if(!this.down&&(t-this.squatEnd>380||a.every(v=>v.foot>.047*k))&&!this.latched.jump&&h>.04*k&&head>.024*k&&
       a.every(v=>v.foot>.023*k)&&(h-prior.h)/dt>.18*k){
      emit('jump',550);this.latched.jump=true;
    }
    for(let i=0;i<2;i++){
      const v=a[i],old=prior.a[i],other=a[1-i];
      if(v.foot<.045)this.latched['kick'+i]=false;
      if(!this.down&&!this.latched['kick'+i]&&other.foot<.05&&v.foot>.095*k&&
         (v.foot-old.foot)/dt>.32*k&&(v.kick>.59*k||v.side>.84*k&&v.leg>128)){
        emit('kick',520);this.latched['kick'+i]=true;out.leg=i;
      }
      const dx=Math.abs(v.rx-old.rx),dz=v.reach-old.reach;
      if(v.reach<.53||v.y>1.14)this.latched['hit'+i]=false;
      if(!v.ok||!old.ok||raised||pushed||crossed||this.charge||t-this.chargedAt<430||
         Math.abs(v.y-.22)>.92||this.down||t<(this.until.arm||0))continue;
      // Horizontal sweeps have high lateral travel and low forward acceleration.
      if(dx>.84*k&&dx/dt>3.75*k&&Math.abs(v.y-old.y)<.76&&dx>Math.abs(dz)*1.16&&
         Math.abs(old.y)<1.05&&other.y>-.55&&Math.abs(other.rx-prior.a[1-i].rx)<.59){
        emit('slash',600);this.until.arm=t+360;
      }else if(!this.latched['hit'+i]&&v.reach>.86*k&&v.fore>.24&&dz>.32*k&&
          dz/dt>1.65*k&&dx<.76&&dz>dx*.85&&other.reach<.81){
        emit(i?'punchR':'punchL');this.latched['hit'+i]=true;this.until.arm=t+220;
      }
    }
    return out;
  }
}
