/* مسار — مجسّم الروبوت ثلاثي الأبعاد (WebGL / Three.js)
   هذا ملف المصدر. الملف الذي يحمّله الموقع هو robot3d.js (نسخة مضغوطة منه).
   لإعادة البناء بعد أي تعديل هنا:
     npm i three esbuild
     npx esbuild src/robot3d.src.js --bundle --minify --format=iife --target=es2019 --outfile=robot3d.js
   كل الأجزاء مرسومة بالكود (كرات وأسطوانات بخامات لامعة وإضاءة بيئية)، بدون ملفات نماذج خارجية. */
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (cur, target, k, dt) => lerp(cur, target, 1 - Math.exp(-k * dt));

function supported() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) { return false; }
}

/* ───────── وجه الروبوت: لوحة تُرسم بـ Canvas 2D وتُعرض كشاشة مضيئة على الخوذة ───────── */
const FACE_W = 512, FACE_H = 372;
function makeFace() {
  const canvas = document.createElement('canvas');
  canvas.width = FACE_W; canvas.height = FACE_H;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  let lastSig = '';

  function draw(p) {
    const sig = [p.expr, p.blink.toFixed(2), p.gx.toFixed(2), p.gy.toFixed(2), p.mouth.toFixed(2), p.tick].join('|');
    if (sig === lastSig) return;
    lastSig = sig;
    const W = FACE_W, H = FACE_H;
    ctx.clearRect(0, 0, W, H);
    const bg = ctx.createRadialGradient(W / 2, H * 0.45, 20, W / 2, H / 2, W * 0.62);
    bg.addColorStop(0, '#0c4a3d'); bg.addColorStop(0.6, '#052a22'); bg.addColorStop(1, '#021410');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

    const ex = W * 0.215, ey = H * 0.42;
    const gx = p.gx * 22, gy = p.gy * 14;
    const glow = '#6dffd2';
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';

    const eye = (cx, side) => {
      const x = cx + gx, y = ey + gy;
      ctx.save();
      ctx.shadowColor = glow; ctx.shadowBlur = 34;
      if (p.expr === 'happy') {
        ctx.strokeStyle = '#c8ffee'; ctx.lineWidth = 19;
        ctx.beginPath(); ctx.arc(x, y + 26, 44, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
      } else {
        let rx = 40, ry = 56;
        if (p.expr === 'think') { ry = 30; rx = 42; }
        if (p.expr === 'surprise') { rx = 50; ry = 62; }
        ry *= 1 - p.blink * 0.93;
        const g = ctx.createLinearGradient(0, y - ry, 0, y + ry);
        g.addColorStop(0, '#e6fff6'); g.addColorStop(0.55, '#8bffdc'); g.addColorStop(1, '#3fe0b0');
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(x, y, rx, Math.max(ry, 3), 0, 0, Math.PI * 2); ctx.fill();
        ctx.shadowBlur = 0;
        if (p.blink < 0.5) {
          ctx.fillStyle = 'rgba(255,255,255,.9)';
          ctx.beginPath(); ctx.ellipse(x - rx * 0.28, y - ry * 0.38, rx * 0.2, ry * 0.16, -0.5, 0, Math.PI * 2); ctx.fill();
        }
      }
      ctx.restore();
    };
    eye(W / 2 - ex, -1); eye(W / 2 + ex, 1);

    // وجنتان دافئتان بلون الذهب
    ctx.save();
    ctx.fillStyle = 'rgba(215,154,85,.34)';
    [W / 2 - ex - 10, W / 2 + ex + 10].forEach((cx) => { ctx.beginPath(); ctx.ellipse(cx + gx * 0.4, H * 0.64, 30, 14, 0, 0, Math.PI * 2); ctx.fill(); });
    ctx.restore();

    // الفم
    ctx.save();
    ctx.shadowColor = '#ffcf8a'; ctx.shadowBlur = 18;
    const mx = W / 2 + gx * 0.5, my = H * 0.7 + gy * 0.4;
    if (p.expr === 'think') {
      ctx.fillStyle = '#ffdca3';
      for (let i = 0; i < 3; i++) {
        const a = 0.5 + 0.5 * Math.sin(p.tick * 0.5 - i * 0.9);
        ctx.globalAlpha = 0.35 + 0.65 * a;
        ctx.beginPath(); ctx.arc(mx - 34 + i * 34, my, 9 + a * 3, 0, Math.PI * 2); ctx.fill();
      }
    } else if (p.mouth > 0.04 || p.expr === 'surprise') {
      const open = p.expr === 'surprise' ? 0.8 : p.mouth;
      const rw = 30 + open * 14, rh = 6 + open * 26;
      ctx.fillStyle = '#ffdca3';
      ctx.beginPath(); ctx.ellipse(mx, my, rw, rh, 0, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = '#7a2e1d';
      ctx.beginPath(); ctx.ellipse(mx, my + rh * 0.25, rw * 0.62, rh * 0.55, 0, 0, Math.PI * 2); ctx.fill();
    } else {
      ctx.strokeStyle = '#ffdca3'; ctx.lineWidth = 11;
      ctx.beginPath(); ctx.arc(mx, my - 22, 46, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke();
    }
    ctx.restore();

    // خطوط شاشة خفيفة لإحساس تقني
    ctx.fillStyle = 'rgba(0,0,0,.10)';
    for (let y = 0; y < H; y += 4) ctx.fillRect(0, y, W, 1);
    tex.needsUpdate = true;
  }
  return { tex, draw };
}

/* ───────── لوحة الصدر: شعار مسار الحقيقي على لوحة خضراء ───────── */
function makeChestTexture(logoUrl, onLoad) {
  const S = 256;
  const canvas = document.createElement('canvas');
  canvas.width = S; canvas.height = S;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  const paint = (img) => {
    const g = ctx.createRadialGradient(S / 2, S * 0.42, 8, S / 2, S / 2, S * 0.62);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.7, '#f3efe6'); g.addColorStop(1, '#d9d2c2');
    ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
    if (img) {
      const w = S * 0.86, h = w * (img.naturalHeight / img.naturalWidth);
      ctx.drawImage(img, (S - w) / 2, (S - h) / 2 + 2, w, h);
    }
    tex.needsUpdate = true;
  };
  paint(null);
  if (logoUrl) {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => { paint(img); if (onLoad) onLoad(); };
    img.onerror = () => { if (onLoad) onLoad(); };
    img.src = logoUrl;
  }
  return tex;
}

function glowTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,236,190,1)'); g.addColorStop(0.35, 'rgba(255,196,120,.55)'); g.addColorStop(1, 'rgba(255,180,90,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ───────── المجسّم ───────── */
function create(container, opts) {
  opts = opts || {};
  const reduced = !!opts.reducedMotion;
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;
  renderer.setClearColor(0x000000, 0);
  const canvas = renderer.domElement;
  canvas.className = 'mb-canvas';
  canvas.setAttribute('aria-hidden', 'true');
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(27, 1, 0.1, 60);
  camera.position.set(0, -0.02, 8.9);
  camera.lookAt(0, -0.02, 0);

  // إضاءة: مفتاح دافئ + حافة باردة من الخلف + ضوء ذهبي من أسفل (من الدافع)
  scene.add(new THREE.HemisphereLight(0xeaf7f2, 0x174d43, 0.55));
  const key = new THREE.DirectionalLight(0xfff1de, 2.4); key.position.set(3.2, 4.5, 6); scene.add(key);
  const rim = new THREE.DirectionalLight(0x9ff5dc, 2.0); rim.position.set(-4.5, 2.5, -3.5); scene.add(rim);
  const under = new THREE.PointLight(0xffb866, 7, 5, 2); under.position.set(0, -1.9, 0.6); scene.add(under);

  // خامات
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xf8f5ef, roughness: 0.3, metalness: 0.04, clearcoat: 1, clearcoatRoughness: 0.1, envMapIntensity: 1.05 });
  const green = new THREE.MeshStandardMaterial({ color: 0x1b7160, metalness: 0.55, roughness: 0.3, envMapIntensity: 1.1 });
  const deep = new THREE.MeshStandardMaterial({ color: 0x0f3f35, metalness: 0.6, roughness: 0.34, envMapIntensity: 1.0 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xd9a05a, metalness: 1, roughness: 0.26, envMapIntensity: 1.3 });
  const goldGlow = new THREE.MeshStandardMaterial({ color: 0xffc778, metalness: 0.6, roughness: 0.25, emissive: 0xffa94d, emissiveIntensity: 1.1 });

  const rig = new THREE.Group(); scene.add(rig);
  const mesh = (geo, mat, parent) => { const m = new THREE.Mesh(geo, mat); (parent || rig).add(m); return m; };

  // الجسم (بيضوي)
  const body = mesh(new THREE.SphereGeometry(0.56, 56, 40), shell); body.scale.set(1, 1.16, 0.94); body.position.set(0, -0.78, 0);
  const waist = mesh(new THREE.TorusGeometry(0.46, 0.05, 20, 72), deep); waist.rotation.x = Math.PI / 2; waist.position.set(0, -1.3, 0);
  waist.scale.set(1, 0.9, 1);
  const neck = mesh(new THREE.TorusGeometry(0.4, 0.05, 20, 64), deep); neck.rotation.x = Math.PI / 2; neck.position.set(0, -0.2, 0);

  // لوحة الصدر بشعار مسار
  const chestTex = makeChestTexture(opts.logoUrl, () => {
    renderer.render(scene, camera);
    if (opts.manual && !S.ready) {
      S.ready = true;
      if (opts.onReady) opts.onReady();
    }
  });
  const chest = mesh(new THREE.CircleGeometry(0.235, 64), new THREE.MeshStandardMaterial({ map: chestTex, emissiveMap: chestTex, emissive: 0xffffff, emissiveIntensity: 0.35, roughness: 0.4, metalness: 0.05 }));
  chest.position.set(0, -0.8, 0.556);
  const chestBack = mesh(new THREE.CylinderGeometry(0.27, 0.3, 0.08, 56), deep); chestBack.rotation.x = Math.PI / 2; chestBack.position.set(0, -0.8, 0.5);
  const chestRim = mesh(new THREE.TorusGeometry(0.248, 0.026, 20, 64), gold); chestRim.position.set(0, -0.8, 0.56);

  // قاعدة الدافع + توهج
  const thruster = mesh(new THREE.CylinderGeometry(0.27, 0.19, 0.16, 40), deep); thruster.position.set(0, -1.46, 0);
  const thrusterRing = mesh(new THREE.TorusGeometry(0.2, 0.022, 14, 48), gold); thrusterRing.rotation.x = Math.PI / 2; thrusterRing.position.set(0, -1.54, 0);
  const glowMat = new THREE.SpriteMaterial({ map: glowTexture(), color: 0xff8a3a, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.8 });
  const glow = new THREE.Sprite(glowMat); glow.scale.set(1.05, 1.05, 1); glow.position.set(0, -1.72, 0.05); rig.add(glow);

  // الرأس
  const head = new THREE.Group(); head.position.set(0, 0.62, 0); rig.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.82, 64, 48), shell, head); skull.scale.set(1.12, 0.86, 0.98);
  // الشاشة (واجهة زجاجية مضيئة)
  const face = makeFace();
  const visorGeo = new THREE.SphereGeometry(0.74, 64, 48);
  const pos = visorGeo.attributes.position, uv = visorGeo.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / 0.74 * 0.5 + 0.5, pos.getY(i) / 0.74 * 0.5 + 0.5);
  const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x03100d, roughness: 0.08, metalness: 0.25, clearcoat: 1, clearcoatRoughness: 0.04, emissive: 0xffffff, emissiveMap: face.tex, emissiveIntensity: 1.5, envMapIntensity: 1.25 });
  const visor = mesh(visorGeo, visorMat, head); visor.scale.set(1.06, 0.78, 0.62); visor.position.set(0, 0.02, 0.4);
  // سماعات جانبية
  [-1, 1].forEach((s) => {
    const ear = mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.16, 44), green, head); ear.rotation.z = Math.PI / 2; ear.position.set(s * 0.95, -0.02, 0);
    const er = mesh(new THREE.TorusGeometry(0.2, 0.022, 16, 48), gold, head); er.rotation.y = Math.PI / 2; er.position.set(s * 1.035, -0.02, 0);
    const cap = mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.05, 36), shell, head); cap.rotation.z = Math.PI / 2; cap.position.set(s * 1.05, -0.02, 0);
  });
  // الهوائي
  const ant = new THREE.Group(); ant.position.set(0, 0.68, 0); head.add(ant);
  mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.4, 16), deep, ant).position.set(0, 0.2, 0);
  const antBall = mesh(new THREE.SphereGeometry(0.085, 28, 20), goldGlow, ant); antBall.position.set(0, 0.46, 0);
  const antGlow = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTexture(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.7 }));
  antGlow.scale.set(0.55, 0.55, 1); antGlow.position.set(0, 0.46, 0); ant.add(antGlow);

  // الذراعان
  function makeArm(side) {
    const pivot = new THREE.Group(); pivot.position.set(side * 0.72, -0.56, 0.06); rig.add(pivot);
    mesh(new THREE.SphereGeometry(0.115, 24, 18), green, pivot);
    const arm = new THREE.Group(); pivot.add(arm);
    const cap = mesh(new THREE.CapsuleGeometry(0.085, 0.26, 10, 20), green, arm); cap.position.set(0, -0.2, 0);
    const hand = mesh(new THREE.SphereGeometry(0.15, 28, 22), shell, arm); hand.position.set(0, -0.5, 0.01); hand.scale.set(1, 1.05, 0.9);
    pivot.rotation.z = side * 0.28;
    return pivot;
  }
  const armL = makeArm(-1), armR = makeArm(1);

  /* ───────── الحالة والحركة ───────── */
  const S = {
    look: { x: 0, y: 0, tx: 0, ty: 0 },
    vel: { x: 0, y: 0, tx: 0, ty: 0 },
    expr: 'idle', exprUntil: 0,
    waveUntil: 0, speakUntil: 0, mouth: 0,
    blink: 0, nextBlink: 1.5, blinkStart: -1,
    paused: false, ready: false,
    antA: 0, antV: 0, lastVx: 0,
  };
  const clock = new THREE.Clock();
  let elapsed = 0, raf = 0, tick = 0;

  function resize() {
    const w = Math.max(40, container.clientWidth), h = Math.max(40, container.clientHeight);
    renderer.setSize(w, h, false);
    canvas.style.width = '100%'; canvas.style.height = '100%';
    camera.aspect = w / h;
    // الروبوت كله يبقى داخل الإطار مهما كانت النسبة
    const baseDist = 8.9 / Math.min(1, camera.aspect * 1.05);
    camera.position.z = baseDist;
    camera.updateProjectionMatrix();
  }
  const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
  if (ro) ro.observe(container); else window.addEventListener('resize', resize);
  resize();

  function frame(renderNow = true) {
    if (!opts.manual) raf = requestAnimationFrame(frame);
    if (S.paused || (!opts.manual && document.hidden)) { if (!opts.manual) clock.getDelta(); return; }
    const dt = opts.manual ? (opts.frameDuration || 1 / 30) : Math.min(0.05, clock.getDelta());
    elapsed += dt; tick += dt * 60;
    const t = elapsed, amp = reduced ? 0.25 : 1;

    // التقاط المؤشر والسرعة بنعومة
    S.look.x = damp(S.look.x, S.look.tx, 7, dt); S.look.y = damp(S.look.y, S.look.ty, 7, dt);
    S.vel.x = damp(S.vel.x, S.vel.tx, 4, dt); S.vel.y = damp(S.vel.y, S.vel.ty, 4, dt);

    // الطفو والميلان أثناء الطيران
    rig.position.y = Math.sin(t * 1.7) * 0.07 * amp;
    rig.rotation.z = -S.vel.x * 0.24 + Math.sin(t * 0.9) * 0.025 * amp;
    rig.rotation.x = S.vel.y * 0.2;
    rig.rotation.y = S.vel.x * 0.32 + S.look.x * 0.12;

    // الرأس يتابع المؤشر
    head.rotation.y = damp(head.rotation.y, S.look.x * 0.5, 9, dt);
    head.rotation.x = damp(head.rotation.x, S.look.y * 0.24, 9, dt);
    head.rotation.z = Math.sin(t * 1.1) * 0.02 * amp;

    // الهوائي: نابض يتأثر بتسارع الحركة
    const ax = S.vel.x - S.lastVx; S.lastVx = S.vel.x;
    S.antV += (-S.antA * 60 - S.antV * 5 + ax * 90) * dt; S.antA += S.antV * dt;
    ant.rotation.z = clamp(S.antA, -0.7, 0.7) + Math.sin(t * 2.2) * 0.04 * amp;

    // الذراعان: تأرجح خفيف + تلويح
    armL.rotation.z = -0.28 - Math.sin(t * 1.5 + 1) * 0.06 * amp;
    const waving = t < S.waveUntil;
    const wTarget = waving ? 2.35 + Math.sin(t * 13) * 0.28 : 0.28 + Math.sin(t * 1.5) * 0.06 * amp;
    armR.rotation.z = damp(armR.rotation.z, wTarget, waving ? 14 : 8, dt);
    armR.rotation.x = damp(armR.rotation.x, 0, 8, dt);

    // توهج الدافع والهوائي
    const pulse = 1 + Math.sin(t * 7) * 0.1 + Math.abs(S.vel.x) * 0.25 + Math.abs(S.vel.y) * 0.25;
    glow.scale.set(1.05 * pulse, 1.15 * pulse, 1); glowMat.opacity = 0.62 + Math.sin(t * 7) * 0.1;
    under.intensity = 6 + Math.sin(t * 7) * 1.4;
    antGlow.material.opacity = 0.55 + Math.sin(t * 3.1) * 0.25;

    // الرمش
    if (S.blinkStart < 0 && t > S.nextBlink) S.blinkStart = t;
    if (S.blinkStart >= 0) {
      const k = (t - S.blinkStart) / 0.16;
      S.blink = k >= 1 ? 0 : Math.sin(k * Math.PI);
      if (k >= 1) { S.blinkStart = -1; S.nextBlink = t + 3.2; }
    }
    // التعبير والفم
    if (S.exprUntil && t > S.exprUntil) { S.expr = 'idle'; S.exprUntil = 0; }
    const speaking = t < S.speakUntil;
    const mTarget = speaking ? 0.3 + 0.7 * Math.abs(Math.sin(t * 12.5) * Math.sin(t * 5.3 + 1)) : 0;
    S.mouth = damp(S.mouth, mTarget, 22, dt);
    face.draw({ expr: S.expr, blink: S.blink, gx: S.look.x, gy: S.look.y, mouth: S.mouth, tick: Math.floor(tick / 3) });

    if (renderNow) renderer.render(scene, camera);
    if (!S.ready && !opts.manual) { S.ready = true; if (opts.onReady) opts.onReady(); }
  }
  if (opts.manual) {
    face.draw({ expr: S.expr, blink: S.blink, gx: S.look.x, gy: S.look.y, mouth: S.mouth, tick: 0 });
    renderer.render(scene, camera);
    if (!opts.logoUrl) {
      S.ready = true;
      if (opts.onReady) opts.onReady();
    }
  } else {
    frame();
  }

  const api = {
    canvas,
    step(renderNow = true) { if (opts.manual) frame(renderNow); },
    render() { renderer.render(scene, camera); },
    setLook(x, y) { S.look.tx = clamp(x, -1, 1); S.look.ty = clamp(y, -1, 1); },
    setVelocity(vx, vy) { S.vel.tx = clamp(vx / 520, -1, 1); S.vel.ty = clamp(vy / 520, -1, 1); },
    setExpression(name, ms) { S.expr = name || 'idle'; S.exprUntil = ms ? elapsed + ms / 1000 : 0; },
    wave(ms) { S.waveUntil = elapsed + (ms || 1800) / 1000; },
    speak(ms) { S.speakUntil = elapsed + (ms || 1500) / 1000; },
    pause() { S.paused = true; },
    resume() { S.paused = false; },
    /* لقطة للرأس (للصورة الرمزية في رأس نافذة المحادثة) */
    snapshot() {
      try {
        const keep = [camera.position.x, camera.position.y, camera.position.z, camera.fov];
        camera.fov = 22; camera.position.set(0, 0.68, 7.4); camera.lookAt(0, 0.62, 0); camera.updateProjectionMatrix();
        const kl = [S.look.x, S.look.y, head.rotation.y, head.rotation.x];
        head.rotation.set(0, 0, 0);
        renderer.render(scene, camera);
        const url = canvas.toDataURL('image/png');
        camera.position.set(keep[0], keep[1], keep[2]); camera.fov = keep[3]; camera.lookAt(0, -0.02, 0); camera.updateProjectionMatrix();
        head.rotation.y = kl[2]; head.rotation.x = kl[3];
        renderer.render(scene, camera);
        return url;
      } catch (e) { return ''; }
    },
    destroy() {
      cancelAnimationFrame(raf);
      if (ro) ro.disconnect(); else window.removeEventListener('resize', resize);
      scene.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
      renderer.dispose(); pmrem.dispose();
      if (canvas.parentNode) canvas.parentNode.removeChild(canvas);
    },
  };
  return api;
}

export const MasarRobot3D = { create, supported };
