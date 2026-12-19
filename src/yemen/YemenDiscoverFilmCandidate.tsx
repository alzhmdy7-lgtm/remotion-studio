import React, {useEffect, useMemo, useRef, useState} from 'react';
import {
  AbsoluteFill,
  Easing,
  interpolate,
  useCurrentFrame,
  useVideoConfig,
  delayRender,
  continueRender,
  cancelRender,
} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

type SceneId = 'map' | 'highlands' | 'shibam' | 'socotra' | 'end';
type SceneWorld = {
  group: THREE.Group;
  cameraFrom: THREE.Vector3;
  cameraTo: THREE.Vector3;
  targetFrom: THREE.Vector3;
  targetTo: THREE.Vector3;
};

const GOLD = '#d9b875';
const NIGHT = '#0f1916';

const ease = (v: number) =>
  Easing.bezier(0.22, 0.75, 0.18, 1)(THREE.MathUtils.clamp(v, 0, 1));
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const seeded = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const sceneInfo: Record<
  SceneId,
  {title: string; subtitle: string; eyebrow: string}
> = {
  map: {
    title: 'اليمن',
    subtitle: 'أرضٌ تختصر حكايات التاريخ والطبيعة',
    eyebrow: 'اكتشف اليمن',
  },
  highlands: {
    title: 'جبال اليمن',
    subtitle: 'مدرّجات خضراء تعانق قمم السحاب',
    eyebrow: 'من أعالي الجبال',
  },
  shibam: {
    title: 'شبام حضرموت',
    subtitle: 'مدينة الطين التي ارتفعت نحو السماء',
    eyebrow: 'عمارة من ذاكرة المكان',
  },
  socotra: {
    title: 'سقطرى',
    subtitle: 'عالمٌ طبيعيّ لا يشبه أي مكان آخر',
    eyebrow: 'جزيرة العجائب',
  },
  end: {
    title: 'اليمن',
    subtitle: 'مسار… اكتشف اليمن، حكايةً بعد حكاية',
    eyebrow: 'اكتشف أكثر',
  },
};

function highlandHeight(x: number, z: number) {
  const ridge =
    Math.sin(x * 0.12 + Math.sin(z * 0.07) * 1.8) * Math.cos(z * 0.095);
  const secondary = Math.sin(x * 0.25 + z * 0.12) * Math.cos(z * 0.19);
  const massif = 5.8 * Math.exp(-((x - 7) ** 2 / 520 + (z + 8) ** 2 / 700));
  const shoulder =
    3.3 * Math.exp(-((x + 25) ** 2 / 250 + (z - 10) ** 2 / 900));
  const terraces = Math.abs(Math.sin((z + x * 0.16) * 0.78)) * 0.16;
  return Math.max(
    0.05,
    1.15 + massif + shoulder + Math.abs(ridge) * 5.5 + secondary * 0.85 + terraces
  );
}

