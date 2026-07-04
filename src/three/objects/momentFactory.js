import * as THREE from "three";
import {
  createLeaf,
  createSoftBlob,
  createOrb,
  createHorizonLine,
  createTree,
  createCard,
  createBar,
  createBird,
} from "./shapeHelpers.js";

/**
 * Builds the placeholder 3D "moment" for a given scene. Every group here is
 * primitive geometry standing in for a hand-modeled GLTF export — see
 * shapeHelpers.js for the individual TODOs. Swap builders for GLTF loaders
 * (THREE.GLTFLoader) once final Blender/Spline exports exist; keep the
 * function signature (accentColor) => THREE.Group the same so the
 * SceneManager doesn't need to change.
 */

const builders = {
  "horizon-moon": (accent) => {
    const group = new THREE.Group();
    group.add(createHorizonLine(9, accent));
    const moon = createOrb(0xd8dcd6, 0.55, 0.4);
    moon.position.set(1.6, 1.4, -1);
    group.add(moon);
    return group;
  },

  "drifting-leaves": (accent) => {
    const group = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const leaf = createLeaf(accent, 0.5 + Math.random() * 0.3);
      leaf.position.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2.5, (Math.random() - 0.5) * 2);
      leaf.rotation.z = Math.random() * Math.PI * 2;
      leaf.userData.driftSeed = Math.random() * Math.PI * 2;
      group.add(leaf);
    }
    return group;
  },

  "single-leaf": (accent) => {
    const leaf = createLeaf(accent, 1.6);
    return leaf;
  },

  "candle-still": (accent) => {
    const group = new THREE.Group();
    const candle = new THREE.Mesh(
      new THREE.CylinderGeometry(0.16, 0.18, 1.1, 16),
      new THREE.MeshStandardMaterial({ color: 0xf1e6c9, roughness: 0.7 })
    );
    candle.position.y = 0.55;
    const flame = createOrb(accent, 0.09, 1.1);
    flame.position.y = 1.18;
    const light = new THREE.PointLight(accent, 1.1, 4);
    light.position.set(0, 1.2, 0.2);
    group.add(candle, flame, light);
    group.userData.flame = flame;
    group.userData.light = light;
    return group;
  },

  "open-book": (accent) => {
    const group = new THREE.Group();
    const left = createCard(1.1, 1.5, 0xf7f2e6);
    left.rotation.y = 0.35;
    left.position.x = -0.56;
    const right = createCard(1.1, 1.5, 0xf7f2e6);
    right.rotation.y = -0.35;
    right.position.x = 0.56;
    group.add(left, right);
    return group;
  },

  sunrise: (accent) => {
    const group = new THREE.Group();
    group.add(createHorizonLine(10, accent));
    const sun = createOrb(accent, 0.7, 0.55);
    sun.position.set(0, 0.4, -1.5);
    group.add(sun);
    return group;
  },

  stairs: (accent) => {
    const group = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const step = new THREE.Mesh(
        new THREE.BoxGeometry(1.6, 0.14, 0.5),
        new THREE.MeshStandardMaterial({ color: accent, roughness: 0.8 })
      );
      step.position.set(0, i * 0.2, -i * 0.5);
      group.add(step);
    }
    return group;
  },

  trees: (accent) => {
    const group = new THREE.Group();
    for (let i = 0; i < 5; i++) {
      const tree = createTree(accent, 1.6 + Math.random());
      tree.position.set((Math.random() - 0.5) * 5, -0.4, -Math.random() * 3);
      group.add(tree);
    }
    return group;
  },

  tea: (accent) => {
    const group = new THREE.Group();
    const cup = new THREE.Mesh(
      new THREE.CylinderGeometry(0.45, 0.35, 0.5, 24, 1, true),
      new THREE.MeshStandardMaterial({ color: 0xf5f1e8, roughness: 0.5, side: THREE.DoubleSide })
    );
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.05, 12, 24, Math.PI),
      new THREE.MeshStandardMaterial({ color: 0xf5f1e8, roughness: 0.5 })
    );
    handle.position.set(0.55, 0, 0);
    handle.rotation.z = Math.PI / 2;
    const steamGeo = new THREE.BufferGeometry();
    const steamPts = new Float32Array(30 * 3);
    for (let i = 0; i < 30; i++) {
      steamPts[i * 3] = (Math.random() - 0.5) * 0.3;
      steamPts[i * 3 + 1] = 0.3 + Math.random() * 1.2;
      steamPts[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    }
    steamGeo.setAttribute("position", new THREE.BufferAttribute(steamPts, 3));
    const steam = new THREE.Points(
      steamGeo,
      new THREE.PointsMaterial({ color: accent, size: 0.05, transparent: true, opacity: 0.5 })
    );
    group.add(cup, handle, steam);
    group.userData.steam = steam;
    return group;
  },

  candlelight: (accent) => builders["candle-still"](accent),

  balcony: (accent) => {
    const group = new THREE.Group();
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(3, 0.05, 0.05),
      new THREE.MeshStandardMaterial({ color: accent, roughness: 0.6 })
    );
    rail.position.y = 0.9;
    group.add(rail);
    for (let i = -3; i <= 3; i++) {
      const baluster = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02, 0.02, 0.9, 8),
        new THREE.MeshStandardMaterial({ color: accent, roughness: 0.6 })
      );
      baluster.position.set(i * 0.45, 0.45, 0);
      group.add(baluster);
    }
    return group;
  },

  reading: (accent) => builders["open-book"](accent),

  blanket: (accent) => {
    const blob = createSoftBlob(accent, [1.3, 0.5, 0.9]);
    return blob;
  },

  walk: (accent) => {
    const group = new THREE.Group();
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-2, -0.6, 1),
      new THREE.Vector3(-0.5, -0.6, -0.5),
      new THREE.Vector3(1, -0.6, -1.5),
      new THREE.Vector3(2.5, -0.6, -2.5),
    ]);
    const path = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 32, 0.12, 8, false),
      new THREE.MeshStandardMaterial({ color: accent, roughness: 0.9 })
    );
    group.add(path);
    return group;
  },

  mirror: (accent) => {
    const group = new THREE.Group();
    const frame = new THREE.Mesh(
      new THREE.TorusGeometry(0.9, 0.06, 16, 48),
      new THREE.MeshStandardMaterial({ color: accent, roughness: 0.4, metalness: 0.3 })
    );
    const glass = new THREE.Mesh(
      new THREE.CircleGeometry(0.84, 48),
      new THREE.MeshStandardMaterial({ color: 0xdfe3e2, roughness: 0.15, metalness: 0.6 })
    );
    glass.position.z = 0.01;
    group.add(frame, glass);
    return group;
  },

  plant: (accent) => {
    const group = new THREE.Group();
    const pot = new THREE.Mesh(
      new THREE.CylinderGeometry(0.35, 0.28, 0.4, 16),
      new THREE.MeshStandardMaterial({ color: 0xb7907c, roughness: 0.8 })
    );
    pot.position.y = 0.2;
    group.add(pot);
    for (let i = 0; i < 3; i++) {
      const leaf = createLeaf(accent, 0.6);
      leaf.position.set((Math.random() - 0.5) * 0.3, 0.5 + i * 0.15, 0);
      leaf.rotation.z = (Math.random() - 0.5) * 0.6;
      group.add(leaf);
    }
    return group;
  },

  birds: (accent) => {
    const group = new THREE.Group();
    for (let i = 0; i < 7; i++) {
      const bird = createBird(0x3a3630);
      bird.position.set((Math.random() - 0.5) * 5, Math.random() * 2, (Math.random() - 0.5) * 3);
      bird.userData.flapSeed = Math.random() * Math.PI * 2;
      group.add(bird);
    }
    return group;
  },

  train: (accent) => {
    const group = new THREE.Group();
    const frame = createCard(2, 1.3, 0xe7ddc9);
    frame.material.roughness = 0.9;
    group.add(frame);
    const streaksGeo = new THREE.BufferGeometry();
    const pts = [];
    for (let i = 0; i < 20; i++) {
      const y = (Math.random() - 0.5) * 1.2;
      pts.push(-1, y, 0.02, 1, y, 0.02);
    }
    streaksGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3));
    const streaks = new THREE.LineSegments(
      streaksGeo,
      new THREE.LineBasicMaterial({ color: accent, transparent: true, opacity: 0.4 })
    );
    group.add(streaks);
    group.userData.streaks = streaks;
    return group;
  },

  sunset: (accent) => builders.sunrise(accent),

  companion: (accent) => {
    const group = new THREE.Group();
    const a = createSoftBlob(accent, [0.9, 0.6, 0.8]);
    a.position.x = -0.5;
    const b = createSoftBlob(0xe9ddc9, [0.6, 0.45, 0.55]);
    b.position.x = 0.6;
    group.add(a, b);
    return group;
  },

  rain: (accent) => {
    const group = new THREE.Group();
    const pane = createCard(2, 1.6, 0xdfe6e8);
    pane.material.transparent = true;
    pane.material.opacity = 0.35;
    group.add(pane);
    const dropCount = 60;
    const geo = new THREE.BufferGeometry();
    const pts = new Float32Array(dropCount * 3);
    for (let i = 0; i < dropCount; i++) {
      pts[i * 3] = (Math.random() - 0.5) * 2;
      pts[i * 3 + 1] = (Math.random() - 0.5) * 1.6;
      pts[i * 3 + 2] = 0.05;
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pts, 3));
    const drops = new THREE.Points(geo, new THREE.PointsMaterial({ color: accent, size: 0.03 }));
    group.add(drops);
    group.userData.drops = drops;
    return group;
  },

  ceiling: (accent) => {
    const plane = createCard(4, 3, 0xece5d6);
    plane.rotation.x = Math.PI / 2;
    plane.position.y = 1.5;
    return plane;
  },

  pillow: (accent) => createSoftBlob(accent, [1.1, 0.55, 0.85]),

  music: (accent) => {
    const group = new THREE.Group();
    const bars = [];
    for (let i = -3; i <= 3; i++) {
      const bar = createBar(accent, 0.4 + Math.random() * 0.6);
      bar.position.x = i * 0.25;
      bar.userData.baseHeight = bar.scale.y;
      bars.push(bar);
      group.add(bar);
    }
    group.userData.bars = bars;
    return group;
  },

  moon: (accent) => {
    const group = new THREE.Group();
    const moon = createOrb(0xd8dcd6, 0.9, 0.45);
    group.add(moon);
    return group;
  },

  "drifting-frames": (accent) => {
    const group = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const card = createCard(1.1, 0.75, 0xf7f2e6);
      card.position.set((Math.random() - 0.5) * 4, (Math.random() - 0.5) * 2, (Math.random() - 0.5) * 2.5);
      card.rotation.y = (Math.random() - 0.5) * 0.6;
      card.userData.driftSeed = Math.random() * Math.PI * 2;
      group.add(card);
    }
    return group;
  },
};

// Object materials use a darkened variant of the scene's accent color so
// they read clearly against the warm cream fog/background — the accent
// hue itself still drives the fog and key-light tint for mood.
function darken(hex, factor = 0.62) {
  const r = Math.round(((hex >> 16) & 255) * factor);
  const g = Math.round(((hex >> 8) & 255) * factor);
  const b = Math.round((hex & 255) * factor);
  return (r << 16) | (g << 8) | b;
}

export function createMoment(slug, accentColor = 0x7c8a72) {
  const builder = builders[slug] || builders["single-leaf"];
  const group = builder(darken(accentColor));
  group.userData.momentSlug = slug;
  return group;
}
