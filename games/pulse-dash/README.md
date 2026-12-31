# Pulse Dash

[Play on GitHub Pages](https://leosterb.github.io/Game-Collections/games/pulse-dash/) · [Game Collections](../../README.md)

Help Bolt run above the city. Choose **Motion play** for a front camera, **Touch & keys** for seated play or **Practice** to try either input method with no obstacles. Use **How to play** to review the moves.

## Set up the camera

1. Clear a safe space away from furniture, stairs, people and pets. Supervise children. Use comfortable movements and stop if tired. Choose the touch controls if jumping or balancing is unsafe.
2. Open the HTTPS game page in a current Android Chrome, iPhone Safari or desktop browser. Use a stable stand, preferably in landscape. Give the camera an unobstructed view of one player with light in front of them.
3. Select **Motion play → Allow camera**. The browser may ask for permission. The first use downloads a local copy of the model and one WebAssembly engine, about 15 MB before transfer compression. If permission was blocked, enable camera access for this site and retry.
4. Use the mirrored skeleton to center your body. Keep both feet in frame and leave space above your head and at the sides. Stand upright with your arms down for a little over one second.
5. Raise both hands for two seconds, then lower them during the countdown. The game pauses when you leave view. Face the camera and raise both hands for two seconds to resume or replay after a run. In practice the same gesture starts a scored run. For a practice blast, charge briefly and push before two seconds.
6. **Pause → Recalibrate** sets a new standing position during a run. If you move the phone or substantially change your distance, recalibrate before continuing. Higher sensitivity lowers movement thresholds. With a small screen, mirror your phone to a TV using its built-in controls. Keep facing the phone and allow for mirroring lag.

Camera mode needs a secure origin, browser camera permission, WebAssembly and WebGL 2 for MediaPipe. Fullscreen and screen wake lock are requested only on supported browsers. Some iPhones restrict fullscreen in browser tabs. Low performance mode reduces pixel density, effects and inference frequency. Hide the preview using the camera icon or Settings to keep tracking without displaying video.

## Controls

Wait for the yellow action cue. **Get ready** announces a move before the action window. Watch the shrinking bar and return to your starting position between movements.

| Move | Camera | Keyboard | Touch |
| --- | --- | --- | --- |
| Change lanes | Step to the left or right of your calibrated center | ← / → | Left / Right |
| Center | Return to your starting position | C | Tap the opposite arrow |
| Jump a fence | Small jump that lifts both feet | Space or ↑ | Jump |
| Duck under a beam | Bend knees and lower hips | ↓ | Duck |
| Punch a crate | Extend either fist straight forward and retract | A / D | L hit / R hit |
| Kick a rock | Lift one knee and gently extend your foot | K | Kick |
| Slash an energy wall | Sweep one arm quickly sideways at chest height | S | Slash |
| Charge | Raise both hands for about half a second | Q | Charge |
| Blast | After charging, push both hands toward the lens together | E | Blast |
| Shield | Cross your wrists over your chest briefly | F | Shield |
| Pause | Step out of view | P or Escape | Pause |

Dodge a projectile by stepping out of its lane or raising the shield. An energy slash destroys obstacles in its path and recovers in 3 seconds. A charged blast clears all visible hazards and recovers in 10 seconds. The shield protects you for 2.9 seconds and recovers in 7 seconds. Lower your hands between gestures.

You have three hearts. Clearing hazards earns 100 points each, or 35 when protected by a shield. A coin earns 10. Every third consecutive clear raises the multiplier, up to ×5. Taking a hit resets the streak. Your best eight runs and preferences stay in this browser.

## Running and maintaining the game

From the repository root, run `python3 -m http.server 8080 --bind 127.0.0.1` and open <http://127.0.0.1:8080/games/pulse-dash/> on that computer. A phone on a LAN needs an HTTPS host. Directly opening the HTML file will not load the modules. Deploy the repository root with its relative paths and serve WebAssembly as `application/wasm`. No API key, installation or build step is required.

- `main.js` handles screens, audio, settings, high scores, wake lock and input routing.
- `engine.js` handles obstacle selection, timing, collisions, lives, coins, powers and scoring. `art.js` renders the animated character, city, track and effects using Canvas 2D.
- `camera.js`, `detector.js` and `pose-worker.js` load the detector only after camera permission. A dedicated worker accepts one frame at a time. Browsers without that worker path fall back to throttled local inference. The rendering loop has its own clock.
- `motion.js` filters landmarks, samples the standing position and body proportions and checks joint angles, lateral velocity and depth history. Inferred depth is an estimate. Occlusion, dim rooms and a phone looking up at the player can affect recognition.
- The app requests video only. It keeps frames and short-term pose history in memory. It has no camera upload, recording, analytics or external API. Returning to the game menu or leaving the page stops the camera. Pausing keeps it active for hands-free resume.

## Dependencies and credits

The same-origin vendor folder contains [MediaPipe Tasks Vision 0.10.21](https://www.npmjs.com/package/@mediapipe/tasks-vision/v/0.10.21) with its ESM bundle named `vision.js`, SIMD and non-SIMD WebAssembly builds, and Google's [Pose Landmarker Lite float16 v1 model](https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task) saved as `pose.task`. See the [MediaPipe license](vendor/LICENSE-MediaPipe.txt) and [model documentation](https://ai.google.dev/edge/mediapipe/solutions/vision/pose_landmarker). [Russo One](vendor/Russo-OFL.txt) is distributed under the SIL Open Font License. The original sound effects include the collection's Math Hop coin chime.

## Verification

Run `node tests/core.mjs` with Node 22.12 or newer. This exercises synthetic movement at several body scales and aspect ratios, jitter, gesture isolation, calibration, tracking loss, hazards, powers, cooldowns, scoring and an eight-minute simulation.

Chromium and WebKit tests used simulated mobile layouts, touch and keyboard input. Synthetic landmarks exercised the hands-free start, jump, lost-view pause, resume and recalibration through the actual screen flow. In Chromium a virtual camera with a still pose image exercised real MediaPipe inference, the skeleton overlay, both worker and fallback paths, same-origin requests and camera shutdown. WebKit processed the same pose image from a simulated video stream using its local fallback. Permission denial was simulated separately. The collection and runner layouts were checked from 320 × 480 to 1600 × 900, including landscape phones.

**Physical verification is still needed.** No physical smartphone or webcam was available. To check a device, run Practice twice in a clear space, confirm all moves including both punches and the charge-and-push sequence, then test leaving and returning during a run. Compare normal and low performance modes and confirm the camera indicator goes off at the main menu.