function createMudbrickTextures(seedOffset = 1) {
  const size = 1024;
  const colorCanvas = document.createElement('canvas');
  colorCanvas.width = colorCanvas.height = size;
  const cCtx = colorCanvas.getContext('2d')!;

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = bumpCanvas.height = size;
  const bCtx = bumpCanvas.getContext('2d')!;

  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = roughCanvas.height = size;
  const rCtx = roughCanvas.getContext('2d')!;

  cCtx.fillStyle = '#a86e42';
  cCtx.fillRect(0, 0, size, size);
  bCtx.fillStyle = '#808080';
  bCtx.fillRect(0, 0, size, size);
  rCtx.fillStyle = '#dcdcdc';
  rCtx.fillRect(0, 0, size, size);

  for (let i = 0; i < 180; i++) {
    const x = seeded(i * 11 + seedOffset) * size;
    const w = 2 + seeded(i * 17 + seedOffset) * 12;
    const grad = cCtx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, 'rgba(48, 30, 18, 0.28)');
    grad.addColorStop(0.5, 'rgba(96, 65, 41, 0.10)');
    grad.addColorStop(1, 'rgba(34, 21, 13, 0.30)');
    cCtx.fillStyle = grad;
    cCtx.fillRect(x, 0, w, size);
  }

  const rows = 48,
    cols = 18;
  const rowH = size / rows,
    colW = size / cols;
  for (let r = 0; r < rows; r++) {
    const shift = (r % 2) * (colW * 0.5);
    for (let c = -1; c <= cols; c++) {
      const n = seeded(r * 73 + c * 19 + seedOffset * 101);
      const x = c * colW + shift,
        y = r * rowH;
      cCtx.fillStyle = `rgb(${Math.round(162 + (n - 0.5) * 38)},${Math.round(106 + (n - 0.5) * 28)},${Math.round(64 + (n - 0.5) * 22)})`;
      cCtx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);

      const bv = Math.round(135 + (n - 0.5) * 95);
      bCtx.fillStyle = `rgb(${bv},${bv},${bv})`;
      bCtx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);

      const rv = Math.round(215 + (n - 0.5) * 35);
      rCtx.fillStyle = `rgb(${rv},${rv},${rv})`;
      rCtx.fillRect(x + 1.5, y + 1.5, colW - 3, rowH - 3);
    }
    bCtx.fillStyle = '#2d2d2d';
    bCtx.fillRect(0, r * rowH, size, 2);
    cCtx.fillStyle = 'rgba(55, 35, 22, 0.42)';
    cCtx.fillRect(0, r * rowH, size, 1.5);
  }

  for (let i = 0; i < 8000; i++) {
    const x = seeded(i * 3.1 + seedOffset) * size;
    const y = seeded(i * 7.7 + seedOffset) * size;
    cCtx.fillStyle =
      seeded(i * 13.3 + seedOffset) > 0.5
        ? 'rgba(235, 205, 165, 0.08)'
        : 'rgba(30, 18, 12, 0.11)';
    cCtx.fillRect(x, y, 2, 2);
  }

  const configure = (canvas: HTMLCanvasElement, isColor: boolean) => {
    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(1.6, 3.6);
    tex.anisotropy = 8;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  };

  return {
    map: configure(colorCanvas, true),
    bumpMap: configure(bumpCanvas, false),
    roughnessMap: configure(roughCanvas, false),
  };
}

function mat(
  color: string,
  roughness = 0.92,
  metalness = 0,
  extra: THREE.MeshStandardMaterialParameters = {}
) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness,
    metalness,
    ...extra,
  });
}

function roundedBox(
  group: THREE.Group,
  size: [number, number, number],
  position: [number, number, number],
  material: THREE.Material,
  radius = 0.06,
  cast = true
) {
  const [w, h, d] = size;
  const r = Math.min(radius, w * 0.2, h * 0.2, d * 0.2);
  const geo = new RoundedBoxGeometry(w, h, d, 3, r);
  const m = new THREE.Mesh(geo, material);
  m.position.set(...position);
  m.castShadow = cast;
  m.receiveShadow = true;
  group.add(m);
  return m;
}

function addRidge(geometry: THREE.BufferGeometry, palette: string[]) {
  const p = geometry.getAttribute('position') as THREE.BufferAttribute;
  const colors: number[] = [];
  const c = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    const h = p.getY(i);
    const slope = clamp((h - 0.1) / 8, 0, 1);
    c.set(palette[0]).lerp(new THREE.Color(palette[1]), slope);
    if (h > 5.2)
      c.lerp(new THREE.Color(palette[2]), clamp((h - 5.2) / 4, 0, 0.75));
    colors.push(c.r, c.g, c.b);
  }
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
}

