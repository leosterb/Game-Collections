import {Run,moves,hazards,cooldowns,keys,clamp} from './engine.js';
import {Scene} from './art.js';
import {Camera} from './camera.js';
import {Motion} from './motion.js';
import {icon} from './icons.js';

const $=id=>document.getElementById(id);
const key='pulse-dash.v1';
let prefs={sound:true,preview:true,low:false,sensitivity:1,scores:[]};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(key)))}catch{}
function save(){try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}}
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
const scene=new Scene($('track')),motion=new Motion();
const camera=new Camera(document.querySelector('video'),$('bones'),pose,cameraError);
const menuRun=new Run(()=>{},true);
let run=new Run(signal),screen='menu',training=false,motionMode=false;
let count=0,stamp=performance.now(),feedback=0,lastSeen=0,holdBlocked=false,canStart=false;
let practiceDone=new Set(),practiceTarget='',wake=null,pausedReason='',returnFromGuide='menu';
let shakeLeg=1,fastFrames=0,slowFrames=0;
const active=()=>screen==='play'||screen==='practice';
const needsTracking=()=>active()||screen==='count';
const fmt=n=>Math.floor(n).toLocaleString('en-US');
const button=(action,text,style='primary',symbol='')=>'<button class="'+style+'" data-go="'+action+'">'+(symbol?icon(symbol):'')+text+'</button>';
function text(id,value){if($(id).textContent!==value)$(id).textContent=value}
function show(id,visible){$(id).hidden=!visible}
function meter(el,n){el.style.transform='scaleX('+clamp(n)+')'}
function notice(value,secs=1){text('feedback',value);feedback=secs}
let audio;
const clips={};
function audioInit(){
  if(!prefs.sound)return;
  try{
    if(!audio){
      audio=new (window.AudioContext||window.webkitAudioContext)();
      for(const name of ['coin','dash','break','blast']){
        fetch('./sounds/'+name+'.mp3').then(r=>r.arrayBuffer()).then(b=>audio.decodeAudioData(b)).then(buffer=>clips[name]=buffer).catch(()=>{});
      }
    }
    if(audio.state==='suspended')audio.resume().catch(()=>{});
  }catch{}
}
function sound(name,pitch=1,volume=.65){
  if(!prefs.sound||!clips[name]||!audio)return;
  const src=audio.createBufferSource(),gain=audio.createGain();
  src.buffer=clips[name];src.playbackRate.value=pitch;gain.gain.value=volume;
  src.connect(gain);gain.connect(audio.destination);src.start();
}
function settings(){
  $('sound').innerHTML=icon(prefs.sound?'sound':'muted');
  $('sound').setAttribute('aria-pressed',prefs.sound);
  $('preview').setAttribute('aria-pressed',prefs.preview);
  camera.low=scene.low=prefs.low;motion.sensitivity=prefs.sensitivity;
  show('lens',motionMode&&(screen==='calibration'||(prefs.preview&&needsTracking())));
}
async function keepAwake(){
  const need=()=>!document.hidden&&screen!=='menu'&&(motionMode||needsTracking());
  if(!need()){wake?.release().catch(()=>{});wake=null;return}
  if(wake||!navigator.wakeLock)return;
  try{
    const lock=await navigator.wakeLock.request('screen');
    if(!need()||wake){lock.release().catch(()=>{});return}
    wake=lock;lock.onrelease=()=>{if(wake===lock)wake=null};
  }catch{}
}
function change(next){
  screen=next;
  document.body.dataset.screen=next;
  document.body.classList.toggle('motion',motionMode);
  show('menu',next==='menu');show('play',needsTracking());show('calibration',next==='calibration');
  show('panel',!['menu','calibration'].includes(next)&&!needsTracking());
  show('runNow',next==='practice');show('practiceLabel',next==='practice');
  show('preview',motionMode);show('stats',next!=='practice');
  if(document.activeElement instanceof HTMLButtonElement)document.activeElement.blur();
  settings();keepAwake();feedback=0;text('feedback','');
}
function panel(id,title,content,close=true){
  change(id);text('panelTitle',title);$('content').innerHTML=content;
  document.querySelector('.close').hidden=!close;
  document.querySelector('.panel').scrollTop=0;
}
function home(){
  camera.stop();motion.reset();motionMode=false;training=false;scene.particles=[];change('menu');
}
function permission(){
  panel('permission','Motion play','<p>Face the front camera. Place the screen on a stable surface in landscape and leave room to move safely.</p>'+
    '<p class="note">Your video stays on this device. Nothing is recorded or uploaded. The first camera session loads a pose model.</p>'+
    button('connect','Allow camera','primary','camera')+button('manual','Touch & keys','secondary','pad'));
}
function connect(){
  motion.reset();motionMode=true;
  panel('loading','Camera access','<p>Allow camera access in your browser.</p>'+button('back','Cancel','secondary'),false);
  camera.start(()=>{
    calibration();text('camTitle','Loading tracker');
    text('camTip','Keep your full body in view. The first start can take a moment.');
  });
}
let recalibrating=false;
function calibration(resume=false){
  recalibrating=resume;
  motion.reset();canStart=false;holdBlocked=false;
  change('calibration');meter($('camMeter'),0);$('calStart').disabled=true;
  text('calStart',resume?'Resume':training?'Start practice':'Start run');
  text('camTitle','Step into view');text('camTip','Stand where your head and feet fit in the frame.');
}
function cameraError(message){
  motionMode=false;
  panel('error','Camera unavailable','<p id="errorMessage" class="fail"></p>'+
    button('connect','Try again')+button('manual','Touch & keys','secondary','pad'));
  text('errorMessage',message);
}
function begin(practice=training){
  training=practice;run=new Run(signal,practice);scene.particles=[];
  practiceDone=new Set();practiceTarget='jump';motion.flush();holdBlocked=true;
  countdown();
}
function countdown(){
  if(motionMode&&!motion.base){calibration();return}
  count=3;lastSeen=performance.now();holdBlocked=true;
  change('count');hud();
}
function pause(reason=''){
  if(!needsTracking())return;
  pausedReason=reason;holdBlocked=false;motion.flush();
  pausePanel();
}
const hands=()=>motionMode?'<p id="hands">Raise both hands for 2 seconds</p><div class="meter"><div id="handsBar"></div></div>':'';
function pausePanel(){
  panel('pause',pausedReason||'Paused',hands()+button('resume','Resume')+
    '<div class="pair">'+button('settings','Settings','secondary')+button('guide','Moves','secondary')+'</div>'+
    (motionMode?button('calibrate','Recalibrate','secondary'):'')+
    button('menu','Main menu','plain'),false);
}
function gameover(){
  const record={score:run.score,coins:run.coins,distance:Math.floor(run.distance),motion:motionMode};
  prefs.scores=[...prefs.scores,record].sort((a,b)=>b.score-a.score||b.distance-a.distance).slice(0,8);
  save();holdBlocked=true;motion.flush();
  panel('over','Run complete','<div class="record">'+fmt(run.score)+'</div><div>'+
    record.distance+' m &nbsp; · &nbsp; '+record.coins+' coins</div>'+hands()+
    button('start','Run again')+button('menu','Main menu','secondary'),false);
}
function guide(){
  returnFromGuide=screen;
  panel('guide','How to play','<p>Move when the cue turns yellow. Clear a fence with a jump, duck under a beam, punch a crate or kick a rock. Step out of a drone’s lane or shield. Slash through energy walls.</p>'+
   '<div class="help">'+Object.entries(moves).map(([id,[title,body,key]])=>
    '<div>'+icon(id)+'<span>'+title+'</span><kbd>'+key+'</kbd><small>'+body+'</small></div>').join('')+'</div>'+
    '<p class="note">For touch play, tap the matching buttons. Step back toward the middle to change lanes. A shield lasts 2.9 seconds. Slash recovers in 3 seconds, shield in 7 and blast in 10. Charge before you blast.</p>'+
    '<p class="note">Clear three obstacles in a row to raise the multiplier. A hit costs one heart. Use a clear floor and gentle movements. Supervise children. Stop if you feel tired.</p>'+
    button('back','Got it'));
}
function openSettings(){
  returnFromGuide=screen;
  const toggle=(id,label)=>'<label class="option">'+label+'<input type="checkbox" data-pref="'+id+'" '+(prefs[id]?'checked':'')+'></label>';
  panel('settings','Settings',
    '<label class="option">Sensitivity <span id="sens">'+Math.round(prefs.sensitivity*100)+'%</span><input type="range" min="75" max="135" step="5" id="sensitivity" value="'+Math.round(prefs.sensitivity*100)+'"></label>'+
    '<span class="note">Higher values detect smaller movements.</span>'+
    toggle('sound','Sound effects')+toggle('preview','Camera preview during play')+toggle('low','Low performance mode')+
    '<span class="note">Low mode reduces effects and tracking frequency. To play on TV, use screen mirroring on your phone.</span>'+button('back','Done'));
  $('sensitivity').oninput=e=>{
    prefs.sensitivity=Number(e.target.value)/100;text('sens',e.target.value+'%');settings();save()
  };
  document.querySelectorAll('[data-pref]').forEach(el=>el.onchange=()=>{
    prefs[el.dataset.pref]=el.checked;settings();save();if(prefs.sound)audioInit();
  });
}
function go(action){
  switch(action){
    case 'manual':camera.stop();motionMode=false;begin();break;
    case 'connect':connect();break;
    case 'permission':permission();break;
    case 'training':
      training=true;
      panel('training','Practice','<p>Try every move at your own pace, with no obstacles or lives to lose.</p>'+
         button('permission','Motion practice','primary','camera')+button('manual','Touch & keys','secondary','pad'));break;
    case 'settings':openSettings();break;
    case 'guide':guide();break;
    case 'scores':
      panel('scores','High scores',(prefs.scores.length?prefs.scores.map((r,i)=>
      '<div class="scoreLine"><span>#'+(i+1)+'</span>'+icon(r.motion?'camera':'pad')+
      '<small>'+Number(r.distance)+' m · '+Number(r.coins)+' coins</small><span>'+fmt(Number(r.score))+'</span></div>').join(''):'<p>Finish a run to set your first score.</p>')+button('back','Back'));break;
    case 'back':
      if(['guide','settings'].includes(screen)&&returnFromGuide==='pause')pausePanel();
      else home();
      break;
    case 'menu':home();break;
    case 'start':begin(false);break;
    case 'pause':pause();break;
    case 'resume':if(!motionMode||canStart)countdown();else if(!motion.base)calibration(true);break;
    case 'calibrate':calibration(true);break;
  }
}
$('calStart').onclick=()=>{if(canStart)recalibrating?countdown():begin()};
$('sound').onclick=()=>{prefs.sound=!prefs.sound;settings();save();audioInit()};
$('preview').onclick=()=>{prefs.preview=!prefs.preview;settings();save()};
const root=document.documentElement;
show('full',!!(root.requestFullscreen||root.webkitRequestFullscreen));
$('full').onclick=async()=>{
  try{
    if(document.fullscreenElement||document.webkitFullscreenElement)await (document.exitFullscreen||document.webkitExitFullscreen).call(document);
    else await (root.requestFullscreen||root.webkitRequestFullscreen).call(root);
  }catch{show('full',false)}
};
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-go]');
  if(b)go(b.dataset.go);
});
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)pause('Paused');
  else if(motionMode&&camera.video.paused)camera.video.play().catch(()=>{});
  keepAwake();
});
window.addEventListener('pagehide',()=>{camera.stop();if(motionMode)home()});


