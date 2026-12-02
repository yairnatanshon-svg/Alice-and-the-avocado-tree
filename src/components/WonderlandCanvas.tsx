import React, { useEffect, useRef, useState } from 'react';
import { WonderlandSoundscape } from '../videoArt/soundscape';

interface VideoArtAct {
  id: string;
  src: string;
  alt: string;
  durationMs: number;
  // Camera dolly & surreal Wonderland scale choreography
  scaleStart: number;
  scaleEnd: number;
  originX: number;
  originY: number;
  panXStart: number;
  panXEnd: number;
  panYStart: number;
  panYEnd: number;
  rotateStartDeg: number;
  rotateEndDeg: number;
  anamorphicAmp: number; // Surreal "grow taller / grow shorter" stretch amplitude
  // Aesthetic grading & indistinct dream softness
  hueStart: number;
  hueEnd: number;
  satStart: number;
  satEnd: number;
  contrastStart: number;
  contrastEnd: number;
  brightStart: number;
  brightEnd: number;
  sepiaStart: number;
  sepiaEnd: number;
  blurMin: number;
  blurMax: number;
  // Atmospheric layering
  ghostStrength: number; // Chromatic double-exposure intensity
  flickerStrength: number; // Subtle 16mm shutter-drag flicker
  vignetteDepth: number; // 0.55 = airy fresh morning, 0.94 = deep nocturnal chiaroscuro
  tintRgb: [number, number, number, number]; // Overlay multiply wash
  mistRgb: [number, number, number];
  mistOpacity: number;
  sporeRgb: [number, number, number];
  sporeDensity: number;
}

/**
 * 7-Act Continuous Video Art Choreography:
 *   Act 0: Fresh Morning Alice in luminous avocado orchard (small rabbit darts across grass!)
 *   Act 1: The Small White Rabbit with pocket watch in dimming mist
 *   Act 2: Rabbit scurries & leaps headfirst into mossy avocado-root burrow while Alice reaches
 *   Act 3: Experience I — Weightless spiral descent down the root-lined rabbit hole
 *   Act 4: Experience II — Twilight Alice bites the speckled mushroom beneath hanging avocados
 *   Act 5: Experience III — Surreal shrinking hallucination beneath giant looming mushrooms
 *   Act 6: Experience IV — Haunting double-exposure Transformation & fractured clock-time
 */
