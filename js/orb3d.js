/**
 * Soluna Foundation — 3D sun ↔ moon for the home hero.
 *
 * Builds the logo's sun (gold rays, grey ring, gold inner crescent) and a
 * crescent moon as real-time three.js models. The hero's scroll progress
 * (dispatched by motion.js as `soluna:hero-progress`, 0 → 1) morphs one into
 * the other. Without motion.js, it follows `soluna:phase` (day / night).
 *
 * If WebGL is unavailable the SVG fallback in the page stays visible.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

const hero = document.querySelector(".hero[data-phase]");
const wrap = hero && hero.querySelector(".orb-wrap");

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

/* ---------- Helpers ---------- */
const clamp01 = (x) => Math.min(1, Math.max(0, x));
const easeInOut = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const lerp = (a, b, t) => a + (b - a) * t;

/** A torus with a gap, rounded caps, rotated so the gap is centred on `gapAngle`. */
function arcTube(radius, tube, gap, gapAngle, material) {
  const arc = Math.PI * 2 - gap;
  const group = new THREE.Group();
  group.add(new THREE.Mesh(new THREE.TorusGeometry(radius, tube, 48, 220, arc), material));

  const capGeo = new THREE.SphereGeometry(tube, 32, 24);
  const capA = new THREE.Mesh(capGeo, material);
  capA.position.set(radius, 0, 0);
  const capB = new THREE.Mesh(capGeo, material);
  capB.position.set(Math.cos(arc) * radius, Math.sin(arc) * radius, 0);
  group.add(capA, capB);

  // The gap spans [arc, 2π]; its centre is at -gap/2. Rotate it onto gapAngle.
  group.rotation.z = gapAngle + gap / 2;
  return group;
}

/** One tapered sun ray, extruded with a soft bevel, pointing up from y = 0. */
function rayGeometry() {
  const s = new THREE.Shape();
  s.moveTo(-0.34, 0);
  s.quadraticCurveTo(0, -0.14, 0.34, 0);
  s.lineTo(0.05, 1.85);
  s.quadraticCurveTo(0, 1.95, -0.05, 1.85);
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.28,
    bevelEnabled: true,
    bevelThickness: 0.08,
    bevelSize: 0.06,
    bevelSegments: 5,
    curveSegments: 16,
  });
  geo.translate(0, 0, -0.14);
  return geo;
}

/**
 * A puffy crescent: circles of varying radius swept along an arc, so the
 * outer edge stays a perfect circle and the horns taper to soft points.
 */
function crescentGeometry() {
  const outer = 3.0;
  const maxR = 1.18;
  const a0 = THREE.MathUtils.degToRad(52);
  const a1 = THREE.MathUtils.degToRad(308);
  const segT = 180;
  const segP = 48;
  const depth = 0.82; // flatten front-to-back a little

  const pos = [];
  const idx = [];
  for (let i = 0; i <= segT; i++) {
    const t = i / segT;
    const th = lerp(a0, a1, t);
    const r = Math.max(0.002, maxR * Math.pow(Math.sin(Math.PI * t), 0.72));
    const R = outer - r;
    const nx = Math.cos(th);
    const ny = Math.sin(th);
    for (let j = 0; j <= segP; j++) {
      const ph = (j / segP) * Math.PI * 2;
      const rc = R + r * Math.cos(ph);
      pos.push(nx * rc, ny * rc, r * Math.sin(ph) * depth);
    }
  }
  for (let i = 0; i < segT; i++) {
    for (let j = 0; j < segP; j++) {
      const a = i * (segP + 1) + j;
      const b = a + segP + 1;
      idx.push(a, a + 1, b, b, a + 1, b + 1);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}

/** A four-point sparkle star. */
function starGeometry() {
  const s = new THREE.Shape();
  const pts = 8;
  for (let i = 0; i < pts; i++) {
    const a = (i / pts) * Math.PI * 2 + Math.PI / 2;
    const r = i % 2 === 0 ? 1 : 0.26;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) s.moveTo(x, y);
    else s.lineTo(x, y);
  }
  s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, {
    depth: 0.08,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.05,
    bevelSegments: 3,
  });
  geo.center();
  return geo;
}

