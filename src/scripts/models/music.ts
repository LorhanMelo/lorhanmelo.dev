import * as THREE from 'three';
import { type Model, WHITE, LIGHT, MID, DARK, HOLE, part, pivot, extrude, sphere, box, cyl, capsule } from './common';

export function guitar(): Model {
  const group = new THREE.Group();
  // Double-cutaway body outline, drawn clockwise from the bottom center.
  const s = new THREE.Shape();
  s.moveTo(0, -1.0);
  s.bezierCurveTo(0.9, -1.0, 1.0, -0.3, 0.75, 0.05);
  s.bezierCurveTo(0.6, 0.25, 0.75, 0.55, 0.85, 0.9);
  s.bezierCurveTo(0.9, 1.15, 0.6, 1.1, 0.45, 0.75);
  s.bezierCurveTo(0.35, 0.55, -0.3, 0.55, -0.45, 0.7);
  s.bezierCurveTo(-0.6, 0.95, -0.85, 0.9, -0.8, 0.6);
  s.bezierCurveTo(-0.75, 0.3, -0.62, 0.2, -0.75, 0.0);
  s.bezierCurveTo(-1.0, -0.35, -0.9, -1.0, 0, -1.0);
  group.add(part(extrude(s, 0.22, 0.05), LIGHT));

  group.add(part(box(0.26, 2.7, 0.1), MID, [0, 1.85, 0.08]));
  group.add(part(box(0.42, 0.75, 0.08), MID, [0.04, 3.55, 0.04], [0, 0, -0.08]));
  for (let i = 0; i < 6; i++) {
    group.add(part(cyl(0.035, 0.035, 0.18, 8), WHITE, [0.27, 3.25 + i * 0.1, 0.05], [0, 0, Math.PI / 2]));
  }
  for (let i = 0; i < 14; i++) group.add(part(box(0.26, 0.015, 0.02), WHITE, [0, 0.75 + i * 0.18, 0.14]));
  for (const y of [0.15, -0.2]) group.add(part(box(0.5, 0.13, 0.06), DARK, [0, y, 0.15]));
  group.add(part(box(0.5, 0.1, 0.06), WHITE, [0, -0.5, 0.15]));
  for (const [x, y] of [
    [0.5, -0.45],
    [0.42, -0.72],
    [0.25, -0.85],
  ]) {
    group.add(part(cyl(0.08, 0.08, 0.08, 12), DARK, [x, y, 0.17], [Math.PI / 2, 0, 0]));
  }
  const strings = Array.from({ length: 6 }, (_, i) => {
    const m = part(box(0.008, 3.75, 0.008), WHITE, [-0.09 + i * 0.036, 1.38, 0.2]);
    group.add(m);
    return m;
  });

  return {
    group,
    rest: { z: -0.85, x: -0.2 },
    update(t) {
      // A strum every two seconds makes the strings shiver for a moment.
      const k = t % 2;
      strings.forEach((m, i) => (m.position.z = 0.2 + (k < 0.4 ? Math.sin(t * 90 + i) * 0.02 * (1 - k / 0.4) : 0)));
    },
  };
}

export function amp(): Model {
  const group = new THREE.Group();
  group.add(part(box(2.6, 2.0, 1.0), DARK));
  group.add(part(box(2.3, 1.25, 0.04), MID, [0, -0.28, 0.5]));
  for (let i = 0; i < 9; i++) group.add(part(box(2.3, 0.025, 0.03), LIGHT, [0, -0.85 + i * 0.14, 0.53]));
  group.add(part(box(2.4, 0.42, 0.04), LIGHT, [0, 0.68, 0.5]));
  for (let i = 0; i < 6; i++) {
    group.add(part(cyl(0.08, 0.09, 0.1, 12), HOLE, [-0.95 + i * 0.3, 0.68, 0.56], [Math.PI / 2, 0, 0]));
  }
  group.add(part(sphere(0.06, 8, 6), WHITE, [1.05, 0.68, 0.55]));
  group.add(part(box(0.5, 0.14, 0.03), WHITE, [-0.8, 0.15, 0.53]));
  group.add(part(new THREE.TorusGeometry(0.45, 0.06, 8, 18, Math.PI), MID, [0, 1.0, 0]));
  for (const x of [1.1, -1.1]) group.add(part(box(0.25, 0.1, 0.8), HOLE, [x, -1.05, 0]));

  return {
    group,
    rest: { y: 0.45, x: 0.2 },
    update(t) {
      // It thumps on the beat: four per second.
      const beat = Math.max(0, Math.sin(t * Math.PI * 4)) ** 8;
      group.scale.setScalar(1 + beat * 0.03);
    },
  };
}

