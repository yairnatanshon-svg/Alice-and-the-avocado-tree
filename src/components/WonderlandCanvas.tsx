import React, { useEffect, useRef, useState } from 'react';
import { DocumentarySoundscape } from '../videoArt/soundscape';

interface OneShotBeat {
  id: string;
  src: string;
  alt: string;
  durationMs: number;
  // Handheld shoulder-rig camera trajectory
  scaleStart: number;
  scaleEnd: number;
  originX: number;
  originY: number;
  panXStart: number;
  panXEnd: number;
  panYStart: number;
  panYEnd: number;
  // Documentary camera behavior
  walkingIntensity: number; // 0 = braced close-up stillness, 1 = slow tracking walk
  handheldSway: number; // Natural human shoulder/breathing motion scale
  focusPullAt: number; // Normalized time (0..1) where 1st AC subtly pulls/locks focus
  focusPullStrength: number; // Max subtle optical defocus in px during focus hunt
  // Naturalistic ARRI Alexa documentary color continuity (overcast dawn -> late dusk)
  tempShift: number; // Very subtle hue-rotate in degrees (-4 to +2)
  saturation: number;
  contrast: number;
  exposureStart: number;
  exposureEnd: number;
  // Direction of the hidden foreground tree-trunk/foliage wipe exiting this beat
  wipeDir: 1 | -1;
  wipeStyle: 'trunk' | 'canopy';
  vignetteStrength: number;
}

/**
 * 6-Beat Continuous Handheld Documentary "One-Shot" Sequence:
 * Shot in a single unbroken cinéma-vérité visual language inside a real overcast
 * avocado orchard. Hidden foreground tree-trunk & wet foliage occlusions stitch
 * each continuous camera movement seamlessly without visible cuts or fantasy VFX.
 *
 *  0. Morning Orchard Portrait — Handheld tracking beside Alice as she spots movement below
 *  1. Undergrowth Pan — Low documentary shot of the feral white rabbit & muddy pocket watch
 *  2. Root Burrow — Dropping low behind her shoulder as the rabbit slips into the earth
 *  3. The Wild Mushroom — Intimate close-up of her quiet, hesitant bite under hanging avocados
 *  4. Forced-Perspective Stillness — Low ground angle among wild mushrooms as dusk closes in
 *  5. Altered Dusk Portrait — Razor-thin 85mm close-up with the pale rabbit blurred behind her
 */
