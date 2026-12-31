import * as THREE from 'three';
import './style.css';
import { Celebrator } from './celebrate.js';

// ============================================================
// 1. Dữ liệu hình dạng bảng (tất cả đều đối xứng trái – phải)
// ============================================================
const SHAPES = {
  square: {
    id: 'square',
    label: 'VUÔNG',
    cols: 6,
    rows: 6,
    mask: [
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1],
    ],
  },
  heart: {
    id: 'heart',
    label: 'TRÁI TIM',
    cols: 7,
    rows: 6,
    mask: [
      [0, 1, 1, 0, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 0, 0, 1, 0, 0, 0],
    ],
  },
  circle: {
    id: 'circle',
    label: 'TRÒN',
    cols: 7,
    rows: 7,
    mask: [
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
    ],
  },
  star: {
    id: 'star',
    label: 'NGÔI SAO',
    cols: 7,
    rows: 7,
    mask: [
      [0, 0, 0, 1, 0, 0, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 1, 0, 0],
      [0, 1, 1, 0, 1, 1, 0],
      [1, 0, 0, 0, 0, 0, 1],
    ],
  },
  butterfly: {
    id: 'butterfly',
    label: 'BƯỚM',
    cols: 7,
    rows: 7,
    mask: [
      [1, 1, 0, 0, 0, 1, 1],
      [1, 1, 1, 0, 1, 1, 1],
      [1, 1, 1, 1, 1, 1, 1],
      [0, 1, 1, 1, 1, 1, 0],
      [1, 1, 1, 1, 1, 1, 1],
      [1, 1, 0, 1, 0, 1, 1],
      [0, 1, 0, 1, 0, 1, 0],
    ],
  },
};

// 4 màu mảnh ghép (Trên-Trái: Hồng, Trên-Phải: Xanh dương, Dưới-Trái: Vàng, Dưới-Phải: Xanh lá)
const QUADRANT_COLORS = [
  { name: 'pink', base: 0xffb3cf, rim: 0xff6fa5, frame: 0xff6fa5 },
  { name: 'blue', base: 0xb3dcff, rim: 0x5ab3ff, frame: 0x5ab3ff },
  { name: 'yellow', base: 0xffe89e, rim: 0xffcc42, frame: 0xffcc42 },
  { name: 'green', base: 0xb0f0cf, rim: 0x57d996, frame: 0x57d996 },
];

// 6 màu cầu vồng theo đường chéo cho Mặt A
const RAINBOW_COLORS = [
  { unpopped: 0xff6fa5, popped: 0xc93870 }, // Hồng
  { unpopped: 0xff9b54, popped: 0xcf6321 }, // Cam
  { unpopped: 0xffd54f, popped: 0xc79516 }, // Vàng
  { unpopped: 0x57d996, popped: 0x26995c }, // Xanh lá
  { unpopped: 0x5ab3ff, popped: 0x2574c4 }, // Xanh dương
  { unpopped: 0xa678ff, popped: 0x673db8 }, // Tím
];

// 6 màu kẹo ngọt pastel riêng cho Mặt B (bong bóng lồi ngược từ Mặt A)
const RAINBOW_COLORS_B = [
  { unpopped: 0xff99cc, popped: 0xc4568e }, // Dâu sữa
  { unpopped: 0xffb899, popped: 0xc9734f }, // Đào ngọt
  { unpopped: 0xffe885, popped: 0xc4a73d }, // Bơ kem
  { unpopped: 0x8be8cb, popped: 0x439c81 }, // Bạc hà
  { unpopped: 0x8ad4ff, popped: 0x4288b5 }, // Ngọc trời
  { unpopped: 0xd0a6ff, popped: 0x8659b8 }, // Oải hương
];

const MILESTONE_PRAISES = [
  'Giỏi lắm Mango ơi! Tiếp tục nhé! ✨',
  'Mango bóp giỏi quá trời luôn! 🌟',
  'Tuyệt cú mèo! Cố lên Mango nhé! 💛',
];

const CELL_SIZE = 1.0;
const BASE_HEIGHT = 0.42;
const BUBBLE_RADIUS = 0.38;
const PUZZLE_GAP = 0.62;

// ============================================================
// 2. Âm thanh tổng hợp bằng Web Audio API
// ============================================================
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.speakTimer = null;
    this.voiceBuffers = {};
    this.voicePromises = {};
    this.currentVoiceSource = null;
    this.voiceUrls = {
      assembled: './audio/assembled.mp3',
      side_complete: './audio/side_complete.mp3',
      all_complete: './audio/all_complete.mp3',
    };
  }

  ensureContext() {
    if (!this.enabled) return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    this.preloadVoices();
    return this.ctx;
  }

  preloadVoices() {
    if (!this.ctx) return;
    Object.keys(this.voiceUrls).forEach((key) => {
      if (this.voiceBuffers[key] || this.voicePromises[key]) return;
      this.voicePromises[key] = fetch(this.voiceUrls[key])
        .then((res) => (res.ok ? res.arrayBuffer() : null))
        .then((buf) => (buf && this.ctx ? this.ctx.decodeAudioData(buf) : null))
        .then((decoded) => {
          if (decoded) {
            this.voiceBuffers[key] = decoded;
          }
          return decoded;
        })
        .catch(() => null);
    });
  }

  setEnabled(value) {
    this.enabled = value;
    if (!value) {
      this.stopSpeech();
    }
  }

  stopSpeech() {
    clearTimeout(this.speakTimer);
    if (this.currentVoiceSource) {
      try {
        this.currentVoiceSource.stop();
      } catch {
        // ignore
      }
      this.currentVoiceSource = null;
    }
  }

  playVoiceClip(key, { delayMs = 0 } = {}) {
    if (!this.enabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    clearTimeout(this.speakTimer);
    const start = async () => {
      if (!this.enabled) return;
      try {
        let buffer = this.voiceBuffers[key];
        if (!buffer && this.voicePromises[key]) {
          buffer = await this.voicePromises[key];
        }
        if (!buffer || !this.enabled || !this.ctx) return;

        if (this.currentVoiceSource) {
          try {
            this.currentVoiceSource.stop();
          } catch {
            // ignore
          }
        }

        const source = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        source.buffer = buffer;
        gain.gain.value = 1.05;
        source.connect(gain);
        gain.connect(this.ctx.destination);
        source.onended = () => {
          if (this.currentVoiceSource === source) {
            this.currentVoiceSource = null;
          }
        };
        this.currentVoiceSource = source;
        source.start(0);
      } catch {
        // Bỏ qua nếu không giải mã được MP3
      }
    };

    if (delayMs > 0) {
      this.speakTimer = setTimeout(start, delayMs);
    } else {
      start();
    }
  }

  playPop(pitchOffset = 0) {
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    const startFreq = 480 + pitchOffset * 24 + (Math.random() - 0.5) * 40;
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(140, now + 0.085);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.28, now + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    // Subtle crisp silicone click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(1100, now);
    clickOsc.frequency.exponentialRampToValueAtTime(320, now + 0.025);
    clickGain.gain.setValueAtTime(0.08, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    clickOsc.connect(clickGain);
    clickGain.connect(ctx.destination);
    clickOsc.start(now);
    clickOsc.stop(now + 0.03);
  }

  playSnap() {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.1);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  playNotes(notes, step = 0.11, duration = 0.28) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    notes.forEach((freq, idx) => {
      const t = now + idx * step;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.001, t + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + duration + 0.02);
    });
  }

  playAssembled() {
    // 2 nốt vui vẻ khi ghép xong
    this.playNotes([523.25, 783.99], 0.11, 0.26);
    this.playVoiceClip('assembled', { delayMs: 220 });
  }

  playSideComplete() {
    // 4 nốt khi xong một mặt
    this.playNotes([523.25, 659.25, 783.99, 1046.5], 0.11, 0.34);
    this.playVoiceClip('side_complete', { delayMs: 360 });
  }

  playAllComplete() {
    // 7 nốt khi xong cả hai mặt
    this.playNotes([523.25, 659.25, 783.99, 1046.5, 987.77, 1046.5, 1318.5], 0.1, 0.36);
    this.playVoiceClip('all_complete', { delayMs: 620 });
  }
}

// ============================================================
// 3. Tiện ích tạo hoán vị đảo (không mảnh nào ở đúng ô)
// ============================================================
function createDerangement() {
  const arr = [0, 1, 2, 3];
  let valid = false;
  while (!valid) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    valid = arr.every((slot, idx) => slot !== idx);
  }
  return arr;
}