export function pedal(): Model {
  const group = new THREE.Group();
  const r = 0.15,
    w = 1.4,
    d = 2.0;
  const s = new THREE.Shape();
  s.moveTo(-w / 2 + r, -d / 2);
  s.lineTo(w / 2 - r, -d / 2);
  s.quadraticCurveTo(w / 2, -d / 2, w / 2, -d / 2 + r);
  s.lineTo(w / 2, d / 2 - r);
  s.quadraticCurveTo(w / 2, d / 2, w / 2 - r, d / 2);
  s.lineTo(-w / 2 + r, d / 2);
  s.quadraticCurveTo(-w / 2, d / 2, -w / 2, d / 2 - r);
  s.lineTo(-w / 2, -d / 2 + r);
  s.quadraticCurveTo(-w / 2, -d / 2, -w / 2 + r, -d / 2);
  group.add(part(extrude(s, 0.45, 0.05), LIGHT, [0, 0, 0], [-Math.PI / 2, 0, 0]));

  for (let i = 0; i < 3; i++) {
    const knob = pivot(
      [-0.42 + i * 0.42, 0.3, -0.6],
      part(cyl(0.14, 0.15, 0.16, 16), DARK),
      part(box(0.03, 0.02, 0.12), WHITE, [0, 0.09, 0.06]),
    );
    knob.rotation.y = (i - 1) * 0.8;
    group.add(knob);
  }
  const led = part(sphere(0.06, 8, 6), WHITE, [0, 0.27, -0.15]);
  group.add(led);
  group.add(part(cyl(0.22, 0.24, 0.08, 6), MID, [0, 0.27, 0.45]));
  group.add(part(cyl(0.12, 0.12, 0.2, 14), WHITE, [0, 0.38, 0.45]));

  for (const x of [1, -1]) {
    group.add(part(cyl(0.08, 0.08, 0.15, 10), DARK, [0.75 * x, 0, -0.3], [0, 0, Math.PI / 2]));
    const path = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.8 * x, 0, -0.3),
      new THREE.Vector3(1.3 * x, -0.05, -0.4),
      new THREE.Vector3(1.7 * x, -0.2, 0.2),
      new THREE.Vector3(2.1 * x, -0.3, 0.9),
    ]);
    group.add(part(new THREE.TubeGeometry(path, 24, 0.05, 6), DARK));
  }

  return {
    group,
    rest: { x: 0.65 },
    update(t) {
      led.visible = t % 1 < 0.6;
    },
  };
}

export function ozzy(): Model {
  const group = new THREE.Group();
  group.add(part(capsule(0.55, 1.9), DARK, [0, -0.35, 0], [0, 0, Math.PI / 2], [1, 1, 0.6]));
  group.add(part(cyl(0.3, 0.34, 0.6), LIGHT, [0, 0.25, 0]));
  // Cross on a chain.
  group.add(part(box(0.02, 0.5, 0.02), MID, [0.12, 0.05, 0.33], [0, 0, 0.25]));
  group.add(part(box(0.02, 0.5, 0.02), MID, [-0.12, 0.05, 0.33], [0, 0, -0.25]));
  group.add(part(box(0.08, 0.42, 0.05), WHITE, [0, -0.35, 0.38]));
  group.add(part(box(0.28, 0.08, 0.05), WHITE, [0, -0.25, 0.38]));

  const lens = (x: number) => [
    part(cyl(0.22, 0.22, 0.03, 24), HOLE, [x, 0, 0], [Math.PI / 2, 0, 0]),
    part(new THREE.TorusGeometry(0.23, 0.03, 6, 24), WHITE, [x, 0, 0]),
  ];
  const glasses = pivot(
    [0, 0.1, 0.8],
    ...lens(0.28),
    ...lens(-0.28),
    part(box(0.14, 0.025, 0.025), WHITE, [0, 0.05, 0]),
    part(box(0.025, 0.025, 0.7), WHITE, [0.52, 0.03, -0.35]),
    part(box(0.025, 0.025, 0.7), WHITE, [-0.52, 0.03, -0.35]),
  );
  const head = pivot(
    [0, 0.55, 0],
    part(sphere(0.78), LIGHT, [0, 0.75, 0], [0, 0, 0], [0.88, 1.05, 0.9]),
    // Hair: a shell over the top and back, and two long curtains down to the shoulders.
    part(sphere(0.86), DARK, [0, 0.88, -0.3], [0, 0, 0], [0.95, 1.05, 0.95]),
    part(box(0.3, 1.9, 0.75), DARK, [0.66, 0.1, -0.05], [0, 0, 0.06]),
    part(box(0.3, 1.9, 0.75), DARK, [-0.66, 0.1, -0.05], [0, 0, -0.06]),
    part(new THREE.ConeGeometry(0.09, 0.28, 8), LIGHT, [0, 0.62, 0.78], [Math.PI / 2, 0, 0]),
    part(box(0.3, 0.04, 0.05), HOLE, [0, 0.38, 0.72]),
    glasses,
  );
  glasses.position.y = 0.82;
  group.add(head);

  return {
    group,
    rest: {},
    update(t, p) {
      // Headbangs in bursts: two seconds on, three off.
      const banging = t % 5 < 2;
      const nod = banging ? Math.max(0, Math.sin(t * 9)) * 0.3 : 0;
      head.rotation.x = nod - p.y * 0.2;
      head.rotation.y += (p.x * 0.5 - head.rotation.y) * 0.1;
    },
  };
}