function makeHighlandTerrain() {
  const n = 190,
    size = 100,
    positions: number[] = [],
    indices: number[] = [];
  for (let iz = 0; iz <= n; iz++) {
    for (let ix = 0; ix <= n; ix++) {
      const x = (ix / n - 0.5) * size,
        z = (iz / n - 0.5) * size;
      const y = highlandHeight(x, z);
      positions.push(x, y, z);
      if (ix < n && iz < n) {
        const a = iz * (n + 1) + ix,
          b = a + 1,
          c = a + n + 1,
          d = c + 1;
        indices.push(a, c, b, b, c, d);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  addRidge(g, ['#243e2a', '#718b51', '#b4a17b']);
  const mesh = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({vertexColors: true, roughness: 0.96})
  );
  mesh.receiveShadow = true;
  return mesh;
}

function addTerraceBands(group: THREE.Group) {
  const stone = mat('#a99a72', 0.95);
  const cropMat = mat('#5c7c43', 0.92);
  const rockMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (let row = 0; row < 22; row++) {
    const z = -26 + row * 2.5;
    const segments = 14;
    for (let s = 0; s < segments; s++) {
      const x = -28 + s * 4.2 + (seeded(row * 31 + s) - 0.5) * 0.8;
      const y = highlandHeight(x, z);
      if (y > 9.2) continue;
      roundedBox(
        group,
        [4.1, 0.42, 0.36],
        [x, y - 0.12, z],
        stone,
        0.04,
        false
      );
      roundedBox(
        group,
        [3.8, 0.12, 0.95],
        [x, y + 0.04, z - 0.55],
        cropMat,
        0.03,
        false
      );

      for (let k = 0; k < 2; k++) {
        dummy.position.set(
          x + (seeded(row * 90 + s * 7 + k) - 0.5) * 3.4,
          y + 0.08,
          z + 0.25 + seeded(row * 13 + k) * 0.4
        );
        dummy.rotation.set(
          seeded(k) * 0.6,
          seeded(s + k) * Math.PI,
          seeded(row) * 0.4
        );
        const sc = 0.18 + seeded(row * 5 + s + k) * 0.25;
        dummy.scale.set(sc * 1.4, sc * 0.75, sc);
        dummy.updateMatrix();
        rockMatrices.push(dummy.matrix.clone());
      }
    }
  }

  const rockInst = new THREE.InstancedMesh(
    new THREE.DodecahedronGeometry(1, 0),
    mat('#8d8167', 0.96),
    rockMatrices.length
  );
  rockMatrices.forEach((m, idx) => rockInst.setMatrixAt(idx, m));
  rockInst.instanceMatrix.needsUpdate = true;
  group.add(rockInst);
}

function makeMapShape() {
  const pts: [number, number][] = [
    [-17.2, -4.6],
    [-15.8, -8.8],
    [-13.4, -11.5],
    [-9.8, -13.2],
    [-5.5, -13.9],
    [-1.2, -12.6],
    [3.4, -11.4],
    [8.2, -9.8],
    [12.6, -7.2],
    [16.2, -3.5],
    [17.1, 0.6],
    [15.4, 4.4],
    [12.1, 7.1],
    [8.3, 10.2],
    [4.1, 11.8],
    [-0.6, 11.4],
    [-5.2, 9.8],
    [-9.9, 8.1],
    [-13.8, 5.2],
    [-16.4, 1.8],
  ];
  const shape = new THREE.Shape();
  shape.moveTo(pts[0][0], pts[0][1]);
  pts.slice(1).forEach(([x, y]) => shape.lineTo(x, y));
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, {
    depth: 1.45,
    bevelEnabled: true,
    bevelSegments: 5,
    steps: 2,
    bevelSize: 0.32,
    bevelThickness: 0.28,
    curveSegments: 6,
  });
}

function addMapScene(group: THREE.Group) {
  roundedBox(
    group,
    [42, 0.8, 34],
    [0, -0.45, 0],
    mat('#17251e', 0.65, 0.25),
    0.12
  );
  const geo = makeMapShape();
  const land = new THREE.Mesh(geo, mat('#286c4e', 0.52, 0.1));
  land.rotation.x = -Math.PI / 2;
  land.position.set(0, 0.35, 0);
  land.castShadow = true;
  land.receiveShadow = true;
  group.add(land);

  const edge = new THREE.LineSegments(
    new THREE.EdgesGeometry(geo),
    new THREE.LineBasicMaterial({color: GOLD, transparent: true, opacity: 0.95})
  );
  edge.rotation.x = -Math.PI / 2;
  edge.position.set(0, 0.38, 0);
  group.add(edge);

  const pin = new THREE.Group();
  pin.position.set(-1, 1.5, -1);
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.055, 0.08, 1.3, 12),
    mat(GOLD, 0.35, 0.4)
  );
  stem.position.y = 0.55;
  pin.add(stem);
  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 24, 16),
    new THREE.MeshBasicMaterial({color: '#fff0c7'})
  );
  head.position.y = 1.28;
  pin.add(head);
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.68, 0.025, 8, 64),
    new THREE.MeshBasicMaterial({color: GOLD, transparent: true, opacity: 0.85})
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.08;
  pin.add(ring);
  group.add(pin);
}