const VIDEO_ART_ACTS: VideoArtAct[] = [
  {
    id: 'freshMorning',
    src: '/src/assets/images/wonderland_fresh_alice_1796213527981.jpg',
    alt: 'אליס רעננה באור בוקר רך בתוך מטע אבוקדו ירוק',
    durationMs: 10500,
    scaleStart: 1.03,
    scaleEnd: 1.12,
    originX: 50,
    originY: 42,
    panXStart: 8,
    panXEnd: -6,
    panYStart: 4,
    panYEnd: -4,
    rotateStartDeg: -0.25,
    rotateEndDeg: 0.25,
    anamorphicAmp: 0.005,
    hueStart: 2,
    hueEnd: -8,
    satStart: 1.02,
    satEnd: 0.86,
    contrastStart: 1.04,
    contrastEnd: 1.1,
    brightStart: 1.02,
    brightEnd: 0.86,
    sepiaStart: 0.04,
    sepiaEnd: 0.1,
    blurMin: 0.15,
    blurMax: 0.85,
    ghostStrength: 0.04,
    flickerStrength: 0.015,
    vignetteDepth: 0.52,
    tintRgb: [22, 32, 22, 0.08],
    mistRgb: [215, 224, 206],
    mistOpacity: 0.05,
    sporeRgb: [248, 238, 198],
    sporeDensity: 0.45,
  },
  {
    id: 'rabbitAppears',
    src: '/src/assets/images/wonderland_white_rabbit_1796212938797.jpg',
    alt: 'הארנב הלבן בחליפה ושעון כיס מציץ מבין הפטריות במטע המחשיך',
    durationMs: 8500,
    scaleStart: 1.06,
    scaleEnd: 1.17,
    originX: 62,
    originY: 50,
    panXStart: -10,
    panXEnd: 14,
    panYStart: 4,
    panYEnd: -6,
    rotateStartDeg: 0.4,
    rotateEndDeg: -0.6,
    anamorphicAmp: 0.012,
    hueStart: -6,
    hueEnd: -16,
    satStart: 0.84,
    satEnd: 0.78,
    contrastStart: 1.12,
    contrastEnd: 1.18,
    brightStart: 0.88,
    brightEnd: 0.78,
    sepiaStart: 0.08,
    sepiaEnd: 0.16,
    blurMin: 0.7,
    blurMax: 1.65,
    ghostStrength: 0.14,
    flickerStrength: 0.03,
    vignetteDepth: 0.82,
    tintRgb: [14, 22, 26, 0.24],
    mistRgb: [154, 168, 174],
    mistOpacity: 0.085,
    sporeRgb: [232, 214, 168],
    sporeDensity: 0.65,
  },
  {
    id: 'burrowChase',
    src: '/src/assets/images/wonderland_rabbit_burrow_1796213528211.jpg',
    alt: 'הארנב הקטן מתרוצץ וקופץ למחילה בין שורשי עץ האבוקדו ואליס מנסה להגיע אליו',
    durationMs: 9500,
    scaleStart: 1.04,
    scaleEnd: 1.24,
    originX: 42,
    originY: 66,
    panXStart: 16,
    panXEnd: -18,
    panYStart: -6,
    panYEnd: 14,
    rotateStartDeg: -0.5,
    rotateEndDeg: 1.1,
    anamorphicAmp: 0.018,
    hueStart: -10,
    hueEnd: -22,
    satStart: 0.82,
    satEnd: 0.72,
    contrastStart: 1.14,
    contrastEnd: 1.22,
    brightStart: 0.84,
    brightEnd: 0.72,
    sepiaStart: 0.1,
    sepiaEnd: 0.18,
    blurMin: 0.85,
    blurMax: 2.1,
    ghostStrength: 0.19,
    flickerStrength: 0.045,
    vignetteDepth: 0.88,
    tintRgb: [12, 20, 22, 0.3],
    mistRgb: [142, 160, 158],
    mistOpacity: 0.11,
    sporeRgb: [212, 218, 192],
    sporeDensity: 0.8,
  },
  {
    id: 'fallingTunnel',
    src: '/src/assets/images/wonderland_falling_tunnel_1796213528717.jpg',
    alt: 'אליס צוללת בנפילה איטית במחילת שורשי האבוקדו בין שעוני כיס ועלים מרחפים',
    durationMs: 9500,
    scaleStart: 1.08,
    scaleEnd: 1.32,
    originX: 50,
    originY: 54,
    panXStart: 0,
    panXEnd: 0,
    panYStart: -10,
    panYEnd: 16,
    rotateStartDeg: -3.2,
    rotateEndDeg: 4.4,
    anamorphicAmp: 0.036,
    hueStart: -18,
    hueEnd: -34,
    satStart: 0.78,
    satEnd: 0.96,
    contrastStart: 1.18,
    contrastEnd: 1.26,
    brightStart: 0.82,
    brightEnd: 0.74,
    sepiaStart: 0.2,
    sepiaEnd: 0.08,
    blurMin: 1.2,
    blurMax: 2.8,
    ghostStrength: 0.28,
    flickerStrength: 0.065,
    vignetteDepth: 0.94,
    tintRgb: [20, 14, 34, 0.34],
    mistRgb: [146, 138, 176],
    mistOpacity: 0.12,
    sporeRgb: [198, 224, 216],
    sporeDensity: 1.0,
  },
  {
    id: 'mushroomBite',
    src: '/src/assets/images/wonderland_alice_orchard_1796212935335.jpg',
    alt: 'אליס כורעת במטע האבוקדו האפלולי ונוגסת בפטרייה בעוד הארנב צופה מהערפל',
    durationMs: 10000,
    scaleStart: 1.06,
    scaleEnd: 1.2,
    originX: 42,
    originY: 44,
    panXStart: -10,
    panXEnd: 12,
    panYStart: 6,
    panYEnd: -8,
    rotateStartDeg: 0.5,
    rotateEndDeg: -0.7,
    anamorphicAmp: 0.026,
    hueStart: -12,
    hueEnd: 18,
    satStart: 0.82,
    satEnd: 0.74,
    contrastStart: 1.14,
    contrastEnd: 1.22,
    brightStart: 0.84,
    brightEnd: 0.76,
    sepiaStart: 0.08,
    sepiaEnd: 0.26,
    blurMin: 0.85,
    blurMax: 2.3,
    ghostStrength: 0.22,
    flickerStrength: 0.05,
    vignetteDepth: 0.9,
    tintRgb: [18, 22, 16, 0.28],
    mistRgb: [152, 164, 152],
    mistOpacity: 0.1,
    sporeRgb: [236, 206, 146],
    sporeDensity: 0.95,
  },
  {
    id: 'shrinkingCathedral',
    src: '/src/assets/images/wonderland_scale_dream_1796212937626.jpg',
    alt: 'חוויית התכווצות תחת פטריות ענקיות ואבוקדו עצומים בערפל לילי',
    durationMs: 9500,
    scaleStart: 1.24,
    scaleEnd: 1.04,
    originX: 50,
    originY: 64,
    panXStart: 8,
    panXEnd: -8,
    panYStart: 12,
    panYEnd: -10,
    rotateStartDeg: -0.9,
    rotateEndDeg: 0.8,
    anamorphicAmp: 0.052, // Strong surreal tall/short Wonderland distortion!
    hueStart: 16,
    hueEnd: -28,
    satStart: 0.74,
    satEnd: 0.94,
    contrastStart: 1.16,
    contrastEnd: 1.24,
    brightStart: 0.8,
    brightEnd: 0.74,
    sepiaStart: 0.06,
    sepiaEnd: 0.04,
    blurMin: 1.05,
    blurMax: 2.5,
    ghostStrength: 0.26,
    flickerStrength: 0.055,
    vignetteDepth: 0.93,
    tintRgb: [10, 22, 32, 0.34],
    mistRgb: [132, 166, 174],
    mistOpacity: 0.125,
    sporeRgb: [182, 232, 224],
    sporeDensity: 1.1,
  },
  {
    id: 'transformationPortrait',
    src: '/src/assets/images/wonderland_transformation_portrait_1796213533322.jpg',
    alt: 'דיוקן טרנספורמציה חלומי של אליס בחשיפה כפולה עם הארנב והשעון בין עלי האבוקדו',
    durationMs: 10500,
    scaleStart: 1.05,
    scaleEnd: 1.18,
    originX: 52,
    originY: 42,
    panXStart: -6,
    panXEnd: 8,
    panYStart: 4,
    panYEnd: -6,
    rotateStartDeg: 0.6,
    rotateEndDeg: -0.8,
    anamorphicAmp: 0.032,
    hueStart: -22,
    hueEnd: 12,
    satStart: 0.88,
    satEnd: 0.68,
    contrastStart: 1.18,
    contrastEnd: 1.25,
    brightStart: 0.82,
    brightEnd: 0.72,
    sepiaStart: 0.14,
    sepiaEnd: 0.3,
    blurMin: 1.1,
    blurMax: 2.7,
    ghostStrength: 0.32,
    flickerStrength: 0.06,
    vignetteDepth: 0.94,
    tintRgb: [28, 16, 32, 0.32],
    mistRgb: [164, 146, 174],
    mistOpacity: 0.11,
    sporeRgb: [236, 198, 164],
    sporeDensity: 1.05,
  },
];