const ONE_SHOT_BEATS: OneShotBeat[] = [
  {
    id: 'orchardWalk',
    src: '/src/assets/images/doc_orchard_portrait_1796214682102.jpg',
    alt: 'צילום תיעודי כף יד של צעירה צועדת בשקט בין שורות מטע האבוקדו בבוקר מעונן',
    durationMs: 11200,
    scaleStart: 1.07,
    scaleEnd: 1.13,
    originX: 54,
    originY: 36,
    panXStart: -14,
    panXEnd: 12,
    panYStart: -6,
    panYEnd: 10,
    walkingIntensity: 0.92,
    handheldSway: 1.0,
    focusPullAt: 0.14,
    focusPullStrength: 1.15,
    tempShift: 0,
    saturation: 0.96,
    contrast: 1.04,
    exposureStart: 0.98,
    exposureEnd: 0.94,
    wipeDir: 1,
    wipeStyle: 'canopy',
    vignetteStrength: 0.36,
  },
  {
    id: 'whiteRabbit',
    src: '/src/assets/images/doc_white_rabbit_1796214684575.jpg',
    alt: 'ארנב בר לבן מאובק עוצר בין שורשי אבוקדו וצינור טפטוף ליד שעון כיס עתיק שקוע בבוץ',
    durationMs: 10400,
    scaleStart: 1.09,
    scaleEnd: 1.16,
    originX: 56,
    originY: 50,
    panXStart: 14,
    panXEnd: -10,
    panYStart: 8,
    panYEnd: -4,
    walkingIntensity: 0.42,
    handheldSway: 0.85,
    focusPullAt: 0.22,
    focusPullStrength: 1.45,
    tempShift: -1.5,
    saturation: 0.94,
    contrast: 1.06,
    exposureStart: 0.95,
    exposureEnd: 0.91,
    wipeDir: -1,
    wipeStyle: 'trunk',
    vignetteStrength: 0.42,
  },
  {
    id: 'burrowReach',
    src: '/src/assets/images/doc_burrow_reach_1796214685611.jpg',
    alt: 'הצעירה כורעת על עלי האבוקדו הלחים ומציצה למחילה חשוכה בין השורשים שבה נעלם הארנב',
    durationMs: 10800,
    scaleStart: 1.08,
    scaleEnd: 1.17,
    originX: 51,
    originY: 54,
    panXStart: -12,
    panXEnd: 8,
    panYStart: -4,
    panYEnd: 8,
    walkingIntensity: 0.55,
    handheldSway: 0.92,
    focusPullAt: 0.18,
    focusPullStrength: 1.3,
    tempShift: -2.0,
    saturation: 0.93,
    contrast: 1.07,
    exposureStart: 0.93,
    exposureEnd: 0.89,
    wipeDir: 1,
    wipeStyle: 'canopy',
    vignetteStrength: 0.45,
  },
  {
    id: 'mushroomBite',
    src: '/src/assets/images/doc_mushroom_bite_1796214687525.jpg',
    alt: 'קלוז-אפ תיעודי אינטימי של הצעירה כורעת תחת ענפי אבוקדו ונוגסת בהססנות בפטריית בר',
    durationMs: 11800,
    // Slightly higher base scale crops outer dark matte edges cleanly for edge-to-edge realism
    scaleStart: 1.15,
    scaleEnd: 1.22,
    originX: 52,
    originY: 42,
    panXStart: 6,
    panXEnd: -6,
    panYStart: 4,
    panYEnd: -4,
    walkingIntensity: 0.12,
    handheldSway: 0.68,
    focusPullAt: 0.15,
    focusPullStrength: 1.25,
    tempShift: -2.5,
    saturation: 0.91,
    contrast: 1.08,
    exposureStart: 0.92,
    exposureEnd: 0.87,
    wipeDir: -1,
    wipeStyle: 'trunk',
    vignetteStrength: 0.47,
  },
  {
    id: 'canopyScale',
    src: '/src/assets/images/doc_canopy_scale_1796214689610.jpg',
    alt: 'זווית נמוכה בין פטריות בר לחות וגזעי אבוקדו כהים כשהצעירה יושבת דוממת בעומק המטע המחשיך',
    durationMs: 11400,
    scaleStart: 1.14,
    scaleEnd: 1.07, // Quiet reverse creep — subtle grounded vertigo unease
    originX: 50,
    originY: 50,
    panXStart: -8,
    panXEnd: 10,
    panYStart: 6,
    panYEnd: -6,
    walkingIntensity: 0.18,
    handheldSway: 0.72,
    focusPullAt: 0.34,
    focusPullStrength: 1.55,
    tempShift: -3.5,
    saturation: 0.89,
    contrast: 1.09,
    exposureStart: 0.9,
    exposureEnd: 0.85,
    wipeDir: 1,
    wipeStyle: 'trunk',
    vignetteStrength: 0.5,
  },
  {
    id: 'alteredPortrait',
    src: '/src/assets/images/doc_altered_portrait_1796214689900.jpg',
    alt: 'פורטריט קלוז-אפ תיעודי בשעת דמדומים של הצעירה במבט שקט ורחב כשמאחוריה בערפל מטושטש דמות הארנב הלבן',
    durationMs: 12200,
    scaleStart: 1.08,
    scaleEnd: 1.15,
    originX: 43,
    originY: 41,
    panXStart: 5,
    panXEnd: -7,
    panYStart: 2,
    panYEnd: -3,
    walkingIntensity: 0.05,
    handheldSway: 0.58,
    focusPullAt: 0.62, // Late subtle focus breath toward the blurred rabbit behind her, then returning to her eyes
    focusPullStrength: 1.35,
    tempShift: -4.0,
    saturation: 0.88,
    contrast: 1.08,
    exposureStart: 0.9,
    exposureEnd: 0.86,
    wipeDir: -1,
    wipeStyle: 'canopy',
    vignetteStrength: 0.52,
  },
];

