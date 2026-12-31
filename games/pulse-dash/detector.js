// Lazy-loaded after permission. All model, JS and wasm requests are same-origin.
import {FilesetResolver, PoseLandmarker} from './vendor/vision.js';
export async function detector(){
  const files=await FilesetResolver.forVisionTasks(new URL('./vendor/wasm',import.meta.url).href);
  return PoseLandmarker.createFromOptions(files,{
    baseOptions:{modelAssetPath:new URL('./vendor/pose.task',import.meta.url).href,delegate:'CPU'},
    runningMode:'VIDEO',numPoses:1,minPoseDetectionConfidence:.55,
    minPosePresenceConfidence:.55,minTrackingConfidence:.55
  });
}