function addShibam(group: THREE.Group) {
  const texA = createMudbrickTextures(1);
  const texB = createMudbrickTextures(7);

  const mudMats = [
    mat('#b77b4c', 0.94, 0, {
      map: texA.map,
      bumpMap: texA.bumpMap,
      bumpScale: 0.11,
      roughnessMap: texA.roughnessMap,
    }),
    mat('#c58b59', 0.93, 0, {
      map: texB.map,
      bumpMap: texB.bumpMap,
      bumpScale: 0.1,
      roughnessMap: texB.roughnessMap,
    }),
    mat('#9f6840', 0.95, 0, {
      map: texA.map,
      bumpMap: texA.bumpMap,
      bumpScale: 0.12,
      roughnessMap: texA.roughnessMap,
    }),
    mat('#cca06c', 0.91, 0, {
      map: texB.map,
      bumpMap: texB.bumpMap,
      bumpScale: 0.09,
      roughnessMap: texB.roughnessMap,
    }),
  ];

  const limeMat = mat('#e5d8c2', 0.87);
  const plinthMat = mat('#6b4832', 0.96, 0, {
    map: texA.map,
    bumpMap: texA.bumpMap,
    bumpScale: 0.13,
  });

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(130, 100, 32, 24),
    mat('#b79b72', 0.97)
  );
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -0.05;
  floor.receiveShadow = true;
  group.add(floor);

  for (const side of [-1, 1]) {
    const ridge = new THREE.Mesh(
      new THREE.ConeGeometry(28, 18, 7, 5),
      mat('#856549', 0.98)
    );
    ridge.position.set(side * 27, 7.2, -4);
    ridge.scale.set(1.25, 1, 0.9);
    ridge.rotation.z = side * 0.12;
    ridge.receiveShadow = true;
    group.add(ridge);
  }

  const windowMatrices: THREE.Matrix4[] = [];
  const frameMatrices: THREE.Matrix4[] = [];
  const lintelMatrices: THREE.Matrix4[] = [];
  const doorMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (let i = 0; i < 68; i++) {
    const col = i % 10;
    const row = Math.floor(i / 10);
    const x = (col - 4.5) * 3.15 + (seeded(i + 4) - 0.5) * 0.85;
    const z = (row - 3) * 3.0 + (seeded(i + 81) - 0.5) * 0.78;

    const totalH = 5.4 + seeded(i + 120) * 8.6;
    const baseW = 1.56 + seeded(i + 200) * 0.52;
    const baseD = 1.6 + seeded(i + 300) * 0.48;

    const towerGroup = new THREE.Group();
    towerGroup.position.set(x, 0, z);
    const yaw = (seeded(i + 505) - 0.5) * 0.08;
    towerGroup.rotation.y = yaw;

    const wallMat = mudMats[i % mudMats.length];

    const plinthH = 0.7;
    roundedBox(
      towerGroup,
      [baseW + 0.16, plinthH, baseD + 0.16],
      [0, plinthH / 2, 0],
      plinthMat,
      0.08
    );

    dummy.position.set(x, 0.55, z + baseD / 2 + 0.06);
    dummy.rotation.set(0, yaw, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    doorMatrices.push(dummy.matrix.clone());

    const tiers = 3;
    let currentY = plinthH;
    for (let t = 0; t < tiers; t++) {
      const frac = t === 0 ? 0.44 : t === 1 ? 0.34 : 0.22;
      const tierH = (totalH - plinthH) * frac;
      const shrink = 1 - t * 0.095;
      const w = baseW * shrink;
      const d = baseD * shrink;

      roundedBox(
        towerGroup,
        [w, tierH, d],
        [0, currentY + tierH / 2, 0],
        wallMat,
        0.07
      );

      if (t > 0) {
        roundedBox(
          towerGroup,
          [w + 0.18, 0.13, d + 0.18],
          [0, currentY, 0],
          limeMat,
          0.03,
          false
        );
      }

      const floorsInTier = Math.max(1, Math.floor(tierH / 1.55));
      for (let f = 0; f < floorsInTier; f++) {
        const wy = currentY + (f + 0.55) * (tierH / floorsInTier);
        for (const side of [-1, 1]) {
          dummy.position.set(x + side * (w * 0.24), wy, z + d / 2 + 0.02);
          dummy.rotation.set(0, yaw, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          windowMatrices.push(dummy.matrix.clone());

          dummy.position.set(x + side * (w * 0.24), wy, z + d / 2 + 0.045);
          dummy.scale.set(1.18, 1.14, 0.6);
          dummy.updateMatrix();
          frameMatrices.push(dummy.matrix.clone());

          dummy.position.set(x + side * (w * 0.24), wy + 0.25, z + d / 2 + 0.07);
          dummy.scale.set(1.3, 0.24, 1.4);
          dummy.updateMatrix();
          lintelMatrices.push(dummy.matrix.clone());

          dummy.position.set(x + w / 2 + 0.02, wy, z + side * (d * 0.24));
          dummy.rotation.set(0, yaw + Math.PI / 2, 0);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          windowMatrices.push(dummy.matrix.clone());

          dummy.position.set(x + w / 2 + 0.045, wy, z + side * (d * 0.24));
          dummy.scale.set(1.18, 1.14, 0.6);
          dummy.updateMatrix();
          frameMatrices.push(dummy.matrix.clone());

          dummy.position.set(x + w / 2 + 0.07, wy + 0.25, z + side * (d * 0.24));
          dummy.scale.set(1.3, 0.24, 1.4);
          dummy.updateMatrix();
          lintelMatrices.push(dummy.matrix.clone());
        }
      }

      currentY += tierH;
    }

    const topW = baseW * 0.81;
    const topD = baseD * 0.81;
    roundedBox(
      towerGroup,
      [topW + 0.16, 0.44, topD + 0.16],
      [0, currentY + 0.22, 0],
      limeMat,
      0.04
    );
    roundedBox(
      towerGroup,
      [topW * 0.52, 0.72, topD * 0.48],
      [-topW * 0.12, currentY + 0.78, -topD * 0.1],
      wallMat,
      0.05,
      false
    );
    roundedBox(
      towerGroup,
      [0.12, 0.1, 0.54],
      [topW * 0.22, currentY + 0.15, topD / 2 + 0.25],
      mat('#3c291d', 0.9),
      0.02,
      false
    );

    group.add(towerGroup);
  }

  const winInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.22, 0.36, 0.05),
    mat('#19120f', 0.28, 0.12),
    windowMatrices.length
  );
  windowMatrices.forEach((m, idx) => winInst.setMatrixAt(idx, m));
  winInst.instanceMatrix.needsUpdate = true;
  group.add(winInst);

  const frameInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.27, 0.41, 0.03),
    limeMat,
    frameMatrices.length
  );
  frameMatrices.forEach((m, idx) => frameInst.setMatrixAt(idx, m));
  frameInst.instanceMatrix.needsUpdate = true;
  group.add(frameInst);

  const lintelInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.32, 0.07, 0.08),
    mat('#4e3524', 0.9),
    lintelMatrices.length
  );
  lintelMatrices.forEach((m, idx) => lintelInst.setMatrixAt(idx, m));
  lintelInst.instanceMatrix.needsUpdate = true;
  group.add(lintelInst);

  const doorInst = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.85, 0.1),
    mat('#3d281b', 0.92),
    doorMatrices.length
  );
  doorMatrices.forEach((m, idx) => doorInst.setMatrixAt(idx, m));
  doorInst.instanceMatrix.needsUpdate = true;
  group.add(doorInst);

  roundedBox(
    group,
    [42, 0.12, 2.5],
    [0, 0.07, 13],
    mat('#d5bb8c', 0.97),
    0.02,
    false
  );
}