/* ---------- Scene ---------- */
function init() {
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const canvas = document.createElement("canvas");
  canvas.className = "orb-canvas";
  canvas.setAttribute("aria-hidden", "true");
  wrap.prepend(canvas);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.set(0, 0, 23);

  const key = new THREE.DirectionalLight(0xffffff, 1.5);
  key.position.set(-6, 8, 10);
  const rim = new THREE.DirectionalLight(0xbcd0ff, 0);
  rim.position.set(7, -3, -6);
  const fill = new THREE.DirectionalLight(0xfff1d6, 0.5);
  fill.position.set(6, -2, 8);
  scene.add(key, rim, fill);

  /* Materials: polished gold, satin graphite (logo grey), pearl silver */
  const gold = new THREE.MeshPhysicalMaterial({
    color: 0xf0bb50, metalness: 1, roughness: 0.2, clearcoat: 0.6, clearcoatRoughness: 0.18,
  });
  const graphite = new THREE.MeshPhysicalMaterial({
    color: 0x6b6862, metalness: 0.6, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.12,
  });
  const silver = new THREE.MeshPhysicalMaterial({
    color: 0xeceef2, metalness: 0.3, roughness: 0.26, clearcoat: 1, clearcoatRoughness: 0.08, sheen: 0.5, sheenColor: 0xdfe6ff,
  });
  const starMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, emissive: 0xe6e8ec, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.1,
  });

  const root = new THREE.Group();
  scene.add(root);

  /* Sun — the logo mark in 3D */
  const sun = new THREE.Group();
  const core = new THREE.Group();
  core.add(arcTube(3.1, 0.34, 0.4, Math.PI / 2, graphite)); // ring, open at the top
  core.add(arcTube(1.72, 0.48, 0.62, -Math.PI / 2, gold)); // inner crescent, open at the bottom
  sun.add(core);

  const rays = new THREE.Group();
  const rayGeo = rayGeometry();
  const rayMeshes = [];
  for (let i = 0; i < 16; i++) {
    const pivot = new THREE.Group();
    pivot.rotation.z = (i / 16) * Math.PI * 2;
    const m = new THREE.Mesh(rayGeo, gold);
    m.position.y = 4.0;
    pivot.add(m);
    rays.add(pivot);
    rayMeshes.push(m);
  }
  sun.add(rays);
  root.add(sun);

  /* Moon */
  const moon = new THREE.Group();
  const crescent = new THREE.Mesh(crescentGeometry(), silver);
  crescent.rotation.z = -0.38;
  moon.add(crescent);
  root.add(moon);

  /* Stars */
  const stars = new THREE.Group();
  const sGeo = starGeometry();
  [
    [4.7, 3.3, 0.55], [5.4, -2.2, 0.36], [-4.6, 4.0, 0.32],
    [-5.3, -3.0, 0.45], [2.0, 5.2, 0.26], [-1.2, -5.3, 0.3], [5.8, 1.0, 0.2],
  ].forEach(([x, y, s], i) => {
    const m = new THREE.Mesh(sGeo, starMat);
    m.position.set(x, y, -0.6);
    m.userData = { size: s, offset: i * 1.7 };
    stars.add(m);
  });
  root.add(stars);

  /* Morph: 0 = sun, 1 = moon */
  function applyProgress(p) {
    const kr = easeInOut(clamp01(p / 0.42));
    rayMeshes.forEach((m, i) => {
      const d = clamp01(kr * 1.25 - (i % 4) * 0.06);
      const s = 1 - d;
      m.scale.setScalar(Math.max(0.001, s));
      m.position.y = 4.0 - d * 1.8;
      m.visible = s > 0.01;
    });

    const kc = easeInOut(clamp01((p - 0.12) / 0.45));
    core.scale.setScalar(Math.max(0.001, 1 - kc));
    core.rotation.y = kc * Math.PI * 1.25;
    core.visible = kc < 0.995;

    const km = easeInOut(clamp01((p - 0.42) / 0.5));
    moon.scale.setScalar(Math.max(0.001, km));
    moon.rotation.y = (1 - km) * -Math.PI * 1.15;
    moon.visible = km > 0.005;

    stars.userData.k = easeInOut(clamp01((p - 0.6) / 0.4));

    key.intensity = lerp(1.5, 1.1, km);
    rim.intensity = km * 1.6;
    fill.intensity = lerp(0.5, 0.15, km);
  }

  /* Inputs */
  let target = hero.dataset.phase === "night" ? 1 : 0;
  let current = target;

  document.addEventListener("soluna:hero-progress", (e) => {
    target = clamp01(Number(e.detail) || 0);
  });
  document.addEventListener("soluna:phase", (e) => {
    if (!window.SOLUNA_MOTION) target = e.detail === "night" ? 1 : 0;
  });

  const pointer = { x: 0, y: 0 };
  window.addEventListener("pointermove", (e) => {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* Size */
  const resize = () => {
    const w = Math.max(1, wrap.clientWidth);
    renderer.setSize(w, w, false);
    camera.aspect = 1;
    camera.updateProjectionMatrix();
  };
  new ResizeObserver(resize).observe(wrap);
  resize();

  /* Only render while the hero is on screen */
  let onScreen = true;
  new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
  }).observe(hero);

  const clock = new THREE.Clock();
  renderer.setAnimationLoop(() => {
    if (!onScreen || document.hidden) return;
    const t = clock.getElapsedTime();

    current = reduceMotion ? target : lerp(current, target, 0.09);
    if (Math.abs(current - target) < 0.0005) current = target;
    applyProgress(current);

    if (reduceMotion) {
      root.rotation.set(0, 0, 0);
    } else {
      // Slow turn to show off the depth, plus a gentle follow of the pointer.
      root.rotation.y = lerp(root.rotation.y, Math.sin(t * 0.45) * 0.5 + pointer.x * 0.3, 0.06);
      root.rotation.x = lerp(root.rotation.x, pointer.y * 0.18, 0.06);
      root.position.y = Math.sin(t * 0.8) * 0.12;
      rays.rotation.z = t * 0.06;
    }

    const k = stars.userData.k || 0;
    stars.children.forEach((s) => {
      const tw = reduceMotion ? 1 : 0.75 + 0.25 * Math.sin(t * 2.2 + s.userData.offset);
      s.scale.setScalar(Math.max(0.001, k * s.userData.size * tw));
      s.rotation.z = t * 0.3 + s.userData.offset;
      s.visible = k > 0.01;
    });

    renderer.render(scene, camera);
  });

  hero.classList.add("orb-3d");
}

/* ---------- Start (after all helpers above are defined) ---------- */
if (hero && wrap && supportsWebGL()) {
  try {
    init();
  } catch (err) {
    // Leave the SVG fallback in place.
    wrap.querySelector(".orb-canvas")?.remove();
    hero.classList.remove("orb-3d");
    console.warn("3D orb disabled:", err);
  }
}
