let model;
onmessage=async({data:{bitmap,t}})=>{
  try{
    if(!bitmap){
      model=await (await import('./detector.js')).detector();
      postMessage({ready:true});return;
    }
    const result=model.detectForVideo(bitmap,t);
    postMessage({t,p:result.landmarks[0],w:result.worldLandmarks[0]});
  }catch(error){postMessage({failure:error.message||'Worker unavailable'})}
  finally{bitmap?.close()}
};