interface RainDropMote {
  x: number;
  y: number;
  vy: number;
  vx: number;
  len: number;
  alpha: number;
  phase: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Renders a hyper-naturalistic, heavily out-of-focus dark avocado tree trunk
 * or overhanging wet foliage cluster sweeping close past the camera lens to
 * conceal the seamless one-shot transition (the classic '1917' / Lubezki
 * foreground occlusion wipe).
 */
function drawForegroundOcclusionWipe(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  progress: number, // 0..1 across the 1.45s wipe
  dir: 1 | -1,
  style: 'trunk' | 'canopy',
) {
  if (progress <= 0 || progress >= 1) return;

  // Smooth S-curve travel across the entire lens width
  const eased = progress * progress * (3 - 2 * progress);
  const travel = dir === 1 ? lerp(-0.55, 1.55, eased) : lerp(1.55, -0.55, eased);
  const centerX = travel * width;

  // Peak opacity right as the blurred trunk/branch covers the sensor around progress = 0.5
  const envelope = Math.sin(progress * Math.PI);
  const peakAlpha = clamp(envelope * 1.18, 0, 0.99);

  ctx.save();

  if (style === 'trunk') {
    // Wide deeply-defocused dark damp avocado trunk passing centimeters from the matte box
    const trunkW = width * 1.05;
    const tilt = dir * 0.055;

    ctx.translate(centerX, height * 0.5);
    ctx.rotate(tilt);

    const grad = ctx.createLinearGradient(-trunkW * 0.72, 0, trunkW * 0.72, 0);
    grad.addColorStop(0, 'rgba(8, 11, 9, 0)');
    grad.addColorStop(0.14, `rgba(10, 13, 10, ${(peakAlpha * 0.9).toFixed(3)})`);
    grad.addColorStop(0.32, `rgba(6, 8, 6, ${(peakAlpha * 0.995).toFixed(3)})`);
    grad.addColorStop(0.52, `rgba(12, 16, 11, ${(peakAlpha * 0.995).toFixed(3)})`); // Hint of damp moss on bark
    grad.addColorStop(0.74, `rgba(7, 9, 7, ${(peakAlpha * 0.96).toFixed(3)})`);
    grad.addColorStop(0.88, `rgba(9, 12, 9, ${(peakAlpha * 0.72).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(8, 11, 9, 0)');

    ctx.fillStyle = grad;
    ctx.fillRect(-trunkW * 0.72, -height * 0.8, trunkW * 1.44, height * 1.6);
  } else {
    // Low overhanging cluster of wet glossy avocado leaves brushing past the lens
    const sweepW = width * 1.18;
    const baseGrad = ctx.createRadialGradient(
      centerX,
      height * 0.46,
      width * 0.16,
      centerX,
      height * 0.48,
      sweepW * 0.82,
    );
    baseGrad.addColorStop(0, `rgba(7, 11, 8, ${(peakAlpha * 0.995).toFixed(3)})`);
    baseGrad.addColorStop(0.58, `rgba(10, 15, 11, ${(peakAlpha * 0.96).toFixed(3)})`);
    baseGrad.addColorStop(0.84, `rgba(8, 12, 9, ${(peakAlpha * 0.68).toFixed(3)})`);
    baseGrad.addColorStop(1, 'rgba(8, 12, 9, 0)');

    ctx.fillStyle = baseGrad;
    ctx.fillRect(0, 0, width, height);

    // Three large deeply-defocused foreground leaf silhouettes trailing at slightly different parallax
    const offsets = [
      { dx: -0.18, dy: -0.2, rx: 0.42, ry: 0.28, rot: -0.32 * dir },
      { dx: 0.04, dy: 0.14, rx: 0.46, ry: 0.3, rot: 0.26 * dir },
      { dx: 0.2, dy: -0.06, rx: 0.4, ry: 0.28, rot: -0.18 * dir },
    ];

    for (let i = 0; i < offsets.length; i++) {
      const o = offsets[i];
      ctx.save();
      ctx.translate(centerX + o.dx * width, height * (0.5 + o.dy));
      ctx.rotate(o.rot);
      const r = width * o.rx;
      ctx.scale(1, o.ry / o.rx);
      const leafGrad = ctx.createRadialGradient(0, 0, r * 0.15, 0, 0, r);
      leafGrad.addColorStop(0, `rgba(6, 10, 7, ${(peakAlpha * 0.94).toFixed(3)})`);
      leafGrad.addColorStop(0.65, `rgba(10, 15, 11, ${(peakAlpha * 0.62).toFixed(3)})`);
      leafGrad.addColorStop(1, 'rgba(6, 10, 7, 0)');
      ctx.fillStyle = leafGrad;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  ctx.restore();
}

export const WonderlandCanvas: React.FC = () => {
  const [visibleBeat, setVisibleBeat] = useState(0);
  const [loadedMap, setLoadedMap] = useState<Record<number, boolean>>({});
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});

  const stageRef = useRef<HTMLDivElement | null>(null);
  const plateRefs = useRef<Array<HTMLDivElement | null>>([]);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<DocumentarySoundscape | null>(null);

  const animRef = useRef({
    beatIdx: 0,
    beatElapsed: 0,
    totalTime: 0,
    // Seamless foreground-occlusion one-shot transition state
    inTransition: false,
    transitionElapsed: 0,
    transitionDuration: 1420,
    transitionSwapped: false,
    transitionNextIdx: 1,
    transitionDir: 1 as 1 | -1,
    transitionStyle: 'canopy' as 'trunk' | 'canopy',
    // Subtle operator framing nudge from pointer & manual focus-ring nudge from wheel
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    manualFocusNudge: 0,
    // 24fps organic cinema grain clock
    grainAccum: 0,
    grainOffsetX: 0,
    grainOffsetY: 0,
  });

  // Preload all 6 documentary cinema frames upfront so transitions never hitch
  useEffect(() => {
    ONE_SHOT_BEATS.forEach((beat, idx) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => setLoadedMap((prev) => ({ ...prev, [idx]: true }));
      img.onerror = () => setFailedMap((prev) => ({ ...prev, [idx]: true }));
      img.src = beat.src;
    });
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const soundscape = new DocumentarySoundscape();
    soundRef.current = soundscape;

    const reducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Very sparse, barely visible damp orchard mist droplets falling from overhanging wet leaves
    const drizzleMotes: RainDropMote[] = Array.from({ length: 16 }, (_, i) => ({
      x: ((i * 79.3) % 100) / 100,
      y: ((i * 41.7) % 100) / 100,
      vy: 0.08 + (i % 4) * 0.045,
      vx: -0.008 + (i % 3) * 0.006,
      len: 2.5 + (i % 4) * 2.2,
      alpha: 0.04 + (i % 4) * 0.022,
      phase: i * 1.7,
    }));

    // Fine monochromatic 35mm / ARRI Alexa sensor grain tile (refreshed at authentic 24fps)
    const grainSize = 160;
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = grainSize;
    grainCanvas.height = grainSize;
    const gCtx = grainCanvas.getContext('2d')!;
    const gImg = gCtx.createImageData(grainSize, grainSize);
    for (let i = 0; i < gImg.data.length; i += 4) {
      // Natural gaussian-ish film grain distribution around mid-grey
      const v = Math.floor(((Math.random() + Math.random()) * 0.5) * 255);
      gImg.data[i] = v;
      gImg.data[i + 1] = v;
      gImg.data[i + 2] = v;
      gImg.data[i + 3] = 15;
    }
    gCtx.putImageData(gImg, 0, 0);
    const grainPattern = ctx.createPattern(grainCanvas, 'repeat');

    const startSeamlessWipe = () => {
      const st = animRef.current;
      if (st.inTransition) return;
      const currentBeat = ONE_SHOT_BEATS[st.beatIdx];
      st.inTransition = true;
      st.transitionElapsed = 0;
      st.transitionSwapped = false;
      st.transitionNextIdx = (st.beatIdx + 1) % ONE_SHOT_BEATS.length;
      st.transitionDir = currentBeat.wipeDir;
      st.transitionStyle = currentBeat.wipeStyle;
      soundscape.triggerFoliageBrush();
    };

    const onPointerMove = (e: PointerEvent) => {
      animRef.current.pointerX = (e.clientX / Math.max(1, width)) * 2 - 1;
      animRef.current.pointerY = (e.clientY / Math.max(1, height)) * 2 - 1;
    };

    const onClick = () => {
      // First click silently unlocks realistic orchard field audio without interrupting the shot.
      // Subsequent clicks smoothly steer the camera past the next tree trunk into the next beat.
      const justUnlocked = soundscape.unlock();
      if (!justUnlocked) {
        startSeamlessWipe();
      }
    };

    const onWheel = (e: WheelEvent) => {
      const st = animRef.current;
      st.manualFocusNudge = clamp(
        st.manualFocusNudge + Math.abs(e.deltaY) * 0.0045,
        0,
        2.2,
      );
    };

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('click', onClick);
    window.addEventListener('wheel', onWheel, { passive: true });

    let lastTs = performance.now();
    let rafId = 0;

    const frame = (now: number) => {
      const dt = Math.min((now - lastTs) / 1000, 0.05);
      lastTs = now;

      const st = animRef.current;
      const motion = reducedMotion ? 0.12 : 1.0;
      st.totalTime += dt * motion;
      st.beatElapsed += dt * 1000 * motion;

      // Advance organic hidden foreground-occlusion one-shot transition
      let wipeProgress = 0;
      if (st.inTransition) {
        st.transitionElapsed += dt * 1000;
        wipeProgress = clamp(st.transitionElapsed / st.transitionDuration, 0, 1);

        // Swap the underlying continuous plate right behind the dark blurred trunk/foliage midpoint
        if (!st.transitionSwapped && wipeProgress >= 0.48) {
          st.transitionSwapped = true;
          st.beatIdx = st.transitionNextIdx;
          st.beatElapsed = 0;
          setVisibleBeat(st.beatIdx);
        }

        if (wipeProgress >= 1) {
          st.inTransition = false;
          wipeProgress = 0;
        }
      } else if (
        !reducedMotion &&
        st.beatElapsed >= ONE_SHOT_BEATS[st.beatIdx].durationMs
      ) {
        startSeamlessWipe();
      }

      const curBeat = ONE_SHOT_BEATS[st.beatIdx];
      const p = clamp(st.beatElapsed / curBeat.durationMs, 0, 1);
      const easeP = p * p * (3 - 2 * p);

      // Heavy realistic Steadicam / shoulder-rig pointer damping
      const damp = 1 - Math.exp(-1.9 * dt);
      st.smoothPointerX = lerp(st.smoothPointerX, st.pointerX, damp);
      st.smoothPointerY = lerp(st.smoothPointerY, st.pointerY, damp);
      st.manualFocusNudge *= Math.exp(-2.1 * dt);

      // Update documentary field soundscape
      const isOccluded =
        st.inTransition && wipeProgress > 0.22 && wipeProgress < 0.78;
      soundscape.update(
        st.beatIdx,
        dt,
        curBeat.walkingIntensity > 0.35,
        isOccluded,
        st.totalTime,
      );

      // =====================================================================
      // REALISTIC HANDHELD SHOULDER-RIG PHYSICS (Breathing + Footsteps + Drift)
      // =====================================================================
      const t = st.totalTime;
      const sway = curBeat.handheldSway * motion;
      const walk = curBeat.walkingIntensity * motion;

      // Operator breathing (slow natural chest rise/fall)
      const breathY = Math.sin(t * 1.48) * 2.1 * sway;
      const breathRoll = Math.sin(t * 0.92 + 0.7) * 0.16 * sway;

      // Natural slow footsteps on soft wet orchard earth (left/right weight cadence)
      const stepPhase = t * 2.75;
      const stepBobY = Math.abs(Math.sin(stepPhase)) * -3.6 * walk;
      const stepShiftX = Math.sin(stepPhase) * 3.1 * walk;
      const stepRoll = Math.cos(stepPhase) * 0.22 * walk;

      // Organic micro-stabilization drift (human shoulder holding cinema rig)
      const microX =
        (Math.sin(t * 0.63) * 2.6 + Math.sin(t * 1.91 + 1.2) * 0.9) * sway;
      const microY =
        (Math.cos(t * 0.54 + 0.4) * 2.1 + Math.sin(t * 2.13) * 0.75) * sway;

      // Directional pan momentum right as the operator steers around a trunk/branch
      let whipPanX = 0;
      let whipRoll = 0;
      let occlusionExposureDip = 1.0;
      let occlusionBlur = 0;
      if (st.inTransition) {
        // Before midpoint: camera accelerates into the wipe; after midpoint: decelerates smoothly out
        if (wipeProgress < 0.48) {
          const k = smoothstep(0, 0.48, wipeProgress);
          whipPanX = -st.transitionDir * k * 42;
          whipRoll = -st.transitionDir * k * 0.48;
        } else {
          const k = 1 - smoothstep(0.48, 1.0, wipeProgress);
          whipPanX = st.transitionDir * k * 38;
          whipRoll = st.transitionDir * k * 0.42;
        }
        const ocPeak = Math.sin(wipeProgress * Math.PI);
        occlusionExposureDip = 1 - ocPeak * 0.36; // Natural darkening when dark bark blocks ambient sky light
        occlusionBlur = ocPeak * 2.8; // Natural focus breathing during close foreground pass
      }

      // =====================================================================
      // OPTICAL 1ST-AC MANUAL FOCUS-PULL (Crisp locked image with brief human hunts)
      // =====================================================================
      const focusDist = Math.abs(p - curBeat.focusPullAt);
      const focusHunt =
        Math.exp(-(focusDist * focusDist) / 0.0042) * curBeat.focusPullStrength;
      const opticalBlur = focusHunt + occlusionBlur + st.manualFocusNudge;

      // Subtle natural overcast cloud exposure breathing (±1.5%)
      const cloudExposure = 1 + Math.sin(t * 0.22) * 0.015;
      const exposure =
        lerp(curBeat.exposureStart, curBeat.exposureEnd, easeP) *
        cloudExposure *
        occlusionExposureDip;

      // Apply continuous camera transform to active beat
      const activeEl = plateRefs.current[st.beatIdx];
      if (activeEl) {
        const scale = lerp(curBeat.scaleStart, curBeat.scaleEnd, easeP);
        const tx =
          lerp(curBeat.panXStart, curBeat.panXEnd, easeP) +
          stepShiftX +
          microX +
          whipPanX -
          st.smoothPointerX * 10;
        const ty =
          lerp(curBeat.panYStart, curBeat.panYEnd, easeP) +
          breathY +
          stepBobY +
          microY -
          st.smoothPointerY * 7;
        const rot = breathRoll + stepRoll + whipRoll;

        activeEl.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(3)}deg) scale(${scale.toFixed(4)})`;
      }

      if (stageRef.current) {
        const filterStr =
          opticalBlur > 0.06
            ? `hue-rotate(${curBeat.tempShift.toFixed(1)}deg) saturate(${curBeat.saturation.toFixed(3)}) contrast(${curBeat.contrast.toFixed(3)}) brightness(${exposure.toFixed(3)}) blur(${opticalBlur.toFixed(2)}px)`
            : `hue-rotate(${curBeat.tempShift.toFixed(1)}deg) saturate(${curBeat.saturation.toFixed(3)}) contrast(${curBeat.contrast.toFixed(3)}) brightness(${exposure.toFixed(3)})`;
        stageRef.current.style.filter = filterStr;
      }

      // =====================================================================
      // OPTICAL OVERLAY CANVAS:
      //  1. Sparse real falling condensation droplets from wet orchard leaves
      //  2. Authentic foreground dark trunk / wet canopy occlusion wipe
      //  3. Subtle vintage 40mm Cooke lens edge falloff (natural vignette)
      //  4. 24fps monochromatic Alexa / 35mm fine organic grain
      // =====================================================================
      ctx.clearRect(0, 0, width, height);

      // 1. Barely-visible real falling water condensation motes under overcast sky
      ctx.save();
      for (let i = 0; i < drizzleMotes.length; i++) {
        const d = drizzleMotes[i];
        d.y += d.vy * dt * motion;
        d.x += (d.vx + Math.sin(t * 0.4 + d.phase) * 0.004) * dt * motion;
        if (d.y > 1.04) {
          d.y = -0.04;
          d.x = Math.random();
        }
        if (d.x < -0.02) d.x = 1.02;
        if (d.x > 1.02) d.x = -0.02;

        const px = d.x * width;
        const py = d.y * height;
        ctx.strokeStyle = `rgba(210, 218, 214, ${d.alpha.toFixed(3)})`;
        ctx.lineWidth = 0.85;
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.lineTo(px + d.vx * 24, py + d.len);
        ctx.stroke();
      }
      ctx.restore();

      // 2. Seamless One-Shot Foreground Occlusion Wipe (blurred trunk or overhanging wet leaves)
      if (st.inTransition) {
        drawForegroundOcclusionWipe(
          ctx,
          width,
          height,
          wipeProgress,
          st.transitionDir,
          st.transitionStyle,
        );
      }

      // 3. Natural vintage 40mm cinema lens optical corner falloff (subtle, credible)
      const maxDim = Math.max(width, height);
      const vStr = curBeat.vignetteStrength;
      const vig = ctx.createRadialGradient(
        width * 0.5,
        height * 0.48,
        maxDim * 0.34,
        width * 0.5,
        height * 0.5,
        maxDim * 0.78,
      );
      vig.addColorStop(0, 'rgba(0, 0, 0, 0)');
      vig.addColorStop(0.68, `rgba(6, 8, 7, ${(vStr * 0.28).toFixed(3)})`);
      vig.addColorStop(1, `rgba(4, 6, 5, ${vStr.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // 4. Authentic 24fps fine monochromatic cinema sensor grain
      if (grainPattern && !reducedMotion) {
        st.grainAccum += dt;
        if (st.grainAccum >= 1 / 24) {
          st.grainAccum = 0;
          st.grainOffsetX = (Math.random() * grainSize) | 0;
          st.grainOffsetY = (Math.random() * grainSize) | 0;
        }
        ctx.save();
        ctx.globalAlpha = 0.38;
        ctx.translate(-st.grainOffsetX, -st.grainOffsetY);
        ctx.fillStyle = grainPattern;
        ctx.fillRect(
          st.grainOffsetX,
          st.grainOffsetY,
          width + grainSize,
          height + grainSize,
        );
        ctx.restore();
      }

      rafId = requestAnimationFrame(frame);
    };

    rafId = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(rafId);
      soundscape.dispose();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('click', onClick);
      window.removeEventListener('wheel', onWheel);
    };
  }, []);

  const anyLoaded = Object.values(loadedMap).some(Boolean);

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-[#070908] cursor-default select-none"
      aria-label="צילום קולנועי תיעודי רציף בוואן-שוט במטע אבוקדו"
    >
      {/* Clean neutral dark slate while initial film frame decodes */}
      {!anyLoaded && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 50% 48%, #141a15 0%, #090c0a 65%, #060807 100%)',
          }}
        />
      )}

      {/* Unbroken Handheld Documentary Optical Stage */}
      <div
        ref={stageRef}
        className="absolute inset-0 h-full w-full will-change-[filter]"
      >
        {ONE_SHOT_BEATS.map((beat, idx) => {
          const isVisible = idx === visibleBeat;
          const isLoaded = Boolean(loadedMap[idx]);
          const isFailed = Boolean(failedMap[idx]);

          return (
            <div
              key={beat.id}
              ref={(el) => {
                plateRefs.current[idx] = el;
              }}
              className="absolute inset-[-7%] h-[114%] w-[114%] will-change-transform transition-opacity duration-[340ms] ease-in-out"
              style={{
                opacity: isVisible && isLoaded ? 1 : 0,
                transformOrigin: `${beat.originX}% ${beat.originY}%`,
              }}
            >
              {!isFailed ? (
                <img
                  src={beat.src}
                  alt={beat.alt}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="h-full w-full"
                  style={{
                    background:
                      'radial-gradient(circle at 50% 48%, #161d17 0%, #0a0d0b 65%, #060807 100%)',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Natural Optical Canvas: Wet Orchard Air, Seamless Foreground Trunk/Branch One-Shot Wipes & 24fps Film Grain */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
};