function addDragonTree(
  group: THREE.Group,
  x: number,
  z: number,
  scale: number
) {
  const bark = mat('#664b32', 0.96);
  const foliageMat = mat('#3f683a', 0.86);
  const tipMat = mat('#9c5135', 0.88);
  const h = 3.1 * scale;

  const trunkCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(x, -0.1, z),
    new THREE.Vector3(x + 0.08 * scale, h * 0.45, z - 0.05 * scale),
    new THREE.Vector3(x, h, z),
  ]);
  const trunk = new THREE.Mesh(
    new THREE.TubeGeometry(trunkCurve, 10, 0.24 * scale, 9, false),
    bark
  );
  trunk.castShadow = true;
  group.add(trunk);

  for (let r = 0; r < 4; r++) {
    const a = (r * Math.PI) / 2 + 0.4;
    const rootCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, h * 0.22, z),
      new THREE.Vector3(
        x + Math.cos(a) * 0.48 * scale,
        0.15 * scale,
        z + Math.sin(a) * 0.48 * scale
      ),
      new THREE.Vector3(
        x + Math.cos(a) * 0.75 * scale,
        -0.12,
        z + Math.sin(a) * 0.75 * scale
      ),
    ]);
    const root = new THREE.Mesh(
      new THREE.TubeGeometry(rootCurve, 6, 0.09 * scale, 7, false),
      bark
    );
    group.add(root);
  }

  const canopyMatrices: THREE.Matrix4[] = [];
  const dummy = new THREE.Object3D();

  for (let b = 0; b < 7; b++) {
    const a = (b * Math.PI * 2) / 7 + (seeded(b + x) - 0.5) * 0.25;
    const dx = Math.cos(a),
      dz = Math.sin(a);
    const reach = (1.55 + seeded(b * 3 + z) * 0.45) * scale;

    const limbCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, h * 0.92, z),
      new THREE.Vector3(
        x + dx * reach * 0.55,
        h + 0.55 * scale,
        z + dz * reach * 0.55
      ),
      new THREE.Vector3(x + dx * reach, h + 0.92 * scale, z + dz * reach),
    ]);
    const limb = new THREE.Mesh(
      new THREE.TubeGeometry(limbCurve, 8, 0.09 * scale, 7, false),
      bark
    );
    limb.castShadow = true;
    group.add(limb);

    for (let k = 0; k < 5; k++) {
      const r = reach * (0.45 + k * 0.15);
      dummy.position.set(
        x + dx * r + (seeded(k * 9 + b) - 0.5) * 0.38 * scale,
        h + (0.88 + (k % 2) * 0.15) * scale,
        z + dz * r + (seeded(k * 5 + b) - 0.5) * 0.38 * scale
      );
      dummy.rotation.set(
        (seeded(k + b) - 0.5) * 0.25,
        a,
        (seeded(k * 2 + b) - 0.5) * 0.25
      );
      const s = (0.72 - k * 0.09) * scale;
      dummy.scale.set(s * 1.38, s * 0.23, s * 1.12);
      dummy.updateMatrix();
      canopyMatrices.push(dummy.matrix.clone());
    }
  }

  const canopyInst = new THREE.InstancedMesh(
    new THREE.IcosahedronGeometry(0.95, 1),
    foliageMat,
    canopyMatrices.length
  );
  canopyMatrices.forEach((m, idx) => canopyInst.setMatrixAt(idx, m));
  canopyInst.instanceMatrix.needsUpdate = true;
  canopyInst.castShadow = true;
  group.add(canopyInst);

  const crown = new THREE.Mesh(
    new THREE.SphereGeometry(0.22 * scale, 12, 10),
    tipMat
  );
  crown.position.set(x, h + 0.65 * scale, z);
  group.add(crown);
}

