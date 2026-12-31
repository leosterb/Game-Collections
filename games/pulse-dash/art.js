// Hand-drawn vector sprites. All local coordinates are independent of render scale.
import {clamp} from './engine.js';
let c;
const ink='#101938',white='#f6ffff',aqua='#43fff6',gold='#ffc632',blue='#3064ef';
const tau=Math.PI*2;
function set(ctx){c=ctx;c.lineJoin='round';c.lineCap='round'}
function group(x,y,s,fn,rot=0,sy=s){
  c.save();c.translate(x,y);if(rot)c.rotate(rot);c.scale(s,sy);fn();c.restore();
}
function fade(n,fn){c.save();c.globalAlpha*=clamp(n);fn();c.restore()}
function grad(y,Y,...colors){
  const g=c.createLinearGradient(0,y,0,Y);
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g;
}
function style(fill,stroke,w=1){
  if(fill){c.fillStyle=fill;c.fill()}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
}
function circle(x,y,r,col,stroke,w,ry=r){
  c.beginPath();c.ellipse(x,y,r,ry,0,0,tau);style(col,stroke,w)
}
function halo(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  circle(x,y,r,g);
}
function box(x,y,w,h,col,r=0,stroke,lw){
  if(!r){c.fillStyle=col;c.fillRect(x,y,w,h);return}
  c.beginPath();r=Math.min(r,w/2,h/2);
  c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);
  c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath();style(col,stroke,lw);
}
function poly(a,fill,stroke,w){
  c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);
  if(fill)c.closePath();style(fill,stroke,w)
}
const paths=new Map();
function path(d,fill,stroke,w=1){
  if(!paths.has(d))paths.set(d,new Path2D(d));
  const obj=paths.get(d);
  if(fill){c.fillStyle=fill;c.fill(obj)}
  if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke(obj)}
}
function bolt(x,y,s,col){
  group(x,y,s,()=>path('M1-17L-12 3L-3 3L-7 17L12-5H3L8-17Z',col))
}
function star(x,y,s,col){
  group(x,y,s,()=>path('M0-12Q1-1 9 0Q1 1 0 12Q-1 1-9 0Q-1-1 0-12',col))
}
function segment(a,b,r,armor){
  const [x,y]=a,dy=b[1]-y,dx=b[0]-x,L=Math.hypot(dx,dy);
  group(x,y,1,()=>{
    box(-r,0,2*r,L+3,ink,r*.7);
    box(-r*.57,1,r*.9,L-1,'#374677',r*.42);
    if(armor){
      const w=r*1.25;
      poly([-w,3,-w*.64,-2,w*.77,-1,w,6,w*.74,L-2,-w*.73,L],grad(0,L,white,'#9cc8ee','#5682ac'),ink,3);
      poly([-w*.78,4,0,2,-w*.28,L-6,-w*.6,L-6],white);
      poly([-w*.72,L-9,w*.8,L-11,w*.68,L-4,-w*.7,L-3],blue);
    }
  },-Math.atan2(dx,dy));
}
function shoe(x,y,s,rot,back){
  group(x,y,s,()=>{
    path('M-13-9Q-7-16 9-12L13-5L24 1L23 11Q9 16-15 10Z',grad(-10,10,'#ffec54','#ffa00d','#f36415'),ink,3.8);
    path('M-15 4Q-6 12 24 4L24 11Q9 16-15 10Z',back?'#577ed1':'#e4f8ff',ink,2.2);
    path('M-11-6L6-10L11-5L1-4L-2 1L-10 1Z',ink);
    path('M-10-4L1-5L-2-1L-9-1Z',aqua);
    if(back)box(-10,7,19,4,aqua,2);
  },rot,Math.abs(s));
}
function fist(x,y,s,rot=0){
  group(x,y,s,()=>{
    box(-11,4,22,12,'#88a3d7',4,ink,3);
    path('M-14 6L-17-4L-12-13Q-5-18 10-14L15-8L13 5L6 12L-9 10Z',grad(-14,10,'#ffec6b','#ffad10','#f75815'),ink,3.4);
    path('M-11-7L-9-11L5-12L8-9Z','#fffab9');
    path('M-10 3L-4 6L10 2L11 7L4 11L-8 9Z','#e45712');
    box(7,-2,10,11,gold,4,ink,2.6);
    path('M-6-6V-1M1-7V-2',null,'#b54d22',2.3)
  },rot,Math.abs(s));
}
// Bolt's helmet has two views, jointed ear guards, and an illuminated visor.
function helmet(back,turn,t){
  group(turn*5,-156,1,()=>{
    const shell=grad(-50,40,'#fff','#eafcff','#93c7ec','#4676b0');
    path('M-57 1Q-58-50-5-53Q50-56 56-10L53 22Q43 44 0 47Q-49 45-56 19Z',shell,ink,4.6);
    path('M-48-23Q-32-54 11-47Q-27-40-48-23Z',white);
    path('M-26-47Q-15-53 1-52Q21-45 24-20L-7-17Q-10-39-26-47Z',grad(-48,-16,'#ffea5b','#ffa400'),ink,2.6);
    path('M-17-48Q-4-44 0-24L8-24Q5-41-6-49Z','#fff798');
    if(back){
      path('M-55-9L-25 0H22L54-11L51 23L29 34L-27 34L-51 23Z',ink);
      box(-32,6,64,18,'#254272',7);
      box(-25,10,50,6,aqua,3);
      box(-13,25,26,4,'#466497',2);
      path('M-8-46Q-3-34-4-5H13Q14-34 8-46Z',gold);
    }else{
      path('M-49-9Q-44-21-20-21L25-18Q51-17 49 5Q47 32 11 35L-17 33Q-54 32-49-9Z',grad(-18,30,'#374592','#121939','#0a112b'),ink,4);
      path('M-44-5Q-45-17-22-18L26-14Q-23-14-44-5Z','#7dfdff');
      path('M-21-15L-2-15L-26 27L-39 20Z','#ffffff13');
      const blink=Math.sin(t*2.4)>.994;
      for(const x of [-26,13]){
        halo(x,5,22,'#00ecff7a');
        box(x-5,blink?6:-4,11,blink?3:22,aqua,6);
        if(!blink)box(x-3,-3,5,9,white,3);
      }
      path('M-13 22Q-6 28 0 22',null,aqua,2.6);
      path('M-48 20L-29 31L-18 40L-41 33Z',white);
    }
    for(const sign of [-1,1])group(sign*51,7,sign,()=>{
      path('M-4-13L6-28L13-23L14 8L6 22L-4 17Z','#668acc',ink,3);
      path('M-5-10L7-13L13-6L11 9L3 16L-7 11Z',gold,ink,3);
      box(-1,-6,7,15,ink,3);box(1,-4,3,10,aqua,1);
      path('M5-20L9-37L15-39L11-18Z',white,ink,2.5)
    },0,1);
  },turn*.065);
}
function hero(t,run,front,lean=0){
  const anim=run.anim||{},phase=t*(front?6:10.5),stride=Math.sin(phase);
  const duck=run.ducking||anim.duck>0,jump=anim.jump>0;
  const punch=Math.sin(Math.PI*clamp(anim.strike/.51||0)),kick=anim.hand==='kick'?punch:0;
  const power=Math.sin(Math.PI*clamp(anim.release/.57||0));
  const bounce=duck?56:jump?2:Math.abs(Math.cos(phase))*6-4;
  const lift=front?Math.sin(t*4)*4:0;
  const hip=[0,-72+bounce*.69];
  const leg=i=>{
    let a=[i*15,hip[1]],b=[i*21,-42-13*i*stride],f=[i*(19+stride*9),-13-30*Math.max(0,i*stride)];
    if(front){b=i===-1?[-34,-60+lift]:[29,-37];f=i===-1?[-32,-30+lift]:[50,-13-lift]}
    if(jump||duck){b=[i*40,hip[1]+3];f=[i*26,hip[1]+(jump?26:22)]}
    if(kick&&(i===run.leg)){b=[i*(23+kick*23),-42-40*kick];f=[i*(20+kick*58),-14-kick*102]}
    segment(a,b,12,false);circle(...b,11,'#4262b9',ink,3);
    segment(b,f,11,true);
    shoe(f[0],f[1],i*(front&&i===-1?1.36:1),i*(jump?.26:front?-.15:stride*.16),!front)
  };
  const arm=i=>{
    const s=[i*26,-105],attack=(anim.hand===(i===-1?'punchL':'punchR'))?punch:0;
    let elbow=[i*37,-77+12*i*stride],hand=[i*46,-87+30*i*stride],scale=1;
    if(front){
      elbow=i===-1?[-38,-79]:[53,-77];
      hand=i===-1?[-57,-101+lift]:[65,-56-lift];scale=i===-1?1.58:.95;
    }
    if(jump||duck){elbow=[i*53,-92];hand=[i*70,duck?-74:-121]}
    if(run.charged){elbow=[i*49,-120];hand=[i*69,-171+lift]}
    if(run.shield){elbow=[i*41,-116];hand=[i*24,-133]}
    const extend=Math.max(attack,power);
    if(extend){
      const swing=anim.power==='slash'&&power>0;
      elbow=[i*(42+24*extend),-91-27*extend];hand=[i*(42+(swing?52:28)*extend),-78-(swing?33:77)*extend];
      scale=1+extend*.38;
      halo(...hand,42,'#44fffac9');
    }
    segment(s,elbow,10,false);circle(...s,13,'#e7f7ff',ink,3.6);
    segment(elbow,hand,11,true);
    fist(...hand,scale*i,-i*.32);
  };
  leg(1);leg(-1);
  group(0,bounce,1,()=>{
    const wind=9*Math.sin(t*8);
    poly([-3,-124,53,-125,89,-145+wind,147,-142+wind,120,-131+wind,139,-124+wind,92,-124+wind,61,-104,0,-104],'#ff414c',ink,3);
    poly([28,-112,65,-116,105,-137+wind,129,-139+wind,90,-129+wind,58,-109],'#ff932f');
    arm(1);
    box(-24,-119,48,59,ink,19);
    path('M-25-112L-15-120H15L27-111L20-81L0-71L-22-82Z',grad(-110,-71,white,'#94d6fc','#436aad'),ink,3);
    box(-17,-109,34,30,ink,10);bolt(0,-94,.68,aqua);
    path('M-20-74L0-69L20-74V-65L0-60L-20-65Z',blue,ink,3);
    path('M-34-123L-7-127L34-120L29-110L-6-101L-32-111Z','#ff394a',ink,3);
    helmet(!front,front?-1:lean,t);
    arm(-1);
  },lean*.09,duck?.84:1);
}