interface SporeMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  phase: number;
  speed: number;
}

interface MistPuff {
  x: number;
  y: number;
  rx: number;
  ry: number;
  vx: number;
  alpha: number;
  phase: number;
}

interface FallingLeaf {
  x: number;
  y: number;
  vy: number;
  vx: number;
  size: number;
  rot: number;
  vRot: number;
  phase: number;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
}

/**
 * Draws an atmospheric, painterly, soft-focused small White Rabbit on the 2D
 * canvas that scurries in organic parabolic hops across the orchard floor and
 * dives headfirst into the shadowed burrow. Rendered with layered translucent
 * fur highlights, soft motion blur trails, and a tiny tarnished brass watch glint
 * so it merges organically into the analog cinema footage.
 */
function drawPainterlyScurryingRabbit(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  dir: number, // 1 = moving right, -1 = moving left
  hopPhase: number, // 0..1 within a single hop
  diveAngle: number,
  alpha: number,
  warmLight: boolean,
) {
  if (alpha <= 0.01) return;

  const stretch = 1 + Math.sin(hopPhase * Math.PI) * 0.24;
  const squash = 1 / Math.sqrt(stretch);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(dir * scale, scale);
  ctx.rotate(diveAngle);

  // Soft misty motion-blur ghost trail behind the scurrying rabbit
  ctx.globalAlpha = alpha * 0.26;
  ctx.fillStyle = warmLight ? 'rgba(242, 236, 224, 0.8)' : 'rgba(210, 220, 226, 0.8)';
  ctx.beginPath();
  ctx.ellipse(-18, 2, 20, 10, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Soft shadow directly below paws when close to ground
  const groundDist = Math.sin(hopPhase * Math.PI) * 24;
  ctx.globalAlpha = alpha * Math.max(0.08, 0.42 - groundDist * 0.014);
  ctx.fillStyle = 'rgba(6, 9, 8, 0.85)';
  ctx.beginPath();
  ctx.ellipse(0, 16 + groundDist * 0.65, 18, 5, 0, 0, Math.PI * 2);
  ctx.fill();

  // Main rabbit body (soft dreamy fur glow)
  ctx.globalAlpha = alpha;
  ctx.scale(stretch, squash);

  const furColor = warmLight ? 'rgba(244, 240, 230, 0.92)' : 'rgba(218, 224, 228, 0.88)';
  const shadowFur = warmLight ? 'rgba(176, 168, 152, 0.72)' : 'rgba(128, 140, 146, 0.72)';

  // Outer dreamy halation
  const glow = ctx.createRadialGradient(2, -2, 4, 2, -2, 34);
  glow.addColorStop(0, warmLight ? 'rgba(255, 248, 230, 0.28)' : 'rgba(208, 226, 236, 0.22)');
  glow.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(2, -2, 34, 0, Math.PI * 2);
  ctx.fill();

  // Hind leg kicking back mid-hop
  const kick = Math.sin(hopPhase * Math.PI);
  ctx.fillStyle = shadowFur;
  ctx.beginPath();
  ctx.ellipse(-13 - kick * 7, 6 + kick * 3, 10, 5, 0.45 - kick * 0.6, 0, Math.PI * 2);
  ctx.fill();

  // Fluffy cotton tail
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.arc(-19, -1, 5.5, 0, Math.PI * 2);
  ctx.fill();

  // Torso
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(-2, 1, 16, 10.5, -0.14, 0, Math.PI * 2);
  ctx.fill();

  // Tiny dark Victorian waistcoat silhouette across torso
  ctx.fillStyle = 'rgba(42, 34, 28, 0.72)';
  ctx.beginPath();
  ctx.ellipse(2, 1.5, 9, 8.2, -0.1, 0, Math.PI * 2);
  ctx.fill();

  // Front paws reaching forward
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(13 + kick * 4, 6 - kick * 3, 7.5, 3.6, -0.35 + kick * 0.45, 0, Math.PI * 2);
  ctx.fill();

  // Head
  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(14, -7, 8.8, 7.2, 0.12, 0, Math.PI * 2);
  ctx.fill();

  // Long expressive twin rabbit ears sweeping back with speed
  const earSweep = -0.38 - kick * 0.28;
  ctx.fillStyle = shadowFur;
  ctx.beginPath();
  ctx.ellipse(8, -19, 3.2, 10.5, earSweep - 0.16, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = furColor;
  ctx.beginPath();
  ctx.ellipse(11, -20, 3.4, 11.2, earSweep, 0, Math.PI * 2);
  ctx.fill();

  // Tiny dark eye
  ctx.fillStyle = 'rgba(20, 14, 14, 0.85)';
  ctx.beginPath();
  ctx.arc(18, -8.2, 1.35, 0, Math.PI * 2);
  ctx.fill();

  // Faint glint of the antique brass pocket watch swinging beneath its paw
  const watchSwing = Math.sin(hopPhase * Math.PI * 2) * 3;
  const watchGrad = ctx.createRadialGradient(
    11 + watchSwing,
    10,
    0.5,
    11 + watchSwing,
    10,
    7.5,
  );
  watchGrad.addColorStop(0, 'rgba(246, 208, 122, 0.92)');
  watchGrad.addColorStop(0.45, 'rgba(206, 152, 62, 0.45)');
  watchGrad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = watchGrad;
  ctx.beginPath();
  ctx.arc(11 + watchSwing, 10, 7.5, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

export const WonderlandCanvas: React.FC = () => {
  const [activeAct, setActiveAct] = useState(0);
  const [prevAct, setPrevAct] = useState(VIDEO_ART_ACTS.length - 1);
  const [loadedMap, setLoadedMap] = useState<Record<number, boolean>>({});
  const [failedMap, setFailedMap] = useState<Record<number, boolean>>({});

  const stageRef = useRef<HTMLDivElement | null>(null);
  const plateRefs = useRef<Array<HTMLDivElement | null>>([]);
  const ghostARef = useRef<HTMLDivElement | null>(null);
  const ghostBRef = useRef<HTMLDivElement | null>(null);
  const echoRef = useRef<HTMLDivElement | null>(null);
  const tintRef = useRef<HTMLDivElement | null>(null);
  const lightLeakRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const soundRef = useRef<WonderlandSoundscape | null>(null);

  const animRef = useRef({
    actIdx: 0,
    prevIdx: VIDEO_ART_ACTS.length - 1,
    actElapsed: 0,
    totalTime: 0,
    pointerX: 0,
    pointerY: 0,
    smoothPointerX: 0,
    smoothPointerY: 0,
    pointerScreenX: 0.5,
    pointerScreenY: 0.5,
    dreamPulse: 0,
    scaleBias: 0,
    ripples: [] as RippleRing[],
  });

  // Preload all 7 fine-art video-art plates seamlessly
  useEffect(() => {
    VIDEO_ART_ACTS.forEach((act, idx) => {
      const img = new Image();
      img.referrerPolicy = 'no-referrer';
      img.onload = () => setLoadedMap((prev) => ({ ...prev, [idx]: true }));
      img.onerror = () => setFailedMap((prev) => ({ ...prev, [idx]: true }));
      img.src = act.src;
    });
  }, []);

  // Main continuous 7-Act Video Art Engine
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const soundscape = new WonderlandSoundscape();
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

    // Seed atmospheric spores, creeping mist & drifting tunnel leaves
    const spores: SporeMote[] = Array.from({ length: 96 }, (_, i) => ({
      x: ((i * 137.5) % 100) / 100,
      y: ((i * 73.1) % 100) / 100,
      vx: Math.sin(i * 3.7) * 0.008 + 0.002,
      vy: -(0.006 + (i % 7) * 0.0025),
      radius: 0.85 + (i % 5) * 0.72,
      alpha: 0.14 + (i % 6) * 0.075,
      phase: i * 1.13,
      speed: 0.45 + (i % 5) * 0.22,
    }));

    const mists: MistPuff[] = Array.from({ length: 14 }, (_, i) => ({
      x: (i / 14) * 1.4 - 0.2,
      y: 0.54 + (i % 5) * 0.11,
      rx: 0.24 + (i % 4) * 0.085,
      ry: 0.11 + (i % 3) * 0.04,
      vx: (i % 2 === 0 ? 1 : -1) * (0.007 + (i % 4) * 0.003),
      alpha: 0.06 + (i % 4) * 0.024,
      phase: i * 1.83,
    }));

    const fallingLeaves: FallingLeaf[] = Array.from({ length: 18 }, (_, i) => ({
      x: ((i * 53.7) % 100) / 100,
      y: ((i * 89.3) % 100) / 100,
      vy: -(0.055 + (i % 5) * 0.022), // Drifting upward past camera during the rabbit-hole fall!
      vx: (Math.sin(i * 2.1) * 0.018),
      size: 7 + (i % 5) * 4.5,
      rot: i * 0.9,
      vRot: (i % 2 === 0 ? 1 : -1) * (0.45 + (i % 4) * 0.22),
      phase: i * 1.4,
    }));

    // Offscreen analog 16mm/35mm film grain tile
    const grainSize = 144;
    const grainCanvas = document.createElement('canvas');
    grainCanvas.width = grainSize;
    grainCanvas.height = grainSize;
    const gCtx = grainCanvas.getContext('2d')!;
    const gImg = gCtx.createImageData(grainSize, grainSize);
    for (let i = 0; i < gImg.data.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      gImg.data[i] = v;
      gImg.data[i + 1] = v;
      gImg.data[i + 2] = v;
      gImg.data[i + 3] = 17;
    }
    gCtx.putImageData(gImg, 0, 0);
    const grainPattern = ctx.createPattern(grainCanvas, 'repeat');

    const advanceAct = (byUserClick = false) => {
      const st = animRef.current;
      st.prevIdx = st.actIdx;
      st.actIdx = (st.actIdx + 1) % VIDEO_ART_ACTS.length;
      st.actElapsed = 0;
      st.dreamPulse = byUserClick ? 1.0 : 0.62;
      setPrevAct(st.prevIdx);
      setActiveAct(st.actIdx);
    };

    const onPointerMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, width)) * 2 - 1;
      const ny = (e.clientY / Math.max(1, height)) * 2 - 1;
      animRef.current.pointerX = nx;
      animRef.current.pointerY = ny;
      animRef.current.pointerScreenX = e.clientX / Math.max(1, width);
      animRef.current.pointerScreenY = e.clientY / Math.max(1, height);
    };

    const onClick = (e: MouseEvent) => {
      // Silently unlock subtle video-art ambient soundscape on first interaction
      soundscape.unlock();

      const st = animRef.current;
      st.ripples.push({
        x: e.clientX,
        y: e.clientY,
        radius: 10,
        maxRadius: Math.max(width, height) * 0.65,
        alpha: 0.32,
      });

      // Gently propel the dream into the next experience
      advanceAct(true);
    };

    const onWheel = (e: WheelEvent) => {
      const st = animRef.current;
      st.scaleBias = Math.max(
        -0.08,
        Math.min(0.18, st.scaleBias + e.deltaY * -0.00025),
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
      const motion = reducedMotion ? 0.15 : 1.0;
      st.totalTime += dt * motion;
      st.actElapsed += dt * 1000 * motion;

      const act = VIDEO_ART_ACTS[st.actIdx];
      if (!reducedMotion && st.actElapsed >= act.durationMs) {
        advanceAct(false);
      }

      const curAct = VIDEO_ART_ACTS[st.actIdx];
      const p = Math.min(1, st.actElapsed / curAct.durationMs);
      const easeP = p * p * (3 - 2 * p);

      const damp = 1 - Math.exp(-2.6 * dt);
      st.smoothPointerX = lerp(st.smoothPointerX, st.pointerX, damp);
      st.smoothPointerY = lerp(st.smoothPointerY, st.pointerY, damp);
      st.dreamPulse *= Math.exp(-0.92 * dt);
      st.scaleBias *= Math.exp(-0.35 * dt);

      // Update ambient soundscape smoothly with active act
      soundscape.update(st.actIdx, dt, st.dreamPulse + curAct.ghostStrength);

      // Subtle 16mm projector gate-weave & poetic shutter-breath flicker
      const gateWeaveX =
        Math.sin(st.totalTime * 7.3) * 0.65 * curAct.flickerStrength * 12;
      const gateWeaveY =
        Math.cos(st.totalTime * 9.1) * 0.85 * curAct.flickerStrength * 12;
      const shutterFlicker =
        1 -
        (Math.sin(st.totalTime * 19.0) * 0.5 + 0.5) *
          curAct.flickerStrength *
          (1 + st.dreamPulse * 1.4);

      // Color grading progression within the act (fresh -> darkening -> hypnotic chromatic)
      const hue =
        lerp(curAct.hueStart, curAct.hueEnd, easeP) +
        Math.sin(st.totalTime * 0.34) * (st.actIdx === 0 ? 2 : 9) +
        st.dreamPulse * -16;
      const sat =
        lerp(curAct.satStart, curAct.satEnd, easeP) + st.dreamPulse * 0.2;
      const con = lerp(curAct.contrastStart, curAct.contrastEnd, easeP);
      const bri =
        lerp(curAct.brightStart, curAct.brightEnd, easeP) * shutterFlicker;
      const sep = lerp(curAct.sepiaStart, curAct.sepiaEnd, easeP);

      // Breathing indistinctness (clearer in Fresh Morning Act 0, hazy/dreamy after transformation)
      const blur =
        lerp(
          curAct.blurMin,
          curAct.blurMax,
          Math.sin(st.totalTime * 0.45 + easeP * Math.PI) * 0.5 + 0.5,
        ) +
        st.dreamPulse * 2.4;

      // Apply living cinema camera motion & Wonderland anamorphic scale distortion
      const anamorphic =
        Math.sin(st.totalTime * 0.42 + st.actIdx) * curAct.anamorphicAmp +
        st.dreamPulse * 0.03;

      for (let i = 0; i < VIDEO_ART_ACTS.length; i++) {
        const el = plateRefs.current[i];
        if (!el) continue;
        const a = VIDEO_ART_ACTS[i];
        const isCurrent = i === st.actIdx;
        const prog = isCurrent ? easeP : 0.5;

        const baseScale =
          lerp(a.scaleStart, a.scaleEnd, prog) +
          st.scaleBias +
          (isCurrent ? st.dreamPulse * 0.065 : 0);
        const sx = baseScale * (1 - anamorphic * 0.65);
        const sy = baseScale * (1 + anamorphic);

        const tx =
          lerp(a.panXStart, a.panXEnd, prog) -
          st.smoothPointerX * 16 +
          gateWeaveX;
        const ty =
          lerp(a.panYStart, a.panYEnd, prog) -
          st.smoothPointerY * 11 +
          gateWeaveY;
        const rot = lerp(a.rotateStartDeg, a.rotateEndDeg, prog);

        el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${sx.toFixed(4)}, ${sy.toFixed(4)})`;
      }

      if (stageRef.current) {
        stageRef.current.style.filter = `hue-rotate(${hue.toFixed(1)}deg) saturate(${sat.toFixed(3)}) contrast(${con.toFixed(3)}) brightness(${bri.toFixed(3)}) sepia(${sep.toFixed(3)}) blur(${blur.toFixed(2)}px)`;
      }

      // Chromatic double-exposure ghosts & temporal memory echo (Bill Viola style)
      const gShift =
        2 +
        curAct.ghostStrength * 22 +
        Math.sin(st.totalTime * 0.62) * 3.5 +
        st.dreamPulse * 12;
      const gScale = 1.08 + curAct.anamorphicAmp * 1.4 + st.dreamPulse * 0.07;

      if (ghostARef.current) {
        ghostARef.current.style.transform = `translate3d(${(-gShift - st.smoothPointerX * 24).toFixed(1)}px, ${(gShift * 0.32 - st.smoothPointerY * 14).toFixed(1)}px, 0) scale(${gScale.toFixed(4)})`;
        ghostARef.current.style.opacity = (
          curAct.ghostStrength * 0.68 +
          st.dreamPulse * 0.16
        ).toFixed(3);
      }
      if (ghostBRef.current) {
        ghostBRef.current.style.transform = `translate3d(${(gShift - st.smoothPointerX * 12).toFixed(1)}px, ${(-gShift * 0.36 - st.smoothPointerY * 10).toFixed(1)}px, 0) scale(${(gScale + 0.03).toFixed(4)})`;
        ghostBRef.current.style.opacity = (
          curAct.ghostStrength * 0.52 +
          st.dreamPulse * 0.14
        ).toFixed(3);
      }

      // Lingering ghostly double-exposure echo of the previous act melting across the new one
      if (echoRef.current) {
        const echoFade = Math.max(0, 1 - p * 1.65) * (st.actIdx >= 3 ? 0.32 : 0.16);
        echoRef.current.style.opacity = echoFade.toFixed(3);
        echoRef.current.style.transform = `scale(${(1.12 + p * 0.14).toFixed(4)})`;
      }

      if (tintRef.current) {
        const [tr, tg, tb, ta] = curAct.tintRgb;
        tintRef.current.style.background = `rgba(${tr}, ${tg}, ${tb}, ${ta})`;
      }

      // Warm amber / bruised violet analog film edge light-leak during Transformation & Bite
      if (lightLeakRef.current) {
        const leakVisible =
          st.actIdx >= 3
            ? (0.14 + Math.sin(st.totalTime * 0.55) * 0.09 + st.dreamPulse * 0.22)
            : 0.03;
        lightLeakRef.current.style.opacity = Math.max(0, leakVisible).toFixed(3);
      }

      // =====================================================================
      // 2D VIDEO-ART CANVAS: LIVE SCURRYING WHITE RABBIT, MIST, FALLING LEAVES,
      // BIOLUMINESCENT SPORES, TIME RINGS, FILM GRAIN & CHIAROSCURO VIGNETTE
      // =====================================================================
      ctx.clearRect(0, 0, width, height);

      const [mR, mG, mB] = curAct.mistRgb;
      const [sR, sG, sB] = curAct.sporeRgb;

      // 1. LIVE ANIMATED SMALL WHITE RABBIT SCURRYING & LEAPING INTO BURROW!
      //    - In Act 0 (Fresh Morning, p = 0.42..0.94): A small curious White Rabbit
      //      hops briskly across the lower sunlit orchard grass from right to left,
      //      pausing briefly to glance at its brass watch, beckoning Alice to follow!
      if (st.actIdx === 0 && p > 0.36 && p < 0.96) {
        const rp = (p - 0.36) / 0.6; // 0..1 across Act 0's second half
        // Brief pause around rp = 0.45..0.56 as if checking its pocket watch
        let travel: number;
        let hopping = true;
        if (rp < 0.44) {
          travel = (rp / 0.44) * 0.46;
        } else if (rp < 0.56) {
          travel = 0.46;
          hopping = false;
        } else {
          travel = 0.46 + ((rp - 0.56) / 0.44) * 0.58;
        }

        const hopFreq = 7.5;
        const hopPhase = hopping ? (travel * hopFreq) % 1 : 0;
        const hopHeight = hopping ? Math.sin(hopPhase * Math.PI) * 26 : 0;

        const rx = width * (0.94 - travel * 0.84) - st.smoothPointerX * 14;
        const ry = height * (0.84 + Math.sin(travel * 4) * 0.015) - hopHeight;
        const fade =
          smoothstep(0.0, 0.1, rp) * (1 - smoothstep(0.84, 1.0, rp));
        const rScale = Math.max(0.58, Math.min(0.95, width / 1550)) * 0.78;

        drawPainterlyScurryingRabbit(
          ctx,
          rx,
          ry,
          rScale,
          -1, // Hopping toward left undergrowth
          hopPhase,
          hopping ? (hopPhase - 0.5) * 0.25 : -0.05,
          fade * 0.86,
          true,
        );
      }

      //    - In Act 2 (Burrow Chase, p = 0.04..0.78): The small White Rabbit scurries
      //      rapidly from the mossy right roots straight into the dark burrow mouth
      //      around (40%, 73%) and LEAPS headfirst into the shadowy hole, kicking up a
      //      swirl of silver mist!
      if (st.actIdx === 2 && p > 0.03 && p < 0.82) {
        const bp = (p - 0.03) / 0.75; // 0..1
        const leapPhase = smoothstep(0.68, 1.0, bp); // Final dive into the dark burrow!
        const hopFreq = 6.2;
        const hopPhase = bp < 0.68 ? (bp * hopFreq) % 1 : leapPhase;

        const hopArc =
          bp < 0.68
            ? Math.sin(hopPhase * Math.PI) * 24
            : Math.sin(leapPhase * Math.PI) * 34;

        // Path from right foreground mossy leaves (76%, 80%) directly into burrow cavity (38%, 70%)
        const rx =
          width * lerp(0.78, 0.37, Math.pow(bp, 0.92)) - st.smoothPointerX * 16;
        const ry =
          height * lerp(0.82, 0.69, bp) - hopArc + leapPhase * height * 0.035;

        // Shrink slightly & dissolve smoothly into the black burrow interior at leap end
        const baseRScale = Math.max(0.55, Math.min(0.92, width / 1550)) * 0.76;
        const diveScale = baseRScale * lerp(1.0, 0.42, leapPhase);
        const fade =
          smoothstep(0.0, 0.08, bp) * (1 - smoothstep(0.76, 0.99, bp));
        const diveAngle =
          bp < 0.68 ? (hopPhase - 0.5) * 0.22 : -0.15 + leapPhase * 0.78;

        drawPainterlyScurryingRabbit(
          ctx,
          rx,
          ry,
          diveScale,
          -1,
          hopPhase,
          diveAngle,
          fade * 0.92,
          false,
        );

        // Swirling burst of burrow mist right as the rabbit dives in!
        if (leapPhase > 0.2) {
          const bx = width * 0.37 - st.smoothPointerX * 14;
          const by = height * 0.69;
          const puffR = 30 + leapPhase * 95;
          const puffA = Math.sin(leapPhase * Math.PI) * 0.24;
          const pGrad = ctx.createRadialGradient(bx, by, 4, bx, by, puffR);
          pGrad.addColorStop(0, `rgba(${mR}, ${mG}, ${mB}, ${puffA.toFixed(3)})`);
          pGrad.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = pGrad;
          ctx.beginPath();
          ctx.arc(bx, by, puffR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // 2. ACT 3 (THE RABBIT-HOLE FALL): Floating dark avocado leaves & ghostly time rings
      if (st.actIdx === 3) {
        ctx.save();
        // Faint rotating antique clock-dial ghost rings drifting through the fall
        ctx.globalCompositeOperation = 'screen';
        for (let r = 0; r < 2; r++) {
          const ringR =
            Math.min(width, height) * (0.22 + r * 0.14 + Math.sin(st.totalTime * 0.7 + r) * 0.03);
          ctx.save();
          ctx.translate(
            width * 0.5 - st.smoothPointerX * 18,
            height * 0.52 - st.smoothPointerY * 14,
          );
          ctx.rotate(st.totalTime * (r === 0 ? 0.18 : -0.12));
          ctx.strokeStyle = `rgba(${sR}, ${sG}, ${sB}, ${(0.075 * Math.sin(p * Math.PI)).toFixed(3)})`;
          ctx.lineWidth = 1.2;
          ctx.setLineDash([4, 14]);
          ctx.beginPath();
          ctx.arc(0, 0, ringR, 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }
        ctx.restore();

        // Dark silhouetted avocado leaves floating slowly upward past the descending viewer
        ctx.save();
        for (let i = 0; i < fallingLeaves.length; i++) {
          const lf = fallingLeaves[i];
          lf.y += lf.vy * dt * motion;
          lf.x += (lf.vx + Math.sin(st.totalTime * 1.1 + lf.phase) * 0.015) * dt * motion;
          lf.rot += lf.vRot * dt * motion;
          if (lf.y < -0.08) {
            lf.y = 1.08;
            lf.x = Math.random();
          }

          ctx.save();
          ctx.translate(lf.x * width, lf.y * height);
          ctx.rotate(lf.rot);
          ctx.fillStyle = 'rgba(10, 14, 12, 0.52)';
          ctx.beginPath();
          ctx.ellipse(0, 0, lf.size * 1.4, lf.size * 0.55, 0, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }
        ctx.restore();
      }

      // 3. Creeping layered low-lying orchard mist
      for (let i = 0; i < mists.length; i++) {
        const m = mists[i];
        m.x += m.vx * dt * motion;
        if (m.x > 1.38) m.x = -0.38;
        if (m.x < -0.38) m.x = 1.38;

        const cx = m.x * width - st.smoothPointerX * (18 + (i % 3) * 9);
        const cy =
          (m.y + Math.sin(st.totalTime * 0.28 + m.phase) * 0.025) * height -
          st.smoothPointerY * 9;
        const radX = m.rx * width;
        const radY = m.ry * height;

        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, radY / Math.max(1, radX));
        const fogGrad = ctx.createRadialGradient(0, 0, radX * 0.06, 0, 0, radX);
        const a =
          curAct.mistOpacity *
          (0.65 + (m.alpha * 4)) *
          (0.76 + Math.sin(st.totalTime * 0.36 + m.phase) * 0.24);
        fogGrad.addColorStop(0, `rgba(${mR}, ${mG}, ${mB}, ${a.toFixed(4)})`);
        fogGrad.addColorStop(
          0.55,
          `rgba(${mR}, ${mG}, ${mB}, ${(a * 0.32).toFixed(4)})`,
        );
        fogGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = fogGrad;
        ctx.beginPath();
        ctx.arc(0, 0, radX, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 4. Concentric Mushroom-Bite / Dream Ripples (auto-triggered on Act 4 bite + clicks)
      if (st.actIdx === 4 && Math.abs(p - 0.38) < dt / (curAct.durationMs / 1000)) {
        st.ripples.push({
          x: width * 0.42,
          y: height * 0.44,
          radius: 14,
          maxRadius: Math.max(width, height) * 0.58,
          alpha: 0.28,
        });
      }

      for (let i = st.ripples.length - 1; i >= 0; i--) {
        const rp = st.ripples[i];
        rp.radius += dt * 310;
        rp.alpha *= Math.exp(-1.65 * dt);
        if (rp.alpha < 0.008 || rp.radius > rp.maxRadius) {
          st.ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.globalCompositeOperation = 'screen';
        const rGrad = ctx.createRadialGradient(
          rp.x,
          rp.y,
          Math.max(1, rp.radius - 46),
          rp.x,
          rp.y,
          rp.radius + 16,
        );
        rGrad.addColorStop(0, 'rgba(0,0,0,0)');
        rGrad.addColorStop(
          0.65,
          `rgba(${sR}, ${sG}, ${sB}, ${(rp.alpha * 0.52).toFixed(4)})`,
        );
        rGrad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rGrad;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius + 16, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // 5. Drifting pollen (Act 0) -> Bioluminescent Wonderland spores (Acts 1–6)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const activeSpores = Math.floor(spores.length * Math.min(1, curAct.sporeDensity));
      for (let i = 0; i < activeSpores; i++) {
        const sp = spores[i];
        sp.x +=
          (sp.vx + Math.sin(st.totalTime * sp.speed + sp.phase) * 0.006) *
          dt *
          motion;
        sp.y += sp.vy * dt * motion;

        if (sp.y < -0.04) {
          sp.y = 1.04;
          sp.x = Math.random();
        }
        if (sp.x < -0.04) sp.x = 1.04;
        if (sp.x > 1.04) sp.x = -0.04;

        const px = sp.x * width - st.smoothPointerX * (14 + sp.radius * 7);
        const py = sp.y * height - st.smoothPointerY * (10 + sp.radius * 5);

        const distCursor = Math.hypot(
          sp.x - st.pointerScreenX,
          sp.y - st.pointerScreenY,
        );
        const cursorGlow = Math.max(0, 1 - distCursor * 3.2) * 0.3;
        const twinkle =
          0.52 + Math.sin(st.totalTime * sp.speed * 2.2 + sp.phase) * 0.48;
        const finalA = Math.min(
          0.84,
          sp.alpha * twinkle + cursorGlow + st.dreamPulse * 0.16,
        );
        const r = sp.radius * (1.55 + st.dreamPulse * 0.85);

        const g = ctx.createRadialGradient(px, py, 0, px, py, r * 3.5);
        g.addColorStop(0, `rgba(${sR}, ${sG}, ${sB}, ${finalA.toFixed(3)})`);
        g.addColorStop(
          0.45,
          `rgba(${sR}, ${sG}, ${sB}, ${(finalA * 0.34).toFixed(3)})`,
        );
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(px, py, r * 3.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // 6. Velvety chiaroscuro vignette (lighter in Fresh Morning Act 0, deeply shadowy afterward)
      const vigX = width * (0.5 + st.smoothPointerX * 0.035);
      const vigY = height * (0.48 + st.smoothPointerY * 0.035);
      const maxDim = Math.max(width, height);
      const vDepth = curAct.vignetteDepth;
      const vig = ctx.createRadialGradient(
        vigX,
        vigY,
        maxDim * (st.actIdx === 0 ? 0.24 : 0.15),
        vigX,
        vigY,
        maxDim * 0.72,
      );
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(0.58, `rgba(5, 7, 9, ${(vDepth * 0.3).toFixed(3)})`);
      vig.addColorStop(0.84, `rgba(4, 6, 8, ${(vDepth * 0.76).toFixed(3)})`);
      vig.addColorStop(1, `rgba(3, 4, 6, ${vDepth.toFixed(3)})`);
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, width, height);

      // 7. Subtle moving analog film grain
      if (grainPattern && !reducedMotion) {
        ctx.save();
        ctx.globalAlpha = st.actIdx === 0 ? 0.32 : 0.56;
        const gx = (Math.random() * grainSize) | 0;
        const gy = (Math.random() * grainSize) | 0;
        ctx.translate(-gx, -gy);
        ctx.fillStyle = grainPattern;
        ctx.fillRect(gx, gy, width + grainSize, height + grainSize);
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
  const currentAct = VIDEO_ART_ACTS[activeAct];
  const previousAct = VIDEO_ART_ACTS[prevAct];

  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-[#050708] cursor-default select-none"
      aria-label="יצירת וידאו ארט אפלולית בהשראת אליסה בארץ הפלאות במטע אבוקדו"
    >
      {/* Nocturnal fallback gradient while frames decode */}
      {!anyLoaded && (
        <div
          className="absolute inset-0"
          style={{
            background:
              'radial-gradient(circle at 48% 50%, rgba(34, 46, 40, 0.55) 0%, rgba(12, 16, 20, 0.92) 55%, #050708 100%)',
          }}
        />
      )}

      {/* Primary Multi-Act Video Art Optical Stage */}
      <div
        ref={stageRef}
        className="absolute inset-0 h-full w-full will-change-[filter]"
      >
        {VIDEO_ART_ACTS.map((act, idx) => {
          const isCurrent = idx === activeAct;
          const isLoaded = Boolean(loadedMap[idx]);
          const isFailed = Boolean(failedMap[idx]);

          return (
            <div
              key={act.id}
              ref={(el) => {
                plateRefs.current[idx] = el;
              }}
              className="absolute inset-[-7%] h-[114%] w-[114%] will-change-transform transition-opacity duration-[2800ms] ease-in-out"
              style={{
                opacity: isCurrent && isLoaded ? 1 : 0,
                transformOrigin: `${act.originX}% ${act.originY}%`,
              }}
            >
              {!isFailed ? (
                <img
                  src={act.src}
                  alt={act.alt}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div
                  className="h-full w-full"
                  style={{
                    background:
                      'radial-gradient(circle at 48% 48%, #1e2a29 0%, #0d1216 55%, #050708 100%)',
                  }}
                />
              )}
            </div>
          );
        })}

        {/* Lingering Ghost Double-Exposure Memory of Previous Act */}
        {!failedMap[prevAct] && loadedMap[prevAct] && (
          <div
            ref={echoRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-[-7%] h-[114%] w-[114%] mix-blend-screen will-change-transform"
            style={{ filter: 'blur(6px) saturate(0.75)', opacity: 0 }}
          >
            <img
              src={previousAct.src}
              alt=""
              referrerPolicy="no-referrer"
              draggable={false}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        {/* Optical Chromatic-Aberration & Dream Double-Exposure Ghost Layers */}
        {!failedMap[activeAct] && loadedMap[activeAct] && (
          <>
            <div
              ref={ghostARef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-7%] h-[114%] w-[114%] mix-blend-screen will-change-transform"
              style={{
                filter: 'blur(7px) hue-rotate(-38deg) saturate(1.4)',
                opacity: 0.14,
              }}
            >
              <img
                src={currentAct.src}
                alt=""
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>

            <div
              ref={ghostBRef}
              aria-hidden="true"
              className="pointer-events-none absolute inset-[-7%] h-[114%] w-[114%] mix-blend-lighten will-change-transform"
              style={{
                filter: 'blur(11px) hue-rotate(36deg) saturate(1.25)',
                opacity: 0.1,
              }}
            >
              <img
                src={currentAct.src}
                alt=""
                referrerPolicy="no-referrer"
                draggable={false}
                className="h-full w-full object-cover"
              />
            </div>
          </>
        )}
      </div>

      {/* Shadowy Atmospheric Color Wash */}
      <div
        ref={tintRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-multiply transition-colors duration-[2600ms]"
        style={{ background: 'rgba(22, 32, 22, 0.08)' }}
      />

      {/* Subtle Analog Film Edge Light-Leak during Transformation Acts */}
      <div
        ref={lightLeakRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 mix-blend-screen transition-opacity duration-[2000ms]"
        style={{
          opacity: 0.03,
          background:
            'radial-gradient(ellipse at 92% 14%, rgba(188, 112, 54, 0.42) 0%, rgba(112, 48, 92, 0.18) 38%, rgba(0, 0, 0, 0) 70%), radial-gradient(ellipse at 8% 88%, rgba(62, 108, 128, 0.34) 0%, rgba(0, 0, 0, 0) 58%)',
        }}
      />

      {/* Live 2D Video Art Canvas: Scurrying Animated Rabbit, Burrow Dive, Falling Leaves, Mist, Spores & Film Grain */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
    </div>
  );
};