function addSocotra(group: THREE.Group) {
  const terrain = makeHighlandTerrain();
  terrain.scale.set(0.88, 0.25, 0.88);
  terrain.position.y = -0.2;
  group.add(terrain);

  for (let i = 0; i < 11; i++) {
    const x = (seeded(i + 600) - 0.5) * 48,
      z = (seeded(i + 630) - 0.5) * 42,
      h = 4 + seeded(i + 660) * 10;
    const rock = new THREE.Mesh(
      new THREE.ConeGeometry(2 + seeded(i + 690) * 2, h, 7, 4),
      mat('#b9a17a', 0.96)
    );
    rock.position.set(x, h * 0.35, z);
    rock.rotation.z = (seeded(i + 720) - 0.5) * 0.18;
    rock.castShadow = true;
    group.add(rock);
  }
  const positions = [
    [-15, -9, 1.15],
    [-8, -13, 0.9],
    [0, -9, 1.35],
    [9, -12, 1.05],
    [16, -5, 0.92],
    [-13, 4, 1],
    [-3, 7, 1.15],
    [8, 5, 1.2],
    [15, 10, 0.88],
    [-20, 12, 0.8],
  ];
  positions.forEach(([x, z, s]) => addDragonTree(group, x, z, s));
}

function makeStars(scene: THREE.Scene) {
  const arr: number[] = [];
  for (let i = 0; i < 800; i++) {
    arr.push(
      (seeded(i * 3) - 0.5) * 230,
      30 + seeded(i * 3 + 1) * 80,
      (seeded(i * 3 + 2) - 0.5) * 160
    );
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3));
  scene.add(
    new THREE.Points(
      g,
      new THREE.PointsMaterial({
        color: '#e9ddc4',
        size: 0.105,
        transparent: true,
        opacity: 0.55,
      })
    )
  );
}