// Sky is cached and redrawn only when the route or viewport changes.
function sky(w,h,vx,hy,zone){
  let seed=761;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const palettes=[['#191060','#5e43c9','#fe72ab','#ffb559'],['#061742','#244ec1','#16bad7','#ffbd92'],['#110c3c','#3f2996','#9235b6','#ff6380']];
  const colors=palettes[zone];
  box(0,0,w,h,grad(0,hy*1.04,...colors));
  const sun=Math.min(w*.19,h*.169),sx=vx,sy=hy-sun*.57;
  for(let i=0;i<135;i++)star(rand()*w,rand()*hy,.04+rand()*.19,'#e1faffbd');
  halo(sx,sy,sun*2.8,zone===1?'#88efffa6':'#ff957aaa');
  circle(sx,sy,sun,grad(sy-sun,sy+sun,'#fff9ac',zone===1?'#6dfefe':'#ffb654','#ff4680'));
  c.save();c.clip();
  for(let i=1;i<8;i++)box(sx-sun,sy-sun*.26+i*sun*.136,sun*2,sun*(.008+i*.008),colors[2]);
  c.restore();
  for(let i=0;i<29;i++){
    const x=rand()*w,y=hy*(.21+rand()*.73),d=h*(.04+rand()*.21);
    poly([x-d,y,x-d*.1,y-d*.04,x+d,y,x+d*.16,y+d*.018],'#fff3df47');
  }
  // Receding illustrated city silhouettes, aerials and illuminated windows.
  for(let layer=0;layer<3;layer++){
    let x=-30;
    while(x<w){
      const width=(.022+.078*rand())*h*(1+layer*.31);
      const dist=Math.min(1,Math.abs(x+width*.5-vx)/(h*.46));
      const H=(.025+dist*(.035+.29*rand()))*h*(.72+layer*.18);
      const top=hy-H+layer*.024*h;
      const tones=[['#b26ac6','#9750b1'],['#7444ae','#56379d'],['#35317c','#202357']][layer];
      const color=zone===1?['#348cc4','#3154ac','#24266a'][layer]:tones[0];
      const led=rand()<.45?'#55dfef':'#fc84bf';
      box(x,top,width,h,color);
      box(x+width*.7,top,width*.3,h,tones[1]);
      if(rand()<.5){
        box(x+width*.14,top-H*.15,width*.56,H*.16,color);
        box(x+width*.34,top-H*.32,h*.002,H*.28,color);
        circle(x+width*.34,top-H*.32,h*.002,'#ffefb2');
      }
      if(layer>0){
        for(let j=0;j<4;j++)for(let k=1;k<=H/(h*.014);k++){
          if(rand()<.43)box(x+width*(.1+j*.14),top+k*h*.014,width*.075,h*.004,led+'99');
        }
        box(x+width*.78,top+3,Math.max(1,width*.048),H*.78,led);
      }
      x+=width+rand()*h*.014;
    }
  }
  box(0,hy-h*.12,w,.32*h,grad(hy-h*.12,hy+h*.2,'#ff86c000','#ed58c38d','#392078'));
}
function coin(t){
  group(0,0,.28+.72*Math.abs(Math.cos(t*3.4)),()=>{
    circle(0,0,24,'#ff8512','#78304e',3);circle(-2,-2,22,gold,'#fff6b4',3);
    circle(-2,-2,16,'#f7940a','#dd630f',1.8);bolt(-2,-1,.81,'#fff486');
  },0,1);
  star(12,-16,.66,white);
}
function crate(){
  box(-42,-82,84,82,'#9e4324',6,ink,4);
  for(let i=0;i<4;i++)box(-34+i*17,-74,15,66,i%2?'#ea8b3a':'#c86124',1,ink,1);
  for(const dir of [-1,1])group(0,-41,dir,()=>{
    poly([-38,-31,-30,-38,38,31,30,38],gold,'#7f351d',2.5);
    for(const y of [-34,29])box(-39,y,78,9,'#ffaf4e',2,'#77371c',2);
    box(-42,-39,10,80,'#ffa646',2,'#612c22',2);
    for(const y of [-33,33])circle(-36,y,3,white,ink,1)
  },0,1)
}
function rock(){
  poly([-48,-8,-42,-46,-20,-73,8,-78,38,-61,51,-19,34,1,-27,2],'#736386',ink,5);
  poly([-42,-46,-20,-72,8,-78,38,-61,4,-50,-20,-28],'#c8c2db');
  poly([-40,-44,-19,-27,-27,-7,-46,-9],'#938fac');
  poly([5,-50,37,-59,49,-20,21,-27],'#504166');
  poly([-28,0,9,-20,49,-20,35,0],'#332650');
  path('M12-71L-3-48L8-38L-9-18L-4-37L-14-46Z','#ffb86e');
}
function hazard(o,t){
  if(o.type==='coin'){halo(0,-34,46,'#ffcb309c');group(0,-34+Math.sin(t*5)*4,.78,()=>coin(t));return}
  if(o.type==='orb'){
    halo(0,-57,86,'#ff1966c9');circle(0,-57,36,'#b52360',ink,5);
    circle(0,-57,29,'#ff3157','#ffd299',4);circle(0,-57,15,'#fff3b0');
    for(let j=0;j<3;j++)group(0,-57,1,()=>poly([-15,-33,3,-53,20,-33],gold,ink,3),t*5+j*tau/3);
    return;
  }
  for(const i of [-1,0,1])group(i*135,0,1,()=>{
    if(o.type==='crate')crate();
    if(o.type==='rock')rock();
    if(o.type==='fence'){
      for(const s of [-56,48])box(s,-74,12,74,'#bf642e',3,ink,3);
      for(const y of [-65,-34]){
        box(-66,y,132,23,'#e88225',4,'#442538',3);
        box(-63,y+2,126,5,'#ffc879');
        for(const x of [-53,53])circle(x,y+11,4,ink);
      }
      poly([-31,-33,0,-60,31,-33,31,-20,0,-45,-31,-20],white,ink,2);
    }
    if(o.type==='beam'){
      box(-68,-163,136,65,'#df2f69',7,ink,5);
      box(-66,-157,132,9,'#ffb4a2');
      for(const x of [-44,0,44])poly([x-19,-142,x,-127,x+19,-142,x+19,-130,x,-113,x-19,-130],gold);
      box(-66,-104,132,5,'#ffec88');
    }
    if(o.type==='wall'){
      box(-68,-176,136,176,grad(-176,0,'#ff5687ee','#8928c8ca','#ff3287ee'),6,'#ffc2ff',3);
      for(let k=0;k<9;k++)box(-66,-174+k*20,132,3,'#ffffff73');
      halo(0,-93,65,'#ff58ffcd');bolt(0,-93,2.3,white);
    }
  });
  if(['beam','wall'].includes(o.type))for(const x of [-210,194]){
    box(x,-184,16,184,'#384a94',4,ink,4);box(x+5,-178,6,170,'#ff56a2');
  }
}
function pylon(t){
  poly([-14,12,-26,-125,-16,-150,22,-150,7,-124,9,12],ink,'#6066d8',2);
  box(-17,-110,7,92,aqua);
  box(-12,-143,23,12,'#ff4e99');
  halo(-6,-135,27,'#ff429687');
  for(let i=0;i<3;i++)poly([-8,-85+i*19,4,-95+i*19,4,-89+i*19,-8,-79+i*19],gold);
}
export class Scene{
  constructor(canvas){
    this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:false});
    this.back=document.createElement('canvas');this.particles=[];this.quality=1;this.cache='';
    this.reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
  }
  burst(o,color,n=24){
    const {X,Y,k}=this.project(o.lane*135,o.z);
    for(let i=0;i<(this.low?9:n);i++)this.particles.push({X,Y:Y-46*k,dx:(Math.random()-.5)*565*k,
      dy:(Math.random()-.82)*520*k,life:.36+Math.random()*.38,size:(5+Math.random()*17)*k,
      col:[color,white,'#ffba3c','#ff5979'][i%4]});
  }
  project(x,z){
    const f=7/(7+z),k=this.scale*f;
    return {X:this.vx+x*k,Y:this.hy+(this.foot-this.hy)*f,k};
  }
  road(run){
    const {w,h,vx,hy,scale}=this,d=run.distance;
    // Project every lane marking, pylon and obstacle with the same depth model.
    function strip(view,x,width,z0,z1,col){
      const a=view.project(x,z0),b=view.project(x,z1);
      poly([a.X,a.Y,a.X+width*a.k,a.Y,b.X+width*b.k,b.Y,b.X,b.Y],col);
    }
    const stripAt=(...args)=>strip(this,...args);
    box(0,hy,w,h-hy,grad(hy,h,'#493688','#171747','#100f35'));
    // A second tier of suspended buildings and transit lights below the road.
    for(const sign of [-1,1]){
      for(let i=0;i<13;i++){
        const u=i/13,near=(u*.81+.19),x=vx+sign*near*w*.8;
        const Y=hy+(h-hy)*(.04+((i*97)%13)/36),W=h*(.061+near*.11);
        const lum=i%3===0?'#638cf5':'#e064c7';
        box(x-W*.46,Y,W*.92,h,'#1e2156');
        box(x-W*.46,Y,W*.23,h,'#292962');
        poly([x-W*.46,Y,x-W*.25,Y-W*.08,x+W*.35,Y-W*.08,x+W*.46,Y],'#6256ae');
        box(x-W*.39,Y+3,W*.69,2,lum);
        if(!this.low)for(let j=1;j<10;j++)box(x-W*.34,Y+j*.015*h,W*(.32+(j%3)*.11),h*.004,lum+'80');
        box(x+W*.37,Y+4,2,h,lum+'9e');
      }
      for(let j=0;j<3;j++){
        const dy=h*(.118+.07*j);
        poly([vx,hy,vx+sign*w,hy+dy,vx+sign*w,hy+dy+8],j===1?'#7576ea92':'#3e4498');
        const f=(d*.033+j*.24)%1;
        poly([vx+sign*w*f,hy+dy*f,vx+sign*w*(f+.041),hy+dy*(f+.041),vx+sign*w*f,hy+dy*f+3],j===1?'#fff4a8':aqua);
      }
    }
    for(let i=-1;i<=1;i++)stripAt(i*135-67,134,-4,500,i?grad(hy,h,'#7058bf','#4545a3','#332e7c'):grad(hy,h,'#9981f2','#4d52bc','#3e3994'));
    for(const s of [-1,1]){
      stripAt(s*237-23,46,-4,500,'#151839');
      stripAt(s*219-9,18,-4,500,'#7562bf');
      stripAt(s*208-3,6,-4,500,'#f658c8');
      stripAt(s*196-1.7,3.4,-4,500,aqua);
      stripAt(s*67.5-1,2,-4,500,'#aaa5ff');
      stripAt(s*248-2,4,-4,500,'#5794fb');
    }
    for(let i=24;i>=0;i--){
      const z=i*3-d%3;
      stripAt(-201,402,z,z+.045,'#161a56b8');
      for(const s of [-1,1]){
        stripAt(s*67.5-2,4,z,z+1.42,'#d6fffe');
        stripAt(s*236-8,16,z,z+1.7,i%2?'#63d9fb':'#ef599b');
        stripAt(s*186-3,6,z,z+.66,'#8297ef');
      }
    }
    for(let i=9;i>=0;i--){
      const z=i*9-d%9;
      if(z<-3)continue;
      for(const s of [-1,1]){
        const a=this.project(s*253,z);
        group(a.X,a.Y,s*a.k,()=>pylon(run.time),0,a.k);
      }
    }
    const glow=c.createLinearGradient(0,hy,0,hy+h*.16);
    glow.addColorStop(0,'#ff97d7');glow.addColorStop(1,'#ff709900');
    poly([vx,hy,vx-h*.235,hy+h*.16,vx+h*.235,hy+h*.16],glow);
  }

  draw(run,menu,dt,t){
    const w=this.canvas.clientWidth,h=this.canvas.clientHeight;
    if(!w||!h)return;
    this.w=w;this.h=h;
    const portrait=w<h*.95,low=this.low||this.quality<.8;
    const ratio=Math.min(devicePixelRatio||1,low?1:1.8,Math.sqrt((low?950000:2200000)/(w*h)));
    const vx=w*(menu?(portrait?.56:.694):.5),hy=h*(menu?(portrait?.49:.548):portrait?.383:.41);
    const k=Math.min(h*.00144,w/443);
    Object.assign(this,{vx,hy,foot:h*(menu?.923:portrait?.733:.843),scale:k});
    const zone=menu?0:Math.floor(run.distance/620)%3;
    const key=[w,h,ratio,menu,zone].join('/');
    if(key!==this.cache){
      this.cache=key;
      this.back.width=this.canvas.width=Math.round(w*ratio);
      this.back.height=this.canvas.height=Math.round(h*ratio);
      set(this.back.getContext('2d'));c.scale(ratio,ratio);sky(w,h,vx,hy,zone);
    }
    set(this.ctx);c.setTransform(1,0,0,1,0,0);c.drawImage(this.back,0,0);
    c.setTransform(ratio,0,0,ratio,0,0);
    c.save();
    if(!menu&&!this.reduced){
      const force=run.flash+run.hurt;
      c.translate(Math.sin(t*103)*force*10,Math.cos(t*112)*force*8);
    }
    if(!low)for(let i=0;i<7;i++){
      const x=(t*(24+i*12)+i*w*.37)%(w+120)-80,y=hy*(.18+(i%4)*.13);
      poly([x-50,y,x,y-2,x+8,y,x-2,y+2],i%2?'#ffbce2':'#78fff7');
    }
    this.road(run);
    if(menu){
      const scale=portrait?Math.min(h*.00151,w*.00314):Math.min(h*.00308,w*.00209);
      const x=portrait?w*.59:vx,y=portrait?h*.613:h*.851;
      group(x,y,scale,()=>{
        circle(0,22,95,'#110e5399',null,0,12);
        halo(0,-90,182,'#4ffbff68');
        for(let j=0;j<18;j++){
          const n=(t*2.1+j*.347)%1,Y=-190+j*11;
          poly([76+n*100,Y,167+n*180,Y-28,76+n*100,Y+2],j%3?'#98fff7ad':'#fff2a1');
        }
        group(-5,0,1,()=>hero(t,{},true),-.12);
        for(const [X,Y,S] of [[108,-142,.91],[-107,-41,.64],[84,-12,.74]]){
          group(X,Y+Math.sin(t*2.7+X)*5,S,()=>coin(t+X),.23);
          star(X+15,Y-20,1,white);
        }
        path('M-111-31Q-82-12 10-18Q-65 3-111-31Z',aqua);
        path('M-62-2Q8 8 139-42Q33 11-62-2Z',white);
      });
    }else{
      for(const o of [...run.objects].sort((a,b)=>b.z-a.z)){
        const moving=o.type==='orb'||o.type==='coin';
        const a=this.project(moving?o.lane*135:0,o.z);
        group(a.X,a.Y,a.k,()=>{
          circle(0,0,moving?37:199,'#191348a1',null,0,11);
          hazard(o,run.time)
        });
      }
      const p=this.project(run.x*135,0);
      const lift=run.anim.jump?Math.sin(Math.PI*clamp(run.anim.jump/run.anim.jumpMax))*109:0;
      group(p.X,p.Y,k,()=>{
        circle(0,1,53-lift*.22,'#130b5699',null,0,10);
        for(const s of [-1,1]){
          poly([s*18,0,s*25,0,s*45,100],aqua+'a9');
          if(!low)halo(s*19,-1,26,'#43fff685');
        }
        group(0,-lift,1,()=>{
          if(run.shield>0)circle(0,-96,119,'#39edff52',aqua,5);
          if(run.charged>0)halo(0,-127,157,'#ffdd48d4');
          fade(run.hurt>0&&Math.sin(t*50)<0?.45:1,()=>hero(t,run,false,run.lane-run.x));
          if(run.shield>0){
            circle(0,-96,112,null,'#faffffba',1.8);
            path('M-94-129Q-84-174-31-195Q-69-168-94-129',white)
          }
          if(run.charged>0)for(let i of [-1,1])halo(i*70,-177,46,'#fff25dec');
          if(run.anim.strike>0){
            const attack=run.anim.hand;
            const side=attack==='kick'?run.leg:attack==='punchR'?1:-1;
            group(side*71,-115,1,()=>star(0,0,3*run.anim.strike,white));
          }
        });
        if(run.trail>0)fade(run.trail*2,()=>group(0,-105,1+(1-run.trail/.56)*1.4,()=>{
          path('M-172-41Q-69 77 177-55Q-27 106-172-41',aqua);
          path('M-159-31Q-48 84 159-45Q-41 96-159-31',white)
        }));
        if(run.flash>0){
          const f=1-run.flash/.65;
          halo(0,-160,128+f*300,'#6dfffef2');
          for(let i=0;i<3;i++)fade(1-f,()=>circle(0,-155,40+(f+i*.1)*347,null,i?white:aqua,11-i*3))
        }
      });
      for(const p of this.particles){
        p.life-=dt;p.X+=p.dx*dt;p.Y+=p.dy*dt;p.dy+=dt*800*k;
        group(p.X,p.Y,p.size,()=>box(-.5,-.32,1,.64,p.col),p.life*12)
      }
      this.particles=this.particles.filter(p=>p.life>0);
      if(run.hurt)box(0,0,w,h,'rgba(255,30,60,'+run.hurt*.51+')');
    }
    c.restore();
  }
}
