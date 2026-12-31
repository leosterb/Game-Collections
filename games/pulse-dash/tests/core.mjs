// Run with Node 22+ from this game folder. No camera, network or npm install.
import assert from 'node:assert/strict';
import {Motion} from '../motion.js';
import {Run} from '../engine.js';

// Normalized synthetic camera frames with mirrored-display offsets and metric
// world depth. Intentionally pass them through calibration and filtering.
export function player(params={}){
  const {shift=0,up=0,squat=0,scale=1,aspect=1.78,jitter=0,arms='rest',kick=false}=params;
  const pts=Array.from({length:33},()=>({x:.5,y:.45,z:0,visibility:.99}));
  const set=(id,x,y,z=0)=>pts[id]={x:.5-((x+shift)*scale+jitter)/aspect,y:(y-.54-up)*scale+.54+jitter,z,visibility:.99};
  set(0,0,.192+squat);
  for(const i of [0,1]){
    const sign=i===0?-1:1;
    set(11+i,sign*.09,.295+squat);set(23+i,sign*.065,.548+squat);
    set(25+i,sign*.079,.716+squat*.34);
    set(27+i,sign*.092,.884);set(31+i,sign*.11,.919);
    set(13+i,sign*.12,.437+squat);set(15+i,sign*.136,.554+squat);
    if(arms==='raised')set(15+i,sign*.14,.10,-.05);
    if(arms==='cross')set(15+i,-sign*.055,.349,-.2);
    if(arms==='push'||arms==='punch'+i){
      set(15+i,sign*.087,.308,-.53);set(13+i,sign*.11,.327,-.22);
    }
    if(arms==='prepare'||arms==='sweep')set(15+i,sign*.12,.354,-.13);
    if(arms==='sweep')set(15,-.12+.21,.337,-.195);
  }
  if(kick){set(25,.05,.56,-.18);set(27,.06,.72,-.44)}
  return pts;
}
for(const scale of [.68,1,1.09])for(const aspect of [.56,1.78]){
  const m=new Motion();
  let t=0,log=[];
  const feed=(params,n=1)=>{
    let o;
    for(let i=0;i<n;i++){
      const p=player({...params,scale,aspect});
      const world=p.map(v=>({...v,x:(v.x-.5)*aspect*2.2/scale}));
      o=m.update(p,world,aspect,t+=60);log.push(...o.events);
    }
    return o;
  };
  feed({},28);assert.ok(m.base);
  for(let i=0;i<40;i++)feed({jitter:Math.sin(i*13)*.003});
  assert.deepEqual(log,[]);
  feed({shift:-.145},4);feed({},5);feed({shift:.145},4);feed({},7);
  assert.deepEqual(log,['left','center','right','center']);log=[];
  feed({squat:.118},7);feed({},14);assert.deepEqual(log,['duck']);log=[];
  feed({up:.063},4);feed({},12);assert.deepEqual(log,['jump']);log=[];
  feed({kick:true},4);feed({},12);assert.deepEqual(log,['kick']);log=[];
  feed({arms:'punch0'},5);feed({},10);feed({arms:'punch1'},5);feed({},10);
  assert.deepEqual(log,['punchL','punchR']);log=[];
  feed({arms:'prepare'},7);feed({arms:'sweep'},6);feed({},10);
  assert.deepEqual(log,['slash']);log=[];
  feed({arms:'cross'},10);feed({},10);assert.deepEqual(log,['shield']);log=[];
  feed({arms:'push'},6);feed({},8);assert.deepEqual(log,[]);
  const up=feed({arms:'raised'},39);assert.ok(up.raised>=2000);
  feed({arms:'push'},4);feed({},10);assert.deepEqual(log,['charge','blast']);
  assert.ok(!m.update(null,null,aspect,t+250).lost);
  assert.ok(m.update(null,null,aspect,t+1100).lost);
}
console.log('PASS Calibration, noise, movement isolation, jump vs squat, punches vs sweep, shield, charge, push, tracking loss');
const run=new Run(),tick=(s,r=run)=>{for(let i=0;i<Math.round(s*60);i++)r.update(1/60)};
function spawn(type,z=2,lane=0){
  const obj={type,z,lane};run.objects.push(obj);return obj;
}
run.spawnIn=999;
for(const [kind,name] of [['fence','jump'],['beam','duck'],['crate','punchL'],['crate','punchR'],['rock','kick'],['orb','left']]){
  spawn(kind,4);run.move(name);tick(1.25);assert.equal(run.lives,3);
}
assert.equal(run.combo,6);assert.equal(run.multiplier,3);
spawn('coin',1,-1);tick(.2);assert.equal(run.coins,1);
spawn('wall');assert.equal(run.move('slash'),true);assert.equal(run.move('slash'),false);tick(2.95);
assert.equal(run.move('slash'),false);tick(.10);assert.equal(run.move('slash'),true);
spawn('crate');spawn('orb',25);spawn('rock',36);
assert.ok(!run.move('blast'));run.move('charge');assert.ok(run.move('blast'));
assert.ok(run.objects.every(o=>o.done));tick(9.95);assert.ok(!run.move('charge'));
tick(.1);assert.ok(run.move('charge'));
run.move('shield');spawn('wall');tick(1);assert.equal(run.lives,3);tick(2);
assert.equal(run.shield,0);assert.ok(!run.move('shield'));
for(let i=2;i>=0;i--){spawn('fence');tick(.6);assert.equal(run.lives,i);assert.equal(run.combo,0)}
const frozen=run.score;tick(1);assert.equal(run.score,frozen);assert.ok(frozen>700);
const long=new Run();long.lives=1000;tick(480,long);
assert.ok(long.count>125&&long.speed>17.5&&long.objects.length<12);
console.log('PASS All hazards, hits, score, combo, lives, power restrictions and eight-minute simulation');