function pose(p,w,aspect,t){
  const before=motion.base;
  const info=motion.update(p,w,aspect,t);
  if(!motion.base&&before&&needsTracking()){calibration(true);return}
  if(info.visible)lastSeen=performance.now();
  canStart=!!motion.base&&info.visible;
  if(screen==='calibration'){
    $('calStart').disabled=!canStart;
    if(!canStart){
      text('camTitle',info.prompt||'Step into view');
      text('camTip','Stand tall with your arms down. Keep your head and feet visible.');
      meter($('camMeter'),info.progress||0);return;
    }
    text('camTitle','Ready!');
    text('camTip','Raise both hands for two seconds to '+(recalibrating?'resume.':training?'practice.':'start.'));
    meter($('camMeter'),info.raised/2000);
  }
  if(screen==='pause'||screen==='over'){
    text('hands',canStart?'Raise both hands for 2 seconds':info.prompt||'Return to your mark');
    meter($('handsBar'),info.raised/2000);
    const resume=document.querySelector('[data-go="resume"]');
    if(resume)resume.disabled=!canStart;
  }
  if(!info.armsUp&&info.visible)holdBlocked=false;
  if(canStart&&info.raised>=2000&&!holdBlocked){
    holdBlocked=true;
    if(screen==='pause'||(screen==='calibration'&&recalibrating))countdown();
    else if(screen==='calibration'||screen==='over')begin();
    else if(screen==='practice')begin(false);
    return;
  }
  if(!active()||!canStart)return;
  run.ducking=!!info.duck;
  if(!holdBlocked&&info.raised>720&&run.charged)run.charged=4;
  for(const action of info.events){
    if(holdBlocked&&['charge','blast'].includes(action))continue;
    run.move(action,true,info.leg===0?-1:1);
  }
  // Align even when the player stepped into position during a countdown.
  if(run.lane!==info.lane)run.move(['left','center','right'][info.lane+1],true);
}
function signal(type,data){
  if(type==='end'){gameover();return}
  if(type==='coin'){sound('coin',1.24,.28);scene.burst(data,'#fff188',7);return}
  if(type==='hurt'){notice('−1 heart');sound('break',.63);return}
  if(type==='clear'){
    notice('+'+data.points+'   ×'+run.multiplier);
    if(!['jump','duck','dodge'].includes(data.kind)){
      for(const lane of data.type==='orb'?[data.lane]:[-1,0,1])scene.burst({...data,lane},data.type==='rock'?'#b4b4d3':'#ff9443');
      sound('break',1.1,.48);
    }else sound('coin',1,.44);
  }
  if(type==='move'){
    if(screen==='practice'){
      practiceDone.add(data);
      practiceTarget=Object.keys(moves).find(m=>!practiceDone.has(m))||'';
      notice(moves[data][0]+' ✓',1.2);
    }
    if(data==='shield'||data==='charge')sound('coin',data==='charge'?.78:1.38);
    else if(data==='slash'||data==='blast')sound('blast',data==='slash'?1.55:.87);
    else sound('dash',data==='jump'?1.42:.96);
  }
}
function control(id,name){
  return '<button data-move="'+id+'" aria-label="'+moves[id][0]+'" title="'+moves[id][0]+' ('+moves[id][2]+')">'+icon(id)+name+'<span hidden></span></button>';
}
$('pad').innerHTML=[['left','Left'],['right','Right'],['jump','Jump'],['duck','Duck'],['punchL','L hit'],['punchR','R hit'],['kick','Kick']].map(pair=>control(...pair)).join('');
$('powers').innerHTML=['slash','shield','charge','blast'].map(id=>control(id,moves[id][0])).join('');
const controls=Array.from(document.querySelectorAll('[data-move]'));
function manual(id){
  if(!active()||motionMode)return;
  if(id==='blast'&&!run.charged&&!run.cool.blast){notice('Charge first');return}
  if(id==='kick')shakeLeg*=-1;
  run.move(id,false,shakeLeg);
}
document.addEventListener('pointerdown',e=>{
  audioInit();
  const target=e.target.closest('[data-move]');
  if(target){
    e.preventDefault();manual(target.dataset.move);target.classList.add('lit');
    setTimeout(()=>target.classList.remove('lit'),160);
  }
});
document.addEventListener('click',e=>{
  const b=e.target.closest('[data-move]');
  if(b&&e.detail===0)manual(b.dataset.move);
});
document.addEventListener('keydown',e=>{
  if(e.repeat||e.altKey||e.ctrlKey||e.metaKey)return;
  audioInit();
  if(e.code==='Escape'||e.code==='KeyP'){
    if(needsTracking())pause();
    else if(screen==='pause')go('resume');
    else if(screen!=='menu')go('back');
  }else if(active()&&keys[e.code]){
    e.preventDefault();manual(keys[e.code]);
  }
});
let cachedCue='';
function cue(label,sub,iconName='',progress=0,now=false){
  show('cue',!!label);
  if(!label)return;
  const token=label+sub+iconName;
  if(token!==cachedCue){
    cachedCue=token;
    $('instruction').innerHTML=(iconName?icon(iconName):'')+label;
    text('callout',sub);
  }
  $('cue').classList.toggle('now',now);
  show('countBar',progress>0);meter($('countBar').firstElementChild,progress);
}
function hud(){
  if(screen==='count'){
    cue(String(Math.ceil(count)),'Get ready');return;
  }
  if(!active())return;
  if(Number($('hearts').dataset.life)!==run.lives){
    $('hearts').dataset.life=run.lives;
    $('hearts').innerHTML=icon('heart').repeat(run.lives);
    $('hearts').setAttribute('aria-label',run.lives+' lives');
  }
  text('points',fmt(run.score));text('mult','×'+run.multiplier);
  text('distance',Math.floor(run.distance)+' m');text('coins',run.coins);
  for(const b of controls){
    const id=b.dataset.move,cd=run.cool[id==='charge'?'blast':id]||0;
    b.classList.toggle('ready',!!run.charged&&(id==='charge'||id==='blast'));
    const timer=b.lastElementChild;
    timer.hidden=!cd;
    if(cd)timer.textContent=Math.ceil(cd);
  }
  if(screen==='practice'){
    const move=moves[practiceTarget];
    cue(move?move[0]:'All clear',practiceDone.size+' / '+Object.keys(moves).length+' moves',practiceTarget,0,true);
    text('practiceLabel',move?(motionMode?move[1]:practiceTarget==='center'?'Step back to the middle. Press C or tap the opposite arrow.':move[1]+'  ['+move[2]+']'):
      motionMode?'Hold both hands up for 2 seconds to run.':'Ready? Tap Start run.');
    return;
  }
  const o=run.next;
  if(!o){cue('');return}
  const eta=run.eta(o),[action,id]=hazards[o.type],urgent=eta<=1.65||o.type==='orb'||o.type==='wall';
  const safe=o.type==='orb'&&run.lane!==o.lane;
  const iconName=o.type==='orb'&&o.lane===-1?'right':id;
  const verb=o.type==='wall'&&run.cool.slash>0?'Shield':action;
  const done=safe||run.shield>0||o.type==='beam'&&(run.ducking||run.anim.duck>eta)||
    o.type==='fence'&&run.anim.jump>eta;
  cue(done?'Safe':verb+(urgent?'!':''),done?'Hold position':!urgent?'Get ready':o.type==='orb'?'Step aside':'Now',
    done?'shield':verb==='Shield'?'shield':iconName,Math.max(.01,eta/3.25),urgent);
}
let lastHud=0;
function frame(now){
  const elapsed=(now-stamp)/1000,dt=Math.min(.065,Math.max(0,elapsed));stamp=now;
  if(!document.hidden){
    if(needsTracking()&&motionMode&&now-lastSeen>980){canStart=false;pause('Step back into view')}
    if(screen==='count'){
      count-=dt;
      if(count<=0){
        change(training?'practice':'play');
        motion.flush();holdBlocked=motionMode;
      }
    }else if(active())run.update(dt);
    if(feedback>0){feedback-=dt;if(feedback<=0)text('feedback','')}
    if(screen==='menu')menuRun.update(scene.reduced?0:dt*.49);
    if(screen==='menu'||needsTracking()||!scene.cache||scene.w!==innerWidth||scene.h!==innerHeight){
      scene.draw(screen==='menu'?menuRun:run,screen==='menu',dt,screen==='menu'?menuRun.time:run.time);
    }
    if(now-lastHud>=45){hud();lastHud=now}
    if(needsTracking()){
      // Adjust the pixel budget independently of the simulation and camera pump.
      if(elapsed>.033){slowFrames++;fastFrames=0}else if(elapsed<.021){fastFrames++;slowFrames=Math.max(0,slowFrames-1)}
      if(slowFrames>24){scene.quality=.68;slowFrames=0}
      if(fastFrames>260){scene.quality=1;fastFrames=0}
    }
  }
  requestAnimationFrame(frame);
}
settings();requestAnimationFrame(frame);