function createRoundedRectShape(w, h, r) {
  const shape = new THREE.Shape();
  const hw = w / 2;
  const hh = h / 2;
  const rr = Math.min(r, hw, hh);
  shape.moveTo(-hw + rr, -hh);
  shape.lineTo(hw - rr, -hh);
  shape.quadraticCurveTo(hw, -hh, hw, -hh + rr);
  shape.lineTo(hw, hh - rr);
  shape.quadraticCurveTo(hw, hh, hw - rr, hh);
  shape.lineTo(-hw + rr, hh);
  shape.quadraticCurveTo(-hw, hh, -hw, hh - rr);
  shape.lineTo(-hw, -hh + rr);
  shape.quadraticCurveTo(-hw, -hh, -hw + rr, -hh);
  return shape;
}

// ============================================================
// 4. Tham chiếu DOM
// ============================================================
const dom = {
  stageContainer: document.getElementById('stage-container'),
  canvas: document.getElementById('game-canvas'),
  confettiCanvas: document.getElementById('confetti-canvas'),
  banner: document.getElementById('celebrate-banner'),
  bannerEmoji: document.getElementById('celebrate-emoji'),
  bannerTitle: document.getElementById('celebrate-title'),
  bannerSubtitle: document.getElementById('celebrate-subtitle'),
  soundToggle: document.getElementById('sound-toggle'),
  soundIcon: document.getElementById('sound-icon'),
  popCount: document.getElementById('pop-count'),
  progressFill: document.getElementById('progress-fill'),
  progressPercent: document.getElementById('progress-percent'),
  timerValue: document.getElementById('timer-value'),
  sideBadge: document.getElementById('side-badge'),
  stageHint: document.getElementById('stage-hint'),
  remainingBadge: document.getElementById('remaining-badge'),
  flipBtn: document.getElementById('flip-btn'),
  resetBtn: document.getElementById('reset-btn'),
  messageBox: document.getElementById('message-box'),
  shapeBtns: Array.from(document.querySelectorAll('.shape-btn')),
};

const sound = new SoundEngine();
const celebrator = new Celebrator(
  dom.confettiCanvas,
  dom.banner,
  dom.bannerEmoji,
  dom.bannerTitle,
  dom.bannerSubtitle,
);

// ============================================================
// 5. Khởi tạo Three.js
// ============================================================
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(36, 1.5, 0.1, 100);
camera.position.set(0, 12.2, 4.4);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({
  canvas: dom.canvas,
  antialias: true,
  alpha: true,
  powerPreference: 'high-performance',
});
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.06;

// Ánh sáng mềm, ấm áp cho đồ chơi pastel
const hemiLight = new THREE.HemisphereLight(0xffffff, 0xe8d5ff, 1.15);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight(0xfffaf2, 1.25);
dirLight.position.set(5, 14, 7);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
dirLight.shadow.camera.near = 2;
dirLight.shadow.camera.far = 30;
dirLight.shadow.camera.left = -8;
dirLight.shadow.camera.right = 8;
dirLight.shadow.camera.top = 8;
dirLight.shadow.camera.bottom = -8;
dirLight.shadow.bias = -0.0008;
dirLight.shadow.radius = 4;
scene.add(dirLight);

const rimLight = new THREE.DirectionalLight(0xd9bfff, 0.55);
rimLight.position.set(-7, 6, -6);
scene.add(rimLight);

// Mặt sàn nhận bóng mềm (trong suốt chỉ hiện bóng)
const shadowPlane = new THREE.Mesh(
  new THREE.PlaneGeometry(36, 36),
  new THREE.ShadowMaterial({ opacity: 0.13 }),
);
shadowPlane.rotation.x = -Math.PI / 2;
shadowPlane.position.y = -0.52;
shadowPlane.receiveShadow = true;
scene.add(shadowPlane);

// Nhóm gốc của cả bảng (dùng cho hiệu ứng lật & nảy chúc mừng)
const boardRoot = new THREE.Group();
scene.add(boardRoot);

const baseTrayGroup = new THREE.Group();
const framesGroup = new THREE.Group();
const piecesGroup = new THREE.Group();
const fxGroup = new THREE.Group();
boardRoot.add(baseTrayGroup);
boardRoot.add(framesGroup);
boardRoot.add(piecesGroup);
boardRoot.add(fxGroup);

// Shared geometries
const bubbleDomeGeo = new THREE.SphereGeometry(BUBBLE_RADIUS, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.55);
const bubbleCollarGeo = new THREE.TorusGeometry(BUBBLE_RADIUS * 0.99, 0.045, 10, 28);
bubbleCollarGeo.rotateX(Math.PI / 2);
const popRingGeo = new THREE.RingGeometry(BUBBLE_RADIUS * 0.72, BUBBLE_RADIUS * 1.02, 28);
popRingGeo.rotateX(-Math.PI / 2);

const tileShape = createRoundedRectShape(CELL_SIZE * 0.98, CELL_SIZE * 0.98, 0.24);
const tileGeo = new THREE.ExtrudeGeometry(tileShape, {
  depth: BASE_HEIGHT,
  bevelEnabled: true,
  bevelThickness: 0.06,
  bevelSize: 0.055,
  bevelSegments: 4,
});
tileGeo.rotateX(Math.PI / 2);
tileGeo.translate(0, BASE_HEIGHT * 0.5, 0);

// Raycasting helpers
const raycaster = new THREE.Raycaster();
const pointerNdc = new THREE.Vector2();
const dragPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.35);
const intersectPoint = new THREE.Vector3();

const PARK_SCALE = 0.84;
const SNAP_RADIUS = CELL_SIZE * 1.95;

// ============================================================
// 6. Trạng thái game
// ============================================================
const state = {
  shapeId: 'square',
  currentSide: 'A',
  sides: {
    A: createSideState(),
    B: createSideState(),
  },
  timerStarted: false,
  elapsedSeconds: 0,
  lastActionTime: performance.now(),
  hintPieceIndex: -1,
  flipping: false,
  flipProgress: 0,
  flipSwapped: false,
  flipTargetSide: 'A',
  bounceTimer: 0,
  bounceStrength: 0,
  gapCurrent: 0,
};

function createSideState() {
  return {
    slots: createDerangement(), // slots[pieceIdx] = outer parking spot index (0..3)
    placed: new Set(),          // piece indices already snapped into the base tray
    assembled: false,
    popped: new Set(),
    completed: false,
  };
}

// Runtime 3D objects for current board
let pieceObjects = []; // [{ index, group, dragHitMeshes, targetX, targetZ, targetY, targetScale, vx, vy, vz, scaleVel, squish, squishVel, rotX, rotZ, prevDragX, prevDragZ }]
let frameObjects = []; // [{ index, group, fillMat, glowMat, edgeMat }]
let bubbleLookup = []; // [{ key, r, c, pieceIndex, colorIndex, mesh, material, colorDef, currentScaleY, targetScaleY, currentY, targetY, scaleYVel, yVel, ripple, rippleVel }]
let activeRings = [];  // [{ mesh, mat, age, maxAge, startScale, endScale }]
let baseTrayMat = null;
let flipThudOffset = 0;
let flipThudVel = 0;
let slotCenters = [];  // 4 home quadrant descriptors on the base tray
let parkCenters = [];  // 4 outer parking Vector3 positions around the base tray
let layoutBounds = { w: 12, h: 10 };
let totalBubblesPerSide = 36;
let boardWidth = 6;
let boardHeight = 6;

// Multi-touch interaction maps
const activeDrags = new Map(); // pointerId -> { pieceIndex, offsetX, offsetZ, isOverTarget }
const activePops = new Map();  // pointerId -> { lastX, lastY }

// Helper tích phân lò xo – giảm chấn (frame-rate independent spring-damper)
function stepSpring(val, vel, target, stiffness, damping, dt) {
  const force = (target - val) * stiffness;
  const nextVel = (vel + force * dt) * Math.max(0, 1 - damping * dt);
  const nextVal = val + nextVel * dt;
  return [nextVal, nextVel];
}

