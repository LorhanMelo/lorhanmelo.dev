// Shared pieces for the models. AsciiEffect turns brightness into characters, so materials are
// picked by how bright they read, not by hue: WHITE draws dense glyphs, DARK sparse ones, HOLE none.

import * as THREE from 'three';

export type Pointer = { x: number; y: number };

export interface Model {
  group: THREE.Group;
  /** Idle animation, called every frame with seconds since the model appeared. */
  update?: (t: number, pointer: Pointer) => void;
  /** What the stage measures to size and center the model; defaults to `group`. Lets smoke or a
   *  flying ball move around without shrinking the model to make room for it. */
  measure?: THREE.Object3D;
  /** Extra scale on top of the stage's sizing, for long thin models that the limits shrink too far. */
  zoom?: number;
  /** Resting orientation, so a long animal shows its side instead of its nose. */
  rest?: { x?: number; y?: number; z?: number };
}

const shade = (color: number) => new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.8 });

export const WHITE = shade(0xffffff);
export const LIGHT = shade(0xc8c8c8);
export const MID = shade(0x8a8a8a);
export const DARK = shade(0x3a3a3a);
export const HOLE = new THREE.MeshBasicMaterial({ color: 0x000000 });
export const PAPER = new THREE.MeshStandardMaterial({ color: 0xffffff, flatShading: true, side: THREE.DoubleSide });
/** Paper toned down so dark ink on it still reads as gaps rather than drowning in dense glyphs. */
export const PAPER_DIM = new THREE.MeshStandardMaterial({ color: 0x9a9a9a, flatShading: true, side: THREE.DoubleSide });

type V3 = [number, number, number];

/** A mesh placed in one call: position, rotation (radians) and scale. */
export function part(
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  pos: V3 = [0, 0, 0],
  rot: V3 = [0, 0, 0],
  scale: V3 = [1, 1, 1],
): THREE.Mesh {
  const m = new THREE.Mesh(geometry, material);
  m.position.set(...pos);
  m.rotation.set(...rot);
  m.scale.set(...scale);
  return m;
}

/** An empty group at a point, used as a hinge: children rotate around it. */
export function pivot(pos: V3 = [0, 0, 0], ...children: THREE.Object3D[]): THREE.Group {
  const g = new THREE.Group();
  g.position.set(...pos);
  if (children.length) g.add(...children);
  return g;
}

/**
 * Narrows a geometry toward its +x end: at the far end its y and z are multiplied by `end`.
 * Used for jaws, snouts and tails.
 */
export function taperX(geometry: THREE.BufferGeometry, end: number): THREE.BufferGeometry {
  geometry.computeBoundingBox();
  const { min, max } = geometry.boundingBox!;
  const pos = geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const k = 1 + (end - 1) * ((pos.getX(i) - min.x) / (max.x - min.x));
    pos.setY(i, pos.getY(i) * k);
    pos.setZ(i, pos.getZ(i) * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/** A torpedo along the x axis, nose at +length/2: the body of the shark and the orca. */
export function torpedo(length: number, radius: number, segments = 18): THREE.BufferGeometry {
  const pts: THREE.Vector2[] = [];
  const n = 16;
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    // Fuller toward the front, thin at the tail.
    const r = radius * Math.pow(Math.sin(Math.PI * u), 0.75) * (0.55 + 0.45 * u);
    pts.push(new THREE.Vector2(Math.max(r, 0.001), (u - 0.5) * length));
  }
  return new THREE.LatheGeometry(pts, segments).rotateZ(-Math.PI / 2);
}

export function extrude(shape: THREE.Shape, depth: number, bevel = 0.03): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 2,
    curveSegments: 16,
  });
  return g.translate(0, 0, -depth / 2);
}

export const sphere = (r: number, w = 14, h = 10) => new THREE.SphereGeometry(r, w, h);
export const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
export const cyl = (rTop: number, rBottom: number, h: number, seg = 14) =>
  new THREE.CylinderGeometry(rTop, rBottom, h, seg);
export const cone = (r: number, h: number, seg = 10) => new THREE.ConeGeometry(r, h, seg);
export const capsule = (r: number, len: number) => new THREE.CapsuleGeometry(r, len, 6, 12);
