import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

/**
 * Cena 3D da secção "Matéria-prima": três perfis metálicos
 * (viga em I · tubo quadrado · tubo redondo) que se sucedem com o scroll,
 * cada um com o seu material (ferro · aço · inox).
 */
export type SteelScene = {
  setProgress: (p: number) => void;
  setPointer: (x: number, y: number) => void;
  setActive: (on: boolean) => void;
  dispose: () => void;
};

const smooth = (e0: number, e1: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - e0) / (e1 - e0)));
  return t * t * (3 - 2 * t);
};

function iBeamShape() {
  const s = new THREE.Shape();
  const w = 1.0, h = 1.2, tf = 0.14, tw = 0.1;
  s.moveTo(-w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2);
  s.lineTo(w / 2, -h / 2 + tf);
  s.lineTo(tw / 2, -h / 2 + tf);
  s.lineTo(tw / 2, h / 2 - tf);
  s.lineTo(w / 2, h / 2 - tf);
  s.lineTo(w / 2, h / 2);
  s.lineTo(-w / 2, h / 2);
  s.lineTo(-w / 2, h / 2 - tf);
  s.lineTo(-tw / 2, h / 2 - tf);
  s.lineTo(-tw / 2, -h / 2 + tf);
  s.lineTo(-w / 2, -h / 2 + tf);
  s.closePath();
  return s;
}

function squareTubeShape() {
  const s = new THREE.Shape();
  const o = 0.5, i = 0.42, r = 0.06;
  s.moveTo(-o + r, -o);
  s.lineTo(o - r, -o);
  s.quadraticCurveTo(o, -o, o, -o + r);
  s.lineTo(o, o - r);
  s.quadraticCurveTo(o, o, o - r, o);
  s.lineTo(-o + r, o);
  s.quadraticCurveTo(-o, o, -o, o - r);
  s.lineTo(-o, -o + r);
  s.quadraticCurveTo(-o, -o, -o + r, -o);
  const hole = new THREE.Path();
  hole.moveTo(-i, -i);
  hole.lineTo(-i, i);
  hole.lineTo(i, i);
  hole.lineTo(i, -i);
  hole.closePath();
  s.holes.push(hole);
  return s;
}

function roundTubeShape(seg: number) {
  const s = new THREE.Shape();
  s.absarc(0, 0, 0.5, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 0.44, 0, Math.PI * 2, true);
  s.holes.push(hole);
  s.autoClose = true;
  void seg;
  return s;
}

export function createSteelScene(canvas: HTMLCanvasElement, opts: { lowPower: boolean }): SteelScene {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !opts.lowPower, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, opts.lowPower ? 1.25 : 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;
  scene.environmentIntensity = 0.55;

  const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 100);
  camera.position.set(0, 0.2, 7.2);

  // Luz quente (forja) + contraluz trigo
  const key = new THREE.DirectionalLight(0xffc98a, 3.2);
  key.position.set(3, 4, 5);
  const rim = new THREE.DirectionalLight(0xf5deb3, 2.4);
  rim.position.set(-5, 2, -4);
  const low = new THREE.PointLight(0xff8a3c, 18, 12, 2);
  low.position.set(0, -2.4, 1.5);
  scene.add(key, rim, low, new THREE.AmbientLight(0x2f2a24, 1));

  const curveSeg = opts.lowPower ? 32 : 64;
  const extrude = { depth: 3.6, bevelEnabled: true, bevelThickness: 0.025, bevelSize: 0.02, bevelSegments: 2, curveSegments: curveSeg };
  const geos = [iBeamShape(), squareTubeShape(), roundTubeShape(curveSeg)].map((s) => {
    const g = new THREE.ExtrudeGeometry(s, extrude);
    g.center();
    return g;
  });

  const mats = [
    // Ferro — escuro, mais rugoso, ligeiro tom quente
    new THREE.MeshPhysicalMaterial({ color: 0x4a4038, metalness: 1, roughness: 0.55, clearcoat: 0 }),
    // Aço — médio, acetinado
    new THREE.MeshPhysicalMaterial({ color: 0x9a948a, metalness: 1, roughness: 0.32, clearcoat: 0.2 }),
    // Inox — claro, polido, com reflexos
    new THREE.MeshPhysicalMaterial({ color: 0xe2ddd4, metalness: 1, roughness: 0.12, clearcoat: 0.6, clearcoatRoughness: 0.1 }),
  ];
  mats.forEach((m) => (m.transparent = true));

  const group = new THREE.Group();
  const meshes = geos.map((g, i) => {
    const m = new THREE.Mesh(g, mats[i]);
    group.add(m);
    return m;
  });
  group.rotation.set(0.35, -0.6, 0.15);
  scene.add(group);

  // Linhas de cota / grelha técnica por trás
  const grid = new THREE.GridHelper(14, 28, 0xc9a66b, 0x8a6a3f);
  (grid.material as THREE.Material).transparent = true;
  (grid.material as THREE.Material).opacity = 0.12;
  grid.position.y = -1.6;
  scene.add(grid);

  let progress = 0, target = 0, px = 0, py = 0, tx = 0, ty = 0;
  let active = true, raf = 0, last = performance.now();

  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    // afastar a câmara em ecrãs estreitos para a peça caber
    camera.position.z = w / h < 0.8 ? 12.5 : 7.2;
    camera.position.y = w / h < 0.8 ? -0.4 : 0.2;
    camera.updateProjectionMatrix();
  };
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);

  const render = (now: number) => {
    raf = requestAnimationFrame(render);
    if (!active) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    progress += (target - progress) * Math.min(1, dt * 6);
    px += (tx - px) * Math.min(1, dt * 3);
    py += (ty - py) * Math.min(1, dt * 3);

    // Rotação guiada pelo scroll + deriva lenta
    group.rotation.y = -0.6 + progress * Math.PI * 2.2 + now * 0.00008 + px * 0.35;
    group.rotation.x = 0.35 - progress * 0.5 + py * 0.25;
    group.rotation.z = 0.15 - progress * 0.3;

    // Sucessão dos perfis: cada um domina um terço do percurso
    const centers = [0.12, 0.5, 0.88];
    meshes.forEach((m, i) => {
      const d = Math.abs(progress - centers[i]);
      const k = 1 - smooth(0.12, 0.26, d);
      m.visible = k > 0.001;
      m.scale.setScalar(0.6 + 0.4 * k);
      m.position.y = (1 - k) * (progress < centers[i] ? -1.2 : 1.2);
      (m.material as THREE.MeshPhysicalMaterial).opacity = k;
    });
    low.intensity = 10 + 14 * (1 - progress);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(render);

  return {
    setProgress: (p) => (target = p),
    setPointer: (x, y) => {
      tx = x;
      ty = y;
    },
    setActive: (on) => {
      active = on;
      last = performance.now();
    },
    dispose: () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      geos.forEach((g) => g.dispose());
      mats.forEach((m) => m.dispose());
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