function prefersReducedMotion() {
  return Boolean(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function spawnPopRing(x, y, z, colorHex, { startScale = 0.85, endScale = 2.15, duration = 0.34, opacity = 0.72 } = {}) {
  if (prefersReducedMotion()) return;
  const mat = new THREE.MeshBasicMaterial({
    color: colorHex,
    transparent: true,
    opacity,
    depthWrite: false,
  });
  const mesh = new THREE.Mesh(popRingGeo, mat);
  mesh.position.set(x, y, z);
  mesh.scale.setScalar(startScale);
  fxGroup.add(mesh);
  activeRings.push({
    mesh,
    mat,
    age: 0,
    maxAge: duration,
    startScale,
    endScale,
    baseOpacity: opacity,
  });
}

// ============================================================
// 7. Dựng bảng 3D cho hình dạng hiện tại
// ============================================================
function clearGroup(group) {
  while (group.children.length > 0) {
    const child = group.children[0];
    group.remove(child);
    child.traverse((obj) => {
      if (obj.material) {
        if (Array.isArray(obj.material)) {
          obj.material.forEach((m) => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
      if (obj.geometry && obj.geometry !== bubbleDomeGeo && obj.geometry !== bubbleCollarGeo && obj.geometry !== tileGeo) {
        obj.geometry.dispose();
      }
    });
  }
}

function getQuadrantIndex(col, row, cols, rows) {
  const splitCol = Math.ceil(cols / 2);
  const splitRow = Math.ceil(rows / 2);
  const right = col >= splitCol ? 1 : 0;
  const bottom = row >= splitRow ? 2 : 0;
  return bottom + right; // 0: TL, 1: TR, 2: BL, 3: BR
}

function getCellWorldCenter(col, row, cols, rows) {
  const x = (col - (cols - 1) / 2) * CELL_SIZE;
  const z = (row - (rows - 1) / 2) * CELL_SIZE;
  return new THREE.Vector3(x, 0, z);
}

function computeParkingPositions() {
  const aspect = Math.max(0.5, (dom.stageContainer.clientWidth || 600) / Math.max(1, dom.stageContainer.clientHeight || 400));
  const isLandscape = aspect >= 1.1;

  let maxHalfW = 1.5;
  let maxHalfH = 1.5;
  slotCenters.forEach((s) => {
    maxHalfW = Math.max(maxHalfW, (s.width * PARK_SCALE) / 2);
    maxHalfH = Math.max(maxHalfH, (s.height * PARK_SCALE) / 2);
  });

  const trayHalfW = (boardWidth + 0.72) / 2;
  const trayHalfH = (boardHeight + 0.72) / 2;

  if (isLandscape) {
    // 2 mảnh bên trái, 2 mảnh bên phải bàn base
    const sideX = trayHalfW + maxHalfW + 0.85;
    const rowZ = maxHalfH + 0.36;
    parkCenters = [
      { x: -sideX, z: -rowZ }, // slot 0: trên - trái
      { x: sideX, z: -rowZ },  // slot 1: trên - phải
      { x: -sideX, z: rowZ },  // slot 2: dưới - trái
      { x: sideX, z: rowZ },   // slot 3: dưới - phải
    ];
    layoutBounds = {
      w: (sideX + maxHalfW + 0.55) * 2,
      h: Math.max(trayHalfH, rowZ + maxHalfH) * 2 + 0.8,
    };
  } else {
    // Màn hình dọc (iPhone / iPad dọc): 2 mảnh phía trên, 2 mảnh phía dưới bàn base
    const colX = maxHalfW + 0.52;
    const sideZ = trayHalfH + maxHalfH + 0.72;
    parkCenters = [
      { x: -colX, z: -sideZ }, // slot 0: trên - trái
      { x: colX, z: -sideZ },  // slot 1: trên - phải
      { x: -colX, z: sideZ },  // slot 2: dưới - trái
      { x: colX, z: sideZ },   // slot 3: dưới - phải
    ];
    layoutBounds = {
      w: Math.max(trayHalfW, colX + maxHalfW) * 2 + 0.7,
      h: (sideZ + maxHalfH + 0.55) * 2,
    };
  }
}

function buildBaseTray() {
  clearGroup(baseTrayGroup);

  const trayW = boardWidth + 0.74;
  const trayH = boardHeight + 0.74;

  // Đế bàn base bo tròn màu trắng kem pastel
  const trayShape = createRoundedRectShape(trayW, trayH, 0.55);
  const trayGeo = new THREE.ExtrudeGeometry(trayShape, {
    depth: 0.24,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.06,
    bevelSegments: 5,
  });
  trayGeo.rotateX(Math.PI / 2);
  trayGeo.translate(0, -0.25, 0);

  baseTrayMat = new THREE.MeshStandardMaterial({
    color: state.currentSide === 'B' ? 0xfff2f8 : 0xfbf7ff,
    roughness: 0.48,
    metalness: 0.02,
  });
  const trayMesh = new THREE.Mesh(trayGeo, baseTrayMat);
  trayMesh.receiveShadow = true;
  trayMesh.castShadow = true;
  baseTrayGroup.add(trayMesh);

  // Đường viền nhẹ bên trong bàn base
  const innerShape = createRoundedRectShape(boardWidth + 0.28, boardHeight + 0.28, 0.4);
  const innerPts = innerShape.getSpacedPoints(64).map((p) => new THREE.Vector3(p.x, -0.185, -p.y));
  const innerGeo = new THREE.BufferGeometry().setFromPoints(innerPts);
  const innerMat = new THREE.LineBasicMaterial({
    color: 0xdcc7f2,
    transparent: true,
    opacity: 0.85,
  });
  baseTrayGroup.add(new THREE.LineLoop(innerGeo, innerMat));
}

function buildBoard() {
  clearGroup(baseTrayGroup);
  clearGroup(framesGroup);
  clearGroup(piecesGroup);
  clearGroup(fxGroup);
  activeRings = [];
  activeDrags.clear();
  activePops.clear();

  pieceObjects = [];
  frameObjects = [];
  bubbleLookup = [];
  slotCenters = [];

  const shape = SHAPES[state.shapeId];
  const { cols, rows, mask } = shape;
  boardWidth = cols * CELL_SIZE;
  boardHeight = rows * CELL_SIZE;

  // Dựng bàn base ở chính giữa
  buildBaseTray();

  // Group cells by quadrant
  const quadCells = [[], [], [], []];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (mask[r][c] === 1) {
        const q = getQuadrantIndex(c, r, cols, rows);
        quadCells[q].push({ r, c, key: `${r}_${c}` });
      }
    }
  }

  totalBubblesPerSide = quadCells.reduce((acc, arr) => acc + arr.length, 0);

  // Calculate each quadrant's true center on the base tray
  for (let q = 0; q < 4; q++) {
    const cells = quadCells[q];
    let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity;
    cells.forEach(({ r, c }) => {
      const pos = getCellWorldCenter(c, r, cols, rows);
      minX = Math.min(minX, pos.x);
      maxX = Math.max(maxX, pos.x);
      minZ = Math.min(minZ, pos.z);
      maxZ = Math.max(maxZ, pos.z);
    });
    const center = new THREE.Vector3((minX + maxX) / 2, 0, (minZ + maxZ) / 2);
    slotCenters.push({
      center,
      minX,
      maxX,
      minZ,
      maxZ,
      width: maxX - minX + CELL_SIZE,
      height: maxZ - minZ + CELL_SIZE,
      dirX: q % 2 === 0 ? -1 : 1,
      dirZ: q < 2 ? -1 : 1,
    });
  }

  // Tính 4 vị trí chờ xung quanh bàn base
  computeParkingPositions();

  const sideState = state.sides[state.currentSide];
  state.gapCurrent = 0;

  for (let q = 0; q < 4; q++) {
    const qColor = QUADRANT_COLORS[q];
    const slotInfo = slotCenters[q];
    const isPlaced = sideState.placed.has(q);

    // --- Vùng sáng dưới bàn base khớp đúng hình dạng từng ô của mảnh ---
    const frameGroup = new THREE.Group();

    const fillMat = new THREE.MeshBasicMaterial({
      color: qColor.frame,
      transparent: true,
      opacity: sideState.assembled || isPlaced ? 0 : 0.22,
      depthWrite: false,
    });
    const glowMat = new THREE.MeshBasicMaterial({
      color: qColor.frame,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const edgeMat = new THREE.LineBasicMaterial({
      color: qColor.frame,
      transparent: true,
      opacity: sideState.assembled || isPlaced ? 0 : 0.85,
    });

    const cellFillShape = createRoundedRectShape(CELL_SIZE * 0.98, CELL_SIZE * 0.98, 0.24);
    const cellFillGeo = new THREE.ShapeGeometry(cellFillShape);
    cellFillGeo.rotateX(-Math.PI / 2);

    const cellGlowShape = createRoundedRectShape(CELL_SIZE * 1.24, CELL_SIZE * 1.24, 0.32);
    const cellGlowGeo = new THREE.ShapeGeometry(cellGlowShape);
    cellGlowGeo.rotateX(-Math.PI / 2);

    const cellEdgePts = cellFillShape
      .getSpacedPoints(32)
      .map((p) => new THREE.Vector3(p.x, 0, -p.y));
    const cellEdgeGeo = new THREE.BufferGeometry().setFromPoints(cellEdgePts);

    const ringPts = [];
    const ringSegs = 28;
    const ringRadius = BUBBLE_RADIUS * 0.72;
    for (let i = 0; i < ringSegs; i++) {
      const a = (i / ringSegs) * Math.PI * 2;
      ringPts.push(new THREE.Vector3(Math.cos(a) * ringRadius, 0, Math.sin(a) * ringRadius));
    }
    const guideRingGeo = new THREE.BufferGeometry().setFromPoints(ringPts);

    quadCells[q].forEach(({ r, c }) => {
      const worldPos = getCellWorldCenter(c, r, cols, rows);
      const localX = worldPos.x - slotInfo.center.x;
      const localZ = worldPos.z - slotInfo.center.z;

      const glowCell = new THREE.Mesh(cellGlowGeo, glowMat);
      glowCell.position.set(localX, -0.184, localZ);
      frameGroup.add(glowCell);

      const fillCell = new THREE.Mesh(cellFillGeo, fillMat);
      fillCell.position.set(localX, -0.18, localZ);
      frameGroup.add(fillCell);

      const edgeCell = new THREE.LineLoop(cellEdgeGeo, edgeMat);
      edgeCell.position.set(localX, -0.172, localZ);
      frameGroup.add(edgeCell);

      const ringCell = new THREE.LineLoop(guideRingGeo, edgeMat);
      ringCell.position.set(localX, -0.172, localZ);
      frameGroup.add(ringCell);
    });

    frameGroup.position.set(slotInfo.center.x, 0, slotInfo.center.z);
    framesGroup.add(frameGroup);
    frameObjects.push({ index: q, group: frameGroup, fillMat, glowMat, edgeMat });

    // --- Puzzle piece group ---
    const pieceGroup = new THREE.Group();
    const pieceMat = new THREE.MeshStandardMaterial({
      color: qColor.base,
      roughness: 0.42,
      metalness: 0.03,
    });

    const dragHitMeshes = [];
    quadCells[q].forEach(({ r, c, key }) => {
      const worldPos = getCellWorldCenter(c, r, cols, rows);
      const localX = worldPos.x - slotInfo.center.x;
      const localZ = worldPos.z - slotInfo.center.z;

      const tile = new THREE.Mesh(tileGeo, pieceMat);
      tile.position.set(localX, 0, localZ);
      tile.castShadow = true;
      tile.receiveShadow = true;
      tile.userData = { type: 'tile', pieceIndex: q };
      pieceGroup.add(tile);
      dragHitMeshes.push(tile);

      // Rainbow bubble color along diagonal (A: classic rainbow, B: candy pastel)
      const colorIndex = (r + c) % RAINBOW_COLORS.length;
      const colorDef = getBubbleColorDef(colorIndex, state.currentSide);
      const isPopped = isBubbleVisuallyPopped(key, state.currentSide);

      const collarMat = new THREE.MeshStandardMaterial({
        color: qColor.rim,
        roughness: 0.35,
        metalness: 0.04,
      });
      const collar = new THREE.Mesh(bubbleCollarGeo, collarMat);
      collar.position.set(localX, BASE_HEIGHT * 0.5 + 0.055, localZ);
      pieceGroup.add(collar);

      const bMat = new THREE.MeshStandardMaterial({
        color: isPopped ? colorDef.popped : colorDef.unpopped,
        roughness: isPopped ? 0.85 : 0.25,
        metalness: 0.04,
      });
      const dome = new THREE.Mesh(bubbleDomeGeo, bMat);
      const targetScaleY = isPopped ? -0.38 : 1.02;
      const targetY = isPopped ? BASE_HEIGHT * 0.5 + 0.065 : BASE_HEIGHT * 0.5 + 0.045;
      dome.scale.set(1, targetScaleY, 1);
      dome.position.set(localX, targetY, localZ);
      dome.castShadow = !isPopped;
      dome.receiveShadow = true;
      dome.userData = { type: 'bubble', pieceIndex: q, key };
      pieceGroup.add(dome);
      dragHitMeshes.push(dome);

      bubbleLookup.push({
        key,
        r,
        c,
        pieceIndex: q,
        colorIndex,
        mesh: dome,
        material: bMat,
        colorDef,
        currentScaleY: targetScaleY,
        targetScaleY,
        currentY: targetY,
        targetY,
        scaleYVel: 0,
        yVel: 0,
        ripple: 0,
        rippleVel: 0,
      });
    });

    const startPos = isPlaced
      ? { x: slotInfo.center.x, z: slotInfo.center.z }
      : getParkPosition(sideState.slots[q]);
    const startScale = isPlaced ? 1 : PARK_SCALE;

    pieceGroup.position.set(startPos.x, 0, startPos.z);
    pieceGroup.scale.setScalar(startScale);

    piecesGroup.add(pieceGroup);
    pieceObjects.push({
      index: q,
      group: pieceGroup,
      dragHitMeshes,
      targetX: startPos.x,
      targetZ: startPos.z,
      targetY: 0,
      targetScale: startScale,
      currentScale: startScale,
      vx: 0,
      vy: 0,
      vz: 0,
      scaleVel: 0,
      squish: 0,
      squishVel: 0,
      rotX: 0,
      rotZ: 0,
      rotXVel: 0,
      rotZVel: 0,
      prevDragX: startPos.x,
      prevDragZ: startPos.z,
    });
  }

  fitCamera();
  syncUI();
}

function getSlotPosition(slotIdx) {
  const s = slotCenters[slotIdx];
  return {
    x: s.center.x,
    z: s.center.z,
  };
}

function getParkPosition(parkIdx) {
  const p = parkCenters[parkIdx] || { x: 0, z: 0 };
  return { x: p.x, z: p.z };
}

function getBubbleColorDef(colorIndex, side) {
  const palette = side === 'B' ? RAINBOW_COLORS_B : RAINBOW_COLORS;
  return palette[colorIndex % palette.length];
}

function isBubbleVisuallyPopped(key, side) {
  if (side === 'B') {
    // Trên Mặt B: bong bóng CHƯA bóp ở Mặt A thì đang lún vào; ĐÃ bóp ở Mặt A thì lồi lên chờ bóp ngược lại!
    return !state.sides.A.popped.has(key) || state.sides.B.popped.has(key);
  }
  return state.sides.A.popped.has(key);
}

function syncSideVisualsImmediately() {
  const sideState = state.sides[state.currentSide];
  state.gapCurrent = 0;

  if (baseTrayMat) {
    baseTrayMat.color.setHex(state.currentSide === 'B' ? 0xfff2f8 : 0xfbf7ff);
  }

  for (let q = 0; q < 4; q++) {
    const isPlaced = sideState.placed.has(q);
    const pos = isPlaced
      ? getSlotPosition(q)
      : getParkPosition(sideState.slots[q]);
    const scale = isPlaced ? 1 : PARK_SCALE;

    const pObj = pieceObjects[q];
    if (pObj) {
      pObj.targetX = pos.x;
      pObj.targetZ = pos.z;
      pObj.targetY = 0;
      pObj.targetScale = scale;
      pObj.currentScale = scale;
      pObj.vx = 0;
      pObj.vy = 0;
      pObj.vz = 0;
      pObj.scaleVel = 0;
      pObj.squish = 0;
      pObj.squishVel = 0;
      pObj.rotX = 0;
      pObj.rotZ = 0;
      pObj.rotXVel = 0;
      pObj.rotZVel = 0;
      pObj.group.position.set(pos.x, 0, pos.z);
      pObj.group.rotation.set(0, 0, 0);
      pObj.group.scale.setScalar(scale);
    }

    const fObj = frameObjects[q];
    if (fObj) {
      const fPos = getSlotPosition(q);
      fObj.group.position.set(fPos.x, 0, fPos.z);
      fObj.fillMat.opacity = sideState.assembled || isPlaced ? 0 : 0.22;
      fObj.glowMat.opacity = 0;
      fObj.edgeMat.opacity = sideState.assembled || isPlaced ? 0 : 0.85;
    }
  }

  bubbleLookup.forEach((b) => {
    const colorDef = getBubbleColorDef(b.colorIndex, state.currentSide);
    b.colorDef = colorDef;
    const isPopped = isBubbleVisuallyPopped(b.key, state.currentSide);
    b.targetScaleY = isPopped ? -0.38 : 1.02;
    b.targetY = isPopped ? BASE_HEIGHT * 0.5 + 0.065 : BASE_HEIGHT * 0.5 + 0.045;
    b.currentScaleY = b.targetScaleY;
    b.currentY = b.targetY;
    b.mesh.scale.set(1, b.currentScaleY, 1);
    b.mesh.position.y = b.currentY;
    b.mesh.castShadow = !isPopped;
    b.material.color.setHex(isPopped ? colorDef.popped : colorDef.unpopped);
    b.material.roughness = isPopped ? 0.85 : 0.25;
  });

  state.hintPieceIndex = -1;
  state.lastActionTime = performance.now();
  syncUI();
}

// ============================================================
// 8. Tự động căn chỉnh camera vừa khung màn hình
// ============================================================
function fitCamera() {
  const w = Math.max(1, dom.stageContainer.clientWidth);
  const h = Math.max(1, dom.stageContainer.clientHeight);
  camera.aspect = w / h;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h, false);
  celebrator.resize();

  if (slotCenters.length === 4) {
    computeParkingPositions();
    const sideState = state.sides[state.currentSide];
    for (let q = 0; q < 4; q++) {
      if (!sideState.placed.has(q) && !findDragByPiece(q) && pieceObjects[q]) {
        const parkPos = getParkPosition(sideState.slots[q]);
        pieceObjects[q].targetX = parkPos.x;
        pieceObjects[q].targetZ = parkPos.z;
      }
    }
  }

  const sideState = state.sides[state.currentSide];
  const totalW = sideState.assembled ? boardWidth + 1.9 : layoutBounds.w;
  const totalH = sideState.assembled ? boardHeight + 1.9 : layoutBounds.h;

  const vFov = THREE.MathUtils.degToRad(camera.fov);
  const hFov = 2 * Math.atan(Math.tan(vFov / 2) * camera.aspect);

  const distH = (totalH / 2) / Math.tan(vFov / 2);
  const distW = (totalW / 2) / Math.tan(hFov / 2);
  const dist = Math.max(distH, distW, 8.6) * 1.04;

  // Gentle 3D tilt so bubbles, base tray, and lifted pieces read cleanly
  const tilt = 0.34;
  camera.position.set(0, Math.cos(tilt) * dist, Math.sin(tilt) * dist);
  camera.lookAt(0, -0.08, 0);
}

// ============================================================
// 9. Đồng hồ & UI cập nhật
// ============================================================
function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, '0')}`;
}

function setMessage(text) {
  dom.messageBox.textContent = text;
  dom.messageBox.classList.remove('is-bump');
  // Force reflow to replay tiny pop animation
  void dom.messageBox.offsetWidth;
  dom.messageBox.classList.add('is-bump');
}

function startTimerIfNeeded() {
  if (!state.timerStarted) {
    state.timerStarted = true;
  }
}

function syncUI() {
  const sideState = state.sides[state.currentSide];
  const shape = SHAPES[state.shapeId];
  const poppedCount = sideState.popped.size;
  const remaining = Math.max(0, totalBubblesPerSide - poppedCount);
  const pct = totalBubblesPerSide > 0
    ? Math.round((poppedCount / totalBubblesPerSide) * 100)
    : 0;

  dom.popCount.textContent = `${poppedCount} / ${totalBubblesPerSide}`;
  dom.progressFill.style.width = `${pct}%`;
  dom.progressPercent.textContent = `${pct}%`;
  dom.sideBadge.textContent = `MẶT ${state.currentSide} · ${shape.label}`;
  dom.remainingBadge.textContent = `Còn ${remaining}`;
  dom.timerValue.textContent = formatTime(state.elapsedSeconds);

  if (!sideState.assembled) {
    dom.stageHint.textContent = '🧩 Kéo mảnh vào bàn base rồi thả tay!';
    dom.canvas.classList.remove('is-pop-mode');
  } else if (!sideState.completed) {
    dom.stageHint.textContent =
      state.currentSide === 'B'
        ? '🍬 Bóp bong bóng kẹo ngọt lồi ngược lên!'
        : '🫧 Chạm hoặc rê tay để Pop bong bóng!';
    dom.canvas.classList.add('is-pop-mode');
  } else {
    dom.stageHint.textContent =
      state.sides.A.completed && state.sides.B.completed
        ? '🏆 Hoàn thành cả hai mặt!'
        : '🎉 Xong mặt này! Bấm Lật mặt nhé!';
    dom.canvas.classList.add('is-pop-mode');
  }

  const shouldPulseFlip = state.currentSide === 'A' && state.sides.A.completed && !state.sides.B.completed;
  const shouldPulseReset = state.sides.A.completed && state.sides.B.completed;
  dom.flipBtn.classList.toggle('is-pulse', shouldPulseFlip);
  dom.resetBtn.classList.toggle('is-pulse', shouldPulseReset);

  dom.shapeBtns.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.shape === state.shapeId);
  });
}

// ============================================================
// 10. Logic gameplay: Ghép mảnh & Bóp bong bóng
// ============================================================
function isSideAssembled(sideState) {
  return sideState.placed.size === 4;
}

let iosHapticInput = null;
let iosHapticLabel = null;
function ensureIosHapticSwitch() {
  if (iosHapticLabel && iosHapticInput) return { input: iosHapticInput, label: iosHapticLabel };
  if (typeof document === 'undefined' || !document.body) return null;

  const isIOS = /iP(hone|ad|od)/.test(navigator.userAgent || '') ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if (!isIOS) return null;

  const label = document.createElement('label');
  label.setAttribute('aria-hidden', 'true');
  label.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:2px;opacity:0.001;overflow:hidden;pointer-events:none;z-index:-1;';

  const input = document.createElement('input');
  input.type = 'checkbox';
  input.id = 'ios-haptic-switch';
  input.setAttribute('switch', '');
  input.setAttribute('aria-hidden', 'true');
  input.tabIndex = -1;
  input.style.cssText = 'width:100%;height:100%;margin:0;padding:0;pointer-events:none;';

  label.htmlFor = input.id;
  label.appendChild(input);
  document.body.appendChild(label);

  iosHapticInput = input;
  iosHapticLabel = label;
  return { input, label };
}

function triggerHaptic(pattern) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
      return;
    } catch {
      // Thử fallback iOS bên dưới
    }
  }

  // Fallback mẹo WebKit trên iOS 17.4+ / 18+: bấm trực tiếp switch trong viewport
  try {
    const sw = ensureIosHapticSwitch();
    if (sw) {
      sw.label.click();
    }
  } catch {
    // Bỏ qua nếu thiết bị không hỗ trợ
  }
}

function triggerMicroBounce(duration, strength) {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (duration >= state.bounceTimer) {
    state.bounceTimer = duration;
    state.bounceStrength = strength;
  }
}

function snapPieceHome(pieceIndex) {
  const sideState = state.sides[state.currentSide];
  if (sideState.placed.has(pieceIndex)) return;

  sideState.placed.add(pieceIndex);

  const homePos = getSlotPosition(pieceIndex);
  const pObj = pieceObjects[pieceIndex];
  pObj.targetX = homePos.x;
  pObj.targetZ = homePos.z;
  pObj.targetY = 0;
  pObj.targetScale = 1;
  pObj.vy -= 2.4;
  pObj.squishVel = -4.6;

  const qColor = QUADRANT_COLORS[pieceIndex];
  spawnPopRing(homePos.x, 0.34, homePos.z, qColor.frame, {
    startScale: 1.4,
    endScale: 4.2,
    duration: 0.42,
    opacity: 0.65,
  });

  sound.playSnap();
  triggerHaptic(22);
  triggerMicroBounce(0.18, 0.022);
  state.hintPieceIndex = -1;
  state.lastActionTime = performance.now();

  if (isSideAssembled(sideState)) {
    sideState.assembled = true;
    // Ghép xong Mặt A là Mặt B cũng khớp sẵn — lật mặt sang là bóp được liền như Pop It thật!
    if (state.currentSide === 'A') {
      state.sides.B.assembled = true;
      state.sides.B.placed = new Set([0, 1, 2, 3]);
    }
    state.bounceTimer = 0.5;
    state.bounceStrength = 0.06;
    sound.playAssembled();
    triggerHaptic([20, 40, 30]);
    setMessage('🧩 Ghép xong rồi! Giờ thì Pop thôi!');
    fitCamera();
    syncUI();
  } else {
    setMessage('Giỏi quá! Khớp vào bàn rồi, ghép tiếp nhé 🌟');
    syncUI();
  }
}

function findDragByPiece(pieceIndex) {
  for (const [pointerId, info] of activeDrags.entries()) {
    if (info.pieceIndex === pieceIndex) {
      return { pointerId, ...info };
    }
  }
  return null;
}

function popBubble(bubbleObj) {
  const sideState = state.sides[state.currentSide];
  if (!sideState.assembled) return;
  if (sideState.popped.has(bubbleObj.key)) return;
  // Trên Mặt B chỉ bóp được bong bóng đã lồi ngược từ Mặt A
  if (state.currentSide === 'B' && !state.sides.A.popped.has(bubbleObj.key)) return;

  startTimerIfNeeded();
  sideState.popped.add(bubbleObj.key);
  state.lastActionTime = performance.now();

  bubbleObj.targetScaleY = -0.38;
  bubbleObj.targetY = BASE_HEIGHT * 0.5 + 0.065;
  bubbleObj.scaleYVel = -19; // Bật lò xo lún nhanh xuống như silicone thật
  bubbleObj.yVel = 0.65;
  bubbleObj.mesh.castShadow = false;
  bubbleObj.material.color.setHex(bubbleObj.colorDef.popped);
  bubbleObj.material.roughness = 0.85;

  // Hiệu ứng vòng sóng lan tỏa nhẹ trên mặt bàn bong bóng
  const worldPos = new THREE.Vector3();
  bubbleObj.mesh.getWorldPosition(worldPos);
  spawnPopRing(worldPos.x, worldPos.y + 0.16, worldPos.z, bubbleObj.colorDef.unpopped, {
    startScale: 0.85,
    endScale: 2.3,
    duration: 0.34,
    opacity: 0.78,
  });

  // Sóng rung silicone lan sang các bong bóng lân cận
  for (let i = 0; i < bubbleLookup.length; i++) {
    const other = bubbleLookup[i];
    if (other === bubbleObj) continue;
    const dist = Math.hypot(other.r - bubbleObj.r, other.c - bubbleObj.c);
    if (dist > 0 && dist <= 2.35) {
      const falloff = 1 - dist / 2.6;
      other.rippleVel -= 5.8 * falloff;
    }
  }

  const poppedCount = sideState.popped.size;
  sound.playPop(poppedCount % 6);
  triggerHaptic(12);
  triggerMicroBounce(0.11, 0.014);

  if (poppedCount === totalBubblesPerSide) {
    sideState.completed = true;
    const bothDone = state.sides.A.completed && state.sides.B.completed;
    state.bounceTimer = bothDone ? 1.15 : 0.75;
    state.bounceStrength = bothDone ? 0.1 : 0.075;

    if (bothDone) {
      sound.playAllComplete();
      triggerHaptic([35, 50, 35, 50, 35, 50, 70]);
      setMessage('🏆 Đỉnh quá Mango! Đã Pop hết cả hai mặt. Bấm Chơi lại nhé!');
      celebrator.show({ isAllComplete: true });
    } else {
      sound.playSideComplete();
      triggerHaptic([25, 45, 25, 45, 40]);
      setMessage('🎉 Tuyệt vời Mango! Đã Pop hết mặt này. Lật mặt để chơi tiếp nhé!');
      celebrator.show({ isAllComplete: false });
    }
  } else if (poppedCount % 6 === 0) {
    const praise = MILESTONE_PRAISES[Math.floor(Math.random() * MILESTONE_PRAISES.length)];
    setMessage(praise);
  } else {
    setMessage('Pop! 🫧 Chạm thêm bong bóng nữa nhé!');
  }

  syncUI();
}

// ============================================================
// 11. Xử lý con trỏ đa chạm (Pointer Events)
// ============================================================
function clientToNdc(clientX, clientY) {
  const rect = dom.canvas.getBoundingClientRect();
  return {
    x: ((clientX - rect.left) / rect.width) * 2 - 1,
    y: -((clientY - rect.top) / rect.height) * 2 + 1,
  };
}

function hitTestPoint(ndcX, ndcY, targets) {
  pointerNdc.set(ndcX, ndcY);
  raycaster.setFromCamera(pointerNdc, camera);
  const hits = raycaster.intersectObjects(targets, false);
  return hits.length > 0 ? hits[0] : null;
}

function getPlanePoint(ndcX, ndcY) {
  pointerNdc.set(ndcX, ndcY);
  raycaster.setFromCamera(pointerNdc, camera);
  if (raycaster.ray.intersectPlane(dragPlane, intersectPoint)) {
    return intersectPoint;
  }
  return null;
}

function clampToVisibleBounds(x, z) {
  const maxX = Math.max(boardWidth, layoutBounds.w) * 0.52;
  const maxZ = Math.max(boardHeight, layoutBounds.h) * 0.52;
  return {
    x: THREE.MathUtils.clamp(x, -maxX, maxX),
    z: THREE.MathUtils.clamp(z, -maxZ, maxZ),
  };
}

function getAllHitMeshes() {
  const list = [];
  pieceObjects.forEach((p) => {
    p.dragHitMeshes.forEach((m) => list.push(m));
  });
  return list;
}

function getBubbleMeshes() {
  return bubbleLookup.map((b) => b.mesh);
}

function handlePointerDown(e) {
  if (state.flipping) return;
  sound.ensureContext();
  state.lastActionTime = performance.now();

  const ndc = clientToNdc(e.clientX, e.clientY);
  const sideState = state.sides[state.currentSide];

  if (!sideState.assembled) {
    // Puzzle mode: pick an unplaced piece
    const hit = hitTestPoint(ndc.x, ndc.y, getAllHitMeshes());
    if (!hit) return;
    const pieceIndex = hit.object.userData.pieceIndex;
    if (pieceIndex === undefined) return;

    // Không cho kéo mảnh đã gắn vào bàn base rồi
    if (sideState.placed.has(pieceIndex)) return;
    // Không cho hai ngón kéo cùng 1 mảnh
    if (findDragByPiece(pieceIndex)) return;

    const pt = getPlanePoint(ndc.x, ndc.y);
    if (!pt) return;

    startTimerIfNeeded();
    dom.canvas.setPointerCapture?.(e.pointerId);
    dom.canvas.classList.add('is-dragging');

    const pObj = pieceObjects[pieceIndex];
    const homePos = getSlotPosition(pieceIndex);
    const dist = Math.hypot(pObj.group.position.x - homePos.x, pObj.group.position.z - homePos.z);

    activeDrags.set(e.pointerId, {
      pieceIndex,
      offsetX: pObj.group.position.x - pt.x,
      offsetZ: pObj.group.position.z - pt.z,
      isOverTarget: dist <= SNAP_RADIUS,
    });
    pObj.targetY = 0.65; // Nhấc cao mảnh đang cầm
    pObj.targetScale = 1.0; // Phóng về đúng kích thước bàn base khi cầm
    pObj.prevDragX = pObj.group.position.x;
    pObj.prevDragZ = pObj.group.position.z;
    pObj.squishVel = 2.8; // Hiệu ứng vươn nhẹ khi nhấc mảnh lên khỏi bàn
    state.hintPieceIndex = -1;
  } else {
    // Pop mode: tap or start continuous swipe
    dom.canvas.setPointerCapture?.(e.pointerId);
    activePops.set(e.pointerId, { lastX: ndc.x, lastY: ndc.y });
    tryPopAtNdc(ndc.x, ndc.y);
  }
}

function tryPopAtNdc(ndcX, ndcY) {
  const hit = hitTestPoint(ndcX, ndcY, getBubbleMeshes());
  if (!hit) return;
  const key = hit.object.userData.key;
  const bObj = bubbleLookup.find((b) => b.key === key);
  if (bObj) popBubble(bObj);
}

function handlePointerMove(e) {
  if (state.flipping) return;
  const ndc = clientToNdc(e.clientX, e.clientY);

  if (activeDrags.has(e.pointerId)) {
    state.lastActionTime = performance.now();
    const drag = activeDrags.get(e.pointerId);
    const pt = getPlanePoint(ndc.x, ndc.y);
    if (!pt) return;

    const clamped = clampToVisibleBounds(pt.x + drag.offsetX, pt.z + drag.offsetZ);
    const pObj = pieceObjects[drag.pieceIndex];
    pObj.targetX = clamped.x;
    pObj.targetZ = clamped.z;
    pObj.group.position.x = clamped.x;
    pObj.group.position.z = clamped.z;

    // Rê gần đúng vị trí trên bàn base -> làm sáng rực dưới base để báo hiệu thả tay!
    const homePos = getSlotPosition(drag.pieceIndex);
    const dist = Math.hypot(clamped.x - homePos.x, clamped.z - homePos.z);
    drag.isOverTarget = dist <= SNAP_RADIUS;
    return;
  }

  if (activePops.has(e.pointerId)) {
    const prev = activePops.get(e.pointerId);
    const dist = Math.hypot(ndc.x - prev.lastX, ndc.y - prev.lastY);
    const steps = Math.max(1, Math.min(10, Math.ceil(dist / 0.03)));
    for (let i = 1; i <= steps; i++) {
      const t = i / steps;
      const sx = prev.lastX + (ndc.x - prev.lastX) * t;
      const sy = prev.lastY + (ndc.y - prev.lastY) * t;
      tryPopAtNdc(sx, sy);
    }
    prev.lastX = ndc.x;
    prev.lastY = ndc.y;
  }
}

function handlePointerUp(e) {
  if (activeDrags.has(e.pointerId)) {
    const drag = activeDrags.get(e.pointerId);
    const pObj = pieceObjects[drag.pieceIndex];
    const sideState = state.sides[state.currentSide];

    activeDrags.delete(e.pointerId);
    if (activeDrags.size === 0) {
      dom.canvas.classList.remove('is-dragging');
    }

    const homePos = getSlotPosition(drag.pieceIndex);
    const dist = Math.hypot(pObj.group.position.x - homePos.x, pObj.group.position.z - homePos.z);

    if (dist <= SNAP_RADIUS) {
      // Thả mảnh gần đúng ô -> tự động hút gọn vào bàn base!
      snapPieceHome(drag.pieceIndex);
    } else {
      // Thả ngoài vùng -> bay nhẹ về vị trí chờ xung quanh bàn base
      const parkPos = getParkPosition(sideState.slots[drag.pieceIndex]);
      pObj.targetX = parkPos.x;
      pObj.targetZ = parkPos.z;
      pObj.targetY = 0;
      pObj.targetScale = PARK_SCALE;
    }
  }

  activePops.delete(e.pointerId);
}

dom.canvas.addEventListener('pointerdown', handlePointerDown);
dom.canvas.addEventListener('pointermove', handlePointerMove);
dom.canvas.addEventListener('pointerup', handlePointerUp);
dom.canvas.addEventListener('pointercancel', handlePointerUp);
dom.canvas.addEventListener('pointerleave', handlePointerUp);

// ============================================================
// 12. Điều khiển: Lật mặt, Chơi lại, Chọn hình, Loa, Phím tắt
// ============================================================
function flipSide() {
  if (state.flipping) return;
  sound.ensureContext();

  if (state.currentSide === 'A' && !state.sides.A.assembled) {
    sound.playSnap();
    setMessage('🧩 Mango ghép xong 4 mảnh ở Mặt A rồi hãy Lật mặt nha!');
    return;
  }

  activeDrags.clear();
  activePops.clear();
  dom.canvas.classList.remove('is-dragging');

  state.flipping = true;
  state.flipProgress = 0;
  state.flipSwapped = false;
  state.flipTargetSide = state.currentSide === 'A' ? 'B' : 'A';
  state.hintPieceIndex = -1;
  state.lastActionTime = performance.now();

  if (state.flipTargetSide === 'B') {
    const readyCount = state.sides.A.popped.size - state.sides.B.popped.size;
    if (state.sides.B.completed) {
      setMessage('🏆 Mặt B xong rồi nè Mango! Bấm Chơi lại để chơi ván mới nha!');
    } else if (state.sides.A.completed) {
      setMessage('🍬 Mặt B kẹo ngọt! Bóp tiếp các bong bóng lồi lên nha Mango!');
    } else if (readyCount > 0) {
      setMessage(`🍬 ${readyCount} bong bóng đã lồi từ Mặt A sang Mặt B! Bóp tiếp nha!`);
    } else {
      setMessage('🫧 Chạm bóp ở Mặt A trước để bong bóng lồi sang Mặt B nha!');
    }
  } else {
    setMessage(
      state.sides.A.completed
        ? '🎉 Mặt A xong rồi! Lật sang Mặt B chơi tiếp nha!'
        : '🫧 Mặt A đây rồi! Bóp tiếp nhé Mango!',
    );
  }
}

function resetGame(newShapeId = state.shapeId) {
  sound.ensureContext();
  sound.stopSpeech();
  state.shapeId = newShapeId;
  state.currentSide = 'A';
  state.sides = {
    A: createSideState(),
    B: createSideState(),
  };
  state.timerStarted = false;
  state.elapsedSeconds = 0;
  state.flipping = false;
  state.flipProgress = 0;
  state.bounceTimer = 0;
  state.hintPieceIndex = -1;
  state.lastActionTime = performance.now();
  boardRoot.rotation.set(0, 0, 0);
  boardRoot.position.y = 0;
  boardRoot.scale.set(1, 1, 1);

  celebrator.hide();
  buildBoard();
  setMessage('Sẵn sàng chưa Mango? Ghép 4 mảnh lại trước nhé! 🧩');
}

dom.flipBtn.addEventListener('click', flipSide);
dom.resetBtn.addEventListener('click', () => resetGame());

dom.shapeBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.shape;
    if (!target || !SHAPES[target]) return;
    resetGame(target);
  });
});

dom.soundToggle.addEventListener('click', () => {
  const next = !sound.enabled;
  sound.setEnabled(next);
  dom.soundToggle.setAttribute('aria-pressed', String(next));
  dom.soundIcon.textContent = next ? '🔊' : '🔇';
  if (next) sound.playSnap();
});

window.addEventListener('keydown', (e) => {
  if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
  const key = e.key.toLowerCase();
  if (key === 'f') {
    flipSide();
  } else if (key === 'r') {
    resetGame();
  }
});

window.addEventListener('resize', fitCamera);
if (typeof ResizeObserver !== 'undefined' && dom.stageContainer) {
  const stageObserver = new ResizeObserver(() => fitCamera());
  stageObserver.observe(dom.stageContainer);
}

// ============================================================
// 13. Vòng lặp hoạt ảnh chính
// ============================================================
let lastFrame = performance.now();
let lastTimerWhole = 0;

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;

  // Đồng hồ (chạy từ lần kéo mảnh / bóp đầu tiên, không dừng khi hoàn thành theo mô tả)
  if (state.timerStarted) {
    state.elapsedSeconds += dt;
    const whole = Math.floor(state.elapsedSeconds);
    if (whole !== lastTimerWhole) {
      lastTimerWhole = whole;
      dom.timerValue.textContent = formatTime(state.elapsedSeconds);
    }
  }

  const sideState = state.sides[state.currentSide];

  // Lật mặt 3D thực tế: nhấc bảng lên rồi lật úp theo trục Z (như cầm Pop It lật tay)
  if (state.flipping) {
    state.flipProgress += dt * 1.65;
    if (state.flipProgress >= 0.5 && !state.flipSwapped) {
      state.flipSwapped = true;
      state.currentSide = state.flipTargetSide;
      syncSideVisualsImmediately();
      fitCamera();
    }
    if (state.flipProgress >= 1) {
      state.flipping = false;
      state.flipProgress = 0;
      boardRoot.rotation.z = 0;
      // Cảm giác đáp xuống mặt bàn có trọng lượng (lò xo giảm chấn)
      flipThudOffset = 0.04;
      flipThudVel = -4.2;
      state.bounceTimer = 0.28;
      state.bounceStrength = 0.036;
    } else {
      const t = state.flipProgress;
      const eased = 0.5 - 0.5 * Math.cos(t * Math.PI);
      const dir = state.flipTargetSide === 'B' ? -1 : 1;
      const angle = t < 0.5
        ? dir * eased * Math.PI
        : -dir * (1 - eased) * Math.PI;
      boardRoot.rotation.z = angle;

      // Nhấc bảng lên khỏi mặt bàn theo đường cong parabol nhẹ khi xoay
      const liftHeight = Math.max(2.1, boardWidth * 0.34);
      boardRoot.position.y = Math.sin(t * Math.PI) * liftHeight;
    }
  } else if (Math.abs(flipThudOffset) > 0.0005 || Math.abs(flipThudVel) > 0.001) {
    [flipThudOffset, flipThudVel] = stepSpring(flipThudOffset, flipThudVel, 0, 290, 18, dt);
    boardRoot.position.y = flipThudOffset;
  } else {
    boardRoot.position.y = 0;
  }

  // Hiệu ứng nảy phồng khi hoàn thành / phản hồi ấn nhẹ
  if (state.bounceTimer > 0) {
    state.bounceTimer = Math.max(0, state.bounceTimer - dt);
    const pulse = 1 + Math.sin(now * 0.022) * state.bounceStrength * Math.min(1, state.bounceTimer * 2);
    boardRoot.scale.set(pulse, pulse, pulse);
  } else {
    boardRoot.scale.lerp(new THREE.Vector3(1, 1, 1), Math.min(1, dt * 12));
  }

  // Gợi ý tự động sau ~2.5s không thao tác khi đang ghép mảnh
  if (!sideState.assembled && activeDrags.size === 0 && !state.flipping) {
    if (now - state.lastActionTime > 2500) {
      if (state.hintPieceIndex === -1 || sideState.placed.has(state.hintPieceIndex)) {
        const unplaced = [0, 1, 2, 3].filter((idx) => !sideState.placed.has(idx));
        if (unplaced.length > 0) {
          state.hintPieceIndex = unplaced[Math.floor(Math.random() * unplaced.length)];
        }
      }
    } else {
      state.hintPieceIndex = -1;
    }
  }

  // Cập nhật vật lý lò xo – giảm chấn, độ nghiêng quán tính & vùng sáng bàn base cho từng mảnh ghép
  const lerpRate = Math.min(1, dt * 14);
  for (let q = 0; q < pieceObjects.length; q++) {
    const pObj = pieceObjects[q];
    const dragInfo = findDragByPiece(q);
    const isDragged = Boolean(dragInfo);
    const isPlaced = sideState.placed.has(q);

    let desiredRotX = 0;
    let desiredRotZ = 0;

    if (!isDragged) {
      [pObj.group.position.x, pObj.vx] = stepSpring(pObj.group.position.x, pObj.vx, pObj.targetX, 260, 20, dt);
      [pObj.group.position.z, pObj.vz] = stepSpring(pObj.group.position.z, pObj.vz, pObj.targetZ, 260, 20, dt);
    } else {
      // Nghiêng quán tính theo vận tốc kéo tay trên mặt phẳng XZ
      const dragVx = dt > 0.001 ? (pObj.group.position.x - pObj.prevDragX) / dt : 0;
      const dragVz = dt > 0.001 ? (pObj.group.position.z - pObj.prevDragZ) / dt : 0;
      pObj.prevDragX = pObj.group.position.x;
      pObj.prevDragZ = pObj.group.position.z;
      desiredRotZ = THREE.MathUtils.clamp(-dragVx * 0.022, -0.22, 0.22);
      desiredRotX = THREE.MathUtils.clamp(dragVz * 0.022, -0.22, 0.22);
    }

    [pObj.rotX, pObj.rotXVel] = stepSpring(pObj.rotX, pObj.rotXVel, desiredRotX, 240, 16, dt);
    [pObj.rotZ, pObj.rotZVel] = stepSpring(pObj.rotZ, pObj.rotZVel, desiredRotZ, 240, 16, dt);
    pObj.group.rotation.x = pObj.rotX;
    pObj.group.rotation.z = pObj.rotZ;

    // Đàn hồi silicone khi nhấc lên / thả xuống (bảo toàn thể tích x/z phồng nhẹ khi y nén xuống)
    [pObj.squish, pObj.squishVel] = stepSpring(pObj.squish, pObj.squishVel, 0, 340, 15, dt);
    [pObj.currentScale, pObj.scaleVel] = stepSpring(pObj.currentScale, pObj.scaleVel, pObj.targetScale, 250, 18, dt);
    const sqY = Math.max(0.84, Math.min(1.18, 1 + pObj.squish * 0.14));
    const sqXZ = Math.max(0.88, Math.min(1.14, 1 - pObj.squish * 0.07));
    pObj.group.scale.set(pObj.currentScale * sqXZ, pObj.currentScale * sqY, pObj.currentScale * sqXZ);

    let desiredY = pObj.targetY;
    if (q === state.hintPieceIndex && !isDragged && !sideState.assembled && !isPlaced) {
      desiredY = Math.abs(Math.sin(now * 0.008)) * 0.34;
    }
    [pObj.group.position.y, pObj.vy] = stepSpring(pObj.group.position.y, pObj.vy, desiredY, 270, 18, dt);

    // Cập nhật ánh sáng dưới bàn base
    const fObj = frameObjects[q];
    if (sideState.assembled || isPlaced) {
      fObj.fillMat.opacity = THREE.MathUtils.lerp(fObj.fillMat.opacity, 0, Math.min(1, dt * 10));
      fObj.glowMat.opacity = THREE.MathUtils.lerp(fObj.glowMat.opacity, 0, Math.min(1, dt * 10));
      fObj.edgeMat.opacity = THREE.MathUtils.lerp(fObj.edgeMat.opacity, 0, Math.min(1, dt * 10));
    } else {
      const isHinted = q === state.hintPieceIndex;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.01);

      let targetFill = 0.18;
      let targetGlow = 0;
      let targetEdge = 0.82;

      if (dragInfo && dragInfo.isOverTarget) {
        // Rê gần đúng ô -> sáng rực rỡ dưới bàn base!
        targetFill = 0.56 + pulse * 0.18;
        targetGlow = 0.42 + pulse * 0.22;
        targetEdge = 1.0;
      } else if (dragInfo) {
        // Đang cầm mảnh -> ô đích sáng dịu để gợi ý hướng kéo
        targetFill = 0.28 + pulse * 0.12;
        targetGlow = 0.12;
        targetEdge = 1.0;
      } else if (isHinted) {
        // Gợi ý tự động sau 2,5 giây
        targetFill = 0.18 + pulse * 0.26;
        targetGlow = 0.1 + pulse * 0.18;
        targetEdge = 0.65 + pulse * 0.35;
      }

      fObj.fillMat.opacity = THREE.MathUtils.lerp(fObj.fillMat.opacity, targetFill, lerpRate);
      fObj.glowMat.opacity = THREE.MathUtils.lerp(fObj.glowMat.opacity, targetGlow, lerpRate);
      fObj.edgeMat.opacity = THREE.MathUtils.lerp(fObj.edgeMat.opacity, targetEdge, lerpRate);
    }
  }

  // Hoạt ảnh lò xo silicone bong bóng + sóng rung lân cận + phồng thể tích khi bật lún
  for (let i = 0; i < bubbleLookup.length; i++) {
    const b = bubbleLookup[i];
    const hasMain =
      Math.abs(b.currentScaleY - b.targetScaleY) > 0.002 ||
      Math.abs(b.scaleYVel) > 0.01;
    const hasRipple = Math.abs(b.ripple) > 0.002 || Math.abs(b.rippleVel) > 0.01;

    if (hasMain || hasRipple) {
      [b.currentScaleY, b.scaleYVel] = stepSpring(b.currentScaleY, b.scaleYVel, b.targetScaleY, 520, 19, dt);
      [b.currentY, b.yVel] = stepSpring(b.currentY, b.yVel, b.targetY, 380, 19, dt);
      [b.ripple, b.rippleVel] = stepSpring(b.ripple, b.rippleVel, 0, 320, 13, dt);

      const finalScaleY = b.currentScaleY + b.ripple * 0.24;
      const radialBulge = 1 + Math.min(0.14, Math.abs(b.scaleYVel) * 0.007 + Math.abs(b.ripple) * 0.08);
      b.mesh.scale.set(radialBulge, finalScaleY, radialBulge);
      b.mesh.position.y = b.currentY + b.ripple * 0.018;
    } else if (b.mesh.scale.x !== 1) {
      b.mesh.scale.set(1, b.targetScaleY, 1);
      b.mesh.position.y = b.targetY;
    }
  }

  // Cập nhật các vòng sóng nổ 3D (FX rings)
  if (activeRings.length > 0) {
    const alive = [];
    for (let i = 0; i < activeRings.length; i++) {
      const r = activeRings[i];
      r.age += dt;
      if (r.age >= r.maxAge) {
        fxGroup.remove(r.mesh);
        r.mat.dispose();
        continue;
      }
      const p = r.age / r.maxAge;
      const easedOut = 1 - Math.pow(1 - p, 3);
      const scale = r.startScale + (r.endScale - r.startScale) * easedOut;
      r.mesh.scale.setScalar(scale);
      r.mat.opacity = r.baseOpacity * (1 - p);
      alive.push(r);
    }
    activeRings = alive;
  }

  renderer.render(scene, camera);
}

// Hiển thị phiên bản ở chân trang
const versionEl = document.getElementById('app-version');
if (versionEl) {
  const ver = typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : 'dev';
  const built = typeof __BUILD_TIME__ !== 'undefined' ? ` · ${__BUILD_TIME__}` : '';
  versionEl.textContent = `v${ver}${built}`;
}

// Khởi động!
buildBoard();
requestAnimationFrame(animate);