function makeWorld() {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(NIGHT);
  scene.fog = new THREE.FogExp2(NIGHT, 0.0042);

  const camera = new THREE.PerspectiveCamera(40, 16 / 9, 0.1, 500);
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: false,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.setSize(1920, 1080, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.32;

  scene.add(new THREE.HemisphereLight('#e5e8d8', '#493c2d', 1.25));

  const sun = new THREE.DirectionalLight('#ffe2b2', 3.2);
  sun.position.set(-28, 46, 25);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.03;
  sun.shadow.camera.left = -65;
  sun.shadow.camera.right = 65;
  sun.shadow.camera.top = 65;
  sun.shadow.camera.bottom = -65;
  scene.add(sun);

  const rim = new THREE.DirectionalLight('#9ec2b2', 0.95);
  rim.position.set(35, 18, -35);
  scene.add(rim);

  makeStars(scene);

  const specs: Record<SceneId, SceneWorld> = {
    map: {
      group: new THREE.Group(),
      cameraFrom: V(0, 31, 48),
      cameraTo: V(0, 22, 35),
      targetFrom: V(0, 0, 0),
      targetTo: V(0, 0.4, 0),
    },
    highlands: {
      group: new THREE.Group(),
      cameraFrom: V(-18, 28, 40),
      cameraTo: V(12, 15, 27),
      targetFrom: V(0, 3, 0),
      targetTo: V(0, 4, -4),
    },
    shibam: {
      group: new THREE.Group(),
      cameraFrom: V(-22, 17, 36),
      cameraTo: V(10, 11, 24),
      targetFrom: V(0, 4.5, 0),
      targetTo: V(0, 5.8, 0),
    },
    socotra: {
      group: new THREE.Group(),
      cameraFrom: V(-22, 24, 42),
      cameraTo: V(12, 14, 28),
      targetFrom: V(0, 2, 0),
      targetTo: V(0, 3, 0),
    },
    end: {
      group: new THREE.Group(),
      cameraFrom: V(0, 25, 38),
      cameraTo: V(0, 20, 31),
      targetFrom: V(0, 0, 0),
      targetTo: V(0, 0.3, 0),
    },
  };

  Object.values(specs).forEach((s) => scene.add(s.group));
  addMapScene(specs.map.group);
  addTerraceBands(specs.highlands.group);
  specs.highlands.group.add(makeHighlandTerrain());
  addShibam(specs.shibam.group);
  addSocotra(specs.socotra.group);
  addMapScene(specs.end.group);

  return {scene, camera, renderer, specs, pmrem, envTex};
}

function sceneAt(frame: number): {id: SceneId; progress: number} {
  const cuts = [0, 120, 240, 360, 480, 600],
    ids: SceneId[] = ['map', 'highlands', 'shibam', 'socotra', 'end'];
  const idx = clamp(Math.floor(frame / 120), 0, 4),
    local = (frame - cuts[idx]) / 120;
  return {id: ids[idx], progress: clamp(local, 0, 1)};
}

export const YemenDiscoverFilmCandidate: React.FC = () => {
  const frame = useCurrentFrame();
  const {width, height} = useVideoConfig();
  const host = useRef<HTMLDivElement>(null);
  const world = useRef<ReturnType<typeof makeWorld> | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const handle = useMemo(
    () =>
      delayRender('Preparing Yemen Discover 3D environments', {
        timeoutInMilliseconds: 120000,
      }),
    []
  );

  useEffect(() => {
    let cancelled = false;
    try {
      const w = makeWorld();
      world.current = w;
      if (host.current) host.current.appendChild(w.renderer.domElement);
      if (!cancelled) {
        setReady(true);
        continueRender(handle);
      }
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      setError(msg);
      cancelRender(handle);
    }
    return () => {
      cancelled = true;
      const w = world.current;
      if (w) {
        w.envTex.dispose();
        w.pmrem.dispose();
        w.renderer.dispose();
        w.scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (m.geometry) m.geometry.dispose();
          if (Array.isArray(m.material))
            m.material.forEach((v) => v.dispose());
          else if (m.material) m.material.dispose();
        });
        w.renderer.domElement.remove();
        world.current = null;
      }
    };
  }, [handle]);

  useEffect(() => {
    const w = world.current;
    if (!w || !ready) return;
    const {id, progress} = sceneAt(frame);
    Object.entries(w.specs).forEach(([key, s]) => {
      s.group.visible = key === id;
    });
    const current = w.specs[id];
    const eased = ease(progress);
    const cameraPos = current.cameraFrom.clone().lerp(current.cameraTo, eased);
    const look = current.targetFrom.clone().lerp(current.targetTo, eased);

    const drift = Math.sin(progress * Math.PI) * 0.28;
    cameraPos.x += drift;
    cameraPos.y += Math.sin(progress * Math.PI) * 0.16;

    w.camera.aspect = width / height;
    w.camera.updateProjectionMatrix();
    w.camera.position.copy(cameraPos);
    w.camera.lookAt(look);

    w.renderer.setSize(width, height, false);
    w.renderer.render(w.scene, w.camera);
  }, [frame, ready, width, height]);

  const {id, progress} = sceneAt(frame);
  const info = sceneInfo[id];
  const inOut = interpolate(
    frame,
    [0, 18, 108, 132, 228, 252, 348, 372, 468, 492, 582, 599],
    [0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}
  );
  const reveal = ease(progress);

  return (
    <AbsoluteFill style={{background: NIGHT, overflow: 'hidden'}}>
      <div ref={host} style={{position: 'absolute', inset: 0}} />
      <AbsoluteFill
        style={{
          pointerEvents: 'none',
          background:
            'linear-gradient(180deg,rgba(5,15,11,.58),transparent 28%,transparent 57%,rgba(5,15,11,.82))',
        }}
      />
      <div
        style={{
          position: 'absolute',
          top: 58,
          left: 82,
          right: 82,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          opacity: 0.92,
        }}
      >
        <div
          style={{
            color: '#f4ead9',
            fontFamily: 'Arial,sans-serif',
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 6,
          }}
        >
          MASAR
        </div>
        <div style={{width: 68, height: 2, background: GOLD}} />
        <div
          style={{
            color: '#e9d9bc',
            fontFamily: 'Arial,sans-serif',
            fontSize: 15,
            letterSpacing: 2,
          }}
        >
          YEMEN · DISCOVER
        </div>
      </div>
      <div
        dir="rtl"
        lang="ar"
        style={{
          position: 'absolute',
          left: 90,
          right: 90,
          bottom: 82,
          textAlign: 'center',
          opacity: inOut,
          transform: `translateY(${(1 - reveal) * 18}px)`,
        }}
      >
        <div
          style={{
            fontFamily: 'Arial,sans-serif',
            fontSize: 23,
            color: GOLD,
            marginBottom: 13,
          }}
        >
          {info.eyebrow}
        </div>
        <div
          style={{
            fontFamily: 'Arial,sans-serif',
            fontWeight: 700,
            fontSize: 72,
            lineHeight: 1.2,
            color: '#fff8ed',
            textShadow: '0 5px 28px rgba(0,0,0,.75)',
          }}
        >
          {info.title}
        </div>
        <div
          style={{
            fontFamily: 'Arial,sans-serif',
            fontSize: 28,
            color: '#eadfc9',
            marginTop: 13,
          }}
        >
          {info.subtitle}
        </div>
        <div
          style={{
            height: 2,
            width: 145,
            background: GOLD,
            margin: '23px auto 0',
            transform: `scaleX(${reveal})`,
          }}
        />
      </div>
      <div
        style={{
          position: 'absolute',
          bottom: 23,
          right: 32,
          color: 'rgba(255,249,239,.55)',
          fontSize: 11,
          fontFamily: 'Arial',
        }}
      >
        MASAR · YEMEN
      </div>
      {!ready && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'grid',
            placeItems: 'center',
            color: '#fff8ed',
            fontFamily: 'Arial',
            fontSize: 22,
          }}
        >
          {error || 'تهيئة المشاهد ثلاثية الأبعاد…'}
        </div>
      )}
    </AbsoluteFill>
  );
};
