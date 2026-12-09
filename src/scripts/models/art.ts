import * as THREE from 'three';
import { type Model, WHITE, LIGHT, MID, DARK, HOLE, part, pivot, sphere, box, cyl } from './common';

/** Magritte's pipe, with smoke. */
export function pipe(): Model {
  const group = new THREE.Group();
  const body = new THREE.Group();
  group.add(body);
  const profile = [
    [0.001, 0],
    [0.32, 0],
    [0.42, 0.15],
    [0.48, 0.55],
    [0.46, 0.95],
    [0.4, 1.0],
    [0.36, 0.95],
    [0.36, 0.3],
    [0.001, 0.25],
  ].map(([x, y]) => new THREE.Vector2(x, y));
  body.add(part(new THREE.LatheGeometry(profile, 24), MID));
  body.add(part(cyl(0.36, 0.36, 0.02, 20), HOLE, [0, 0.9, 0]));

  const stem = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.3, 0.22, 0),
    new THREE.Vector3(1.0, 0.16, 0),
    new THREE.Vector3(1.8, 0.3, 0),
    new THREE.Vector3(2.5, 0.55, 0),
  ]);
  body.add(part(new THREE.TubeGeometry(stem, 30, 0.1, 10), MID));
  body.add(part(new THREE.TorusGeometry(0.11, 0.03, 6, 16), WHITE, [1.0, 0.16, 0], [0, Math.PI / 2, 0]));
  body.add(part(box(0.45, 0.07, 0.17), DARK, [2.68, 0.63, 0], [0, 0, 0.33]));

  const puffs = Array.from({ length: 7 }, () => {
    const m = part(sphere(0.12, 8, 6), WHITE);
    group.add(m);
    return m;
  });

  return {
    group,
    measure: body,
    rest: { y: -0.35, x: 0.2 },
    update(t) {
      puffs.forEach((m, i) => {
        const k = (t * 0.35 + i / puffs.length) % 1;
        m.position.set(Math.sin(k * 7 + i) * 0.15 * k, 1.0 + k * 1.3, Math.cos(k * 5 + i) * 0.1);
        m.scale.setScalar(0.4 + k * 1.2 * (1 - k));
        m.visible = k < 0.95;
      });
    },
  };
}

/** A stack of books with one open on top, turning its pages. */
export function books(): Model {
  const group = new THREE.Group();
  const book = (w: number, d: number, h: number, y: number, rotY: number, cover: THREE.Material) => {
    const b = pivot([0, y, 0], part(box(w, h, d), cover), part(box(w - 0.06, h * 0.7, d - 0.1), DARK, [0.05, 0, 0.03]));
    b.rotation.y = rotY;
    group.add(b);
  };
  // Covers alternate light and mid so the stack reads as separate books once drawn in text.
  book(2.2, 1.6, 0.32, 0, 0.05, LIGHT);
  book(2.0, 1.45, 0.26, 0.31, -0.14, MID);
  book(2.15, 1.5, 0.3, 0.6, 0.1, LIGHT);

  const top = pivot([0, 0.82, 0]);
  top.rotation.y = -0.1;
  group.add(top);
  top.add(part(box(0.95, 0.06, 1.35), LIGHT, [0.48, 0.05, 0], [0, 0, 0.12]));
  top.add(part(box(0.95, 0.06, 1.35), LIGHT, [-0.48, 0.05, 0], [0, 0, -0.12]));
  top.add(part(box(2.0, 0.03, 1.4), DARK, [0, -0.02, 0]));
  const page = pivot([0, 0.12, 0], part(box(0.9, 0.012, 1.3), WHITE, [0.45, 0, 0]));
  top.add(page);

  return {
    group,
    rest: { x: 0.35, y: -0.5 },
    update(t) {
      // A page turns from right to left every four seconds.
      const k = Math.min(1, (t % 4) / 1.4);
      page.rotation.z = 0.12 + (Math.PI - 0.24) * (0.5 - Math.cos(k * Math.PI) / 2);
    },
  };
}

/** A marble bust of some bearded philosopher on a column. */
export function bust(): Model {
  const group = new THREE.Group();
  group.add(part(box(1.4, 0.25, 1.4), LIGHT, [0, -1.9, 0]));
  group.add(part(cyl(0.45, 0.5, 1.3, 16), LIGHT, [0, -1.15, 0]));
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    group.add(part(box(0.05, 1.3, 0.05), MID, [Math.cos(a) * 0.47, -1.15, Math.sin(a) * 0.47]));
  }
  group.add(part(box(1.1, 0.2, 1.1), LIGHT, [0, -0.42, 0]));
  group.add(part(sphere(1, 18, 10), WHITE, [0, 0.0, 0], [0, 0, 0], [1.0, 0.45, 0.55]));
  group.add(part(cyl(0.25, 0.3, 0.5), WHITE, [0, 0.45, 0]));

  const head = pivot(
    [0, 0.95, 0],
    part(sphere(0.5), WHITE, [0, 0.15, 0], [0, 0, 0], [0.88, 1.05, 0.95]),
    part(new THREE.ConeGeometry(0.07, 0.22, 6), WHITE, [0, 0.08, 0.5], [Math.PI / 2, 0, 0]),
    part(box(0.12, 0.03, 0.03), DARK, [0.16, 0.22, 0.43]),
    part(box(0.12, 0.03, 0.03), DARK, [-0.16, 0.22, 0.43]),
  );
  // Curly beard and hair: clusters of little spheres.
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI - Math.PI / 2;
    head.add(
      part(sphere(0.11, 8, 6), LIGHT, [Math.sin(a) * 0.32, -0.2 - Math.cos(a) * 0.18, 0.28 + Math.cos(a) * 0.12]),
    );
  }
  for (let i = 0; i < 22; i++) {
    const a = (i / 22) * Math.PI * 2;
    head.add(
      part(sphere(0.12, 8, 6), LIGHT, [Math.cos(a) * 0.42, 0.45 + Math.sin(a * 3) * 0.05, Math.sin(a) * 0.42 - 0.05]),
    );
  }
  group.add(head);

  return {
    group,
    rest: { y: 0.3 },
    update(_t, p) {
      // The marble keeps an eye on you.
      head.rotation.y += (p.x * 0.6 - head.rotation.y) * 0.05;
    },
  };
}
