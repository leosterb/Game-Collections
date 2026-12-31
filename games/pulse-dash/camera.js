const bones=[[11,12],[11,23],[12,24],[23,24],[11,13],[13,15],[12,14],[14,16],[23,25],[25,27],[24,26],[26,28],[27,31],[28,32]];
export function drawBones(canvas,p){
  const g=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  g.clearRect(0,0,w,h);
  if(!p)return;
  const pts=p.map(v=>[v.x*w,v.y*h]),r=Math.max(w,h)/145;
  g.lineCap='round';
  for(const [a,b] of bones){
    if(Math.min(p[a].visibility,p[b].visibility)<.35)continue;
    g.beginPath();g.moveTo(...pts[a]);g.lineTo(...pts[b]);
    g.strokeStyle='#05173498';g.lineWidth=r*1.32;g.stroke();
    g.strokeStyle='#3cffe6';g.lineWidth=r*.7;g.stroke();
  }
  for(const i of [0,11,12,13,14,15,16,23,24,25,26,27,28,31,32]){
    if(p[i].visibility<.35)continue;
    g.fillStyle='#ffef6c';g.beginPath();g.arc(...pts[i],r*.96,0,7);g.fill();
    g.lineWidth=r*.35;g.strokeStyle='#1d1432';g.stroke();
  }
}
export class Camera{
  constructor(video,overlay,onPose,onFail){
    Object.assign(this,{video,overlay,onPose,onFail,token:0});
  }
  stop(){
    this.token++;this.active=false;
    clearTimeout(this.timer);clearTimeout(this.watch);clearTimeout(this.startup);
    this.cancelInit?.();this.cancelInit=null;
    this.worker?.terminate();this.worker=null;
    this.model?.close();this.model=null;
    this.video.srcObject?.getTracks().forEach(track=>track.stop());
    this.video.srcObject=null;
    drawBones(this.overlay);
  }
  async start(onLoad){
    this.stop();
    const id=this.token,v=this.video;
    try{
      if(!navigator.mediaDevices?.getUserMedia)throw Error('Open the game in Chrome or Safari over HTTPS to use your camera.');
      const stream=await navigator.mediaDevices.getUserMedia({
        audio:false,video:{facingMode:{ideal:'user'},width:{ideal:960},height:{ideal:540},frameRate:{ideal:30,max:30}}
      });
      if(id!==this.token){stream.getTracks().forEach(t=>t.stop());return}
      onLoad();
      v.muted=true;v.playsInline=true;v.srcObject=stream;
      this.startup=setTimeout(()=>this.fail(id,'No video frames arrived. Reopen this page in your browser or try touch controls.'),12500);
      stream.getVideoTracks()[0].onended=()=>this.fail(id,'Camera disconnected. Reconnect it to try again.');
      await v.play();
      if(id!==this.token)return;
      clearTimeout(this.startup);
      if(typeof Worker==='function'&&window.OffscreenCanvas&&window.createImageBitmap){
        try{await this.initWorker(id)}catch{
          if(id!==this.token)return;
          this.worker?.terminate();this.worker=null;
        }
      }
      if(id!==this.token)return;
      if(!this.worker)await this.local(id);
      if(id!==this.token)return;
      this.startup=setTimeout(()=>this.fail(id,'The camera did not supply a usable frame. Reconnect it or try touch controls.'),12500);
      this.active=true;this.busy=false;this.prev=-1;this.last=0;
      this.loop(id);
    }catch(error){
      this.fail(id,({
        NotAllowedError:'Allow camera access in your browser settings, then try again.',
        NotFoundError:'No camera was found. Connect a webcam or use touch controls.',
        NotReadableError:'Camera busy. Close other camera apps and try again.',
        AbortError:'Camera interrupted. Tap to reconnect.'
      })[error.name]||(!v.srcObject?error.message:'Could not load motion tracking. Check your connection or use touch controls.'));
    }
  }
  fail(id,msg){if(id===this.token){this.stop();this.onFail(msg)}}
  async local(id){
    const model=await (await import('./detector.js')).detector();
    if(id!==this.token)model.close();
    else this.model=model;
  }
  initWorker(id){
    return new Promise((resolve,reject)=>{
      const worker=this.worker=new Worker(new URL('./pose-worker.js',import.meta.url));
      this.cancelInit=reject;
      const init=setTimeout(reject,35000);
      let ready=false;
      const fallback=()=>{
        clearTimeout(init);
        if(!ready)reject();
        else if(id===this.token&&this.worker===worker)this.fallback(id);
      };
      worker.onerror=fallback;
      worker.onmessage=({data})=>{
        if(data.failure){fallback();return}
        if(data.ready){ready=true;clearTimeout(init);this.cancelInit=null;resolve();return}
        if(this.worker===worker)this.delivery(data,id);
      };
      worker.postMessage({});
    });
  }
  async fallback(id){
    clearTimeout(this.watch);this.worker?.terminate();this.worker=null;
    this.busy=true;
    try{await this.local(id);if(id===this.token)this.busy=false}
    catch{this.fail(id,'Cannot start the pose model. Try another browser or touch controls.')}
  }
  delivery({p,w,t},id){
    if(id!==this.token)return;
    clearTimeout(this.watch);this.busy=false;
    if(performance.now()-t>650)return;
    clearTimeout(this.startup);
    if(!this.overlay.parentElement.hidden)drawBones(this.overlay,p);
    this.onPose(p,w,this.aspect,t);
  }
  async loop(id){
    if(id!==this.token)return;
    const v=this.video,t=performance.now(),fps=this.low?13:this.worker?24:17;
    this.timer=setTimeout(()=>this.loop(id),this.low?23:13);
    if(this.busy||document.hidden||t-this.last<1000/fps||v.readyState<2||!v.videoWidth||v.currentTime===this.prev)return;
    this.prev=v.currentTime;this.last=t;this.busy=true;
    const c=this.overlay,w=v.videoWidth,h=v.videoHeight;
    if(c.width!==w||c.height!==h||!this.aspect){
      this.aspect=w/h;c.width=w;c.height=h;
      c.parentElement.style.setProperty('--ratio',this.aspect);
    }
    if(this.worker){
      try{
        const bitmap=await createImageBitmap(v);
        if(this.token!==id||!this.worker){bitmap.close();return}
        this.worker.postMessage({t,bitmap},[bitmap]);
        this.watch=setTimeout(()=>{if(id===this.token)this.fallback(id)},4000);
      }catch{if(id===this.token)this.fallback(id)}
    }else{
      try{
        const r=this.model.detectForVideo(v,t);
        this.delivery({p:r.landmarks[0],w:r.worldLandmarks[0],t},id);
      }catch{this.fail(id,'Tracking interrupted. Try restarting your camera.')}
    }
  }
}
