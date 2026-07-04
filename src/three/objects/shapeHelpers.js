import * as THREE from "three";

/**
 * Shared geometry helpers for the placeholder "moment" objects.
 * Nothing here is final art — every builder below stands in for a
 * hand-modeled GLTF/Blender export. Kept low-poly and gentle on purpose:
 * soft, rounded, hand-drawn-feeling forms rather than sharp CG primitives.
 */

// A simple botanical leaf silhouette, extruded thin. Reused for the
// leaf-crown logo, drifting leaves, the single-leaf gentle-note scene,
// and the potted plant moment.
// TODO: swap for final Blender leaf/branch line-art export.
export function createLeaf(color = 0x7c8a72, scale = 1) {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0);
  shape.bezierCurveTo(0.5, 0.2, 0.6, 0.9, 0, 1.4);
  shape.bezierCurveTo(-0.6, 0.9, -0.5, 0.2, 0, 0);

  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth: 0.04,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  geometry.center();

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.65,
    metalness: 0.05,
    flatShading: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.setScalar(scale);
  return mesh;
}

// A soft, rounded blob — stands in for a pillow, a blanket fold, a
// resting shape. A non-uniformly scaled low-poly sphere reads as "soft"
// once lit with gentle bloom rather than a hard-edged primitive.
// TODO: swap for final sculpted GLTF export.
export function createSoftBlob(color = 0xb7907c, radiusScale = [1, 0.6, 0.85]) {
  const geometry = new THREE.IcosahedronGeometry(1, 3);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const jitter = 0.03 * (Math.random() - 0.5);
    position.setXYZ(
      i,
      position.getX(i) * (1 + jitter),
      position.getY(i) * (1 + jitter),
      position.getZ(i) * (1 + jitter)
    );
  }
  geometry.computeVertexNormals();
  geometry.scale(radiusScale[0], radiusScale[1], radiusScale[2]);

  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.85,
    metalness: 0,
  });
  return new THREE.Mesh(geometry, material);
}

// A thin, gently-lit sphere for moon/sun moments — under a single side
// directional light this naturally reads as a lit crescent, echoing the
// print pack's crescent-moon motif without needing custom geometry.
// TODO: swap for final crescent-moon GLTF/SVG-extrusion export.
export function createOrb(color = 0xb9bfc2, radius = 1, emissiveIntensity = 0.35) {
  const geometry = new THREE.SphereGeometry(radius, 48, 48);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.4,
    metalness: 0.1,
    emissive: new THREE.Color(color),
    emissiveIntensity,
  });
  return new THREE.Mesh(geometry, material);
}

// A thin horizon line, echoing the print pack's wavy-horizon motif.
// TODO: swap for a subtly undulating GLTF horizon export.
export function createHorizonLine(width = 8, color = 0x7c8a72) {
  const geometry = new THREE.PlaneGeometry(width, 0.02, 32, 1);
  const position = geometry.attributes.position;
  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    position.setY(i, position.getY(i) + Math.sin(x * 0.6) * 0.06);
  }
  geometry.computeVertexNormals();
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.6,
    emissive: new THREE.Color(color),
    emissiveIntensity: 0.15,
  });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.rotation.x = -Math.PI / 2.4;
  return mesh;
}

// A slim cylinder "trunk" + soft canopy blob — used for the tree-lined
// walking path moment.
// TODO: swap for final low-poly tree GLTF export.
export function createTree(color = 0x7c8a72, height = 2) {
  const group = new THREE.Group();
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.04, 0.06, height, 8),
    new THREE.MeshStandardMaterial({ color: 0x6b5a45, roughness: 0.9 })
  );
  trunk.position.y = height / 2;
  const canopy = createSoftBlob(color, [0.6, 0.5, 0.6]);
  canopy.position.y = height;
  group.add(trunk, canopy);
  return group;
}

// A simple floating card/plane — used for open book pages, the train
// window, and the drifting film-still cards.
// TODO: swap for GLTF framed-photo / book-page export.
export function createCard(width = 1.4, height = 1, color = 0xf5f1e8) {
  const geometry = new THREE.PlaneGeometry(width, height);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.8,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}

// A short vertical bar — used for the music-equalizer moment.
export function createBar(color = 0x8f7ca8, height = 1) {
  const geometry = new THREE.BoxGeometry(0.14, height, 0.14);
  const material = new THREE.MeshStandardMaterial({ color, roughness: 0.5 });
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.y = height / 2;
  return mesh;
}

// A small bird silhouette (flattened, wing-like) for the birds moment.
export function createBird(color = 0x3a3630) {
  const shape = new THREE.Shape();
  shape.moveTo(-0.4, 0);
  shape.quadraticCurveTo(0, 0.25, 0.4, 0);
  shape.quadraticCurveTo(0, 0.05, -0.4, 0);
  const geometry = new THREE.ShapeGeometry(shape);
  const material = new THREE.MeshStandardMaterial({
    color,
    roughness: 0.6,
    side: THREE.DoubleSide,
  });
  return new THREE.Mesh(geometry, material);
}
