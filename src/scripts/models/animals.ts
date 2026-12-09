import * as THREE from 'three';
import {
  type Model,
  WHITE,
  LIGHT,
  MID,
  DARK,
  HOLE,
  part,
  pivot,
  taperX,
  torpedo,
  extrude,
  sphere,
  box,
  cyl,
  cone,
  capsule,
} from './common';

const eyes = (x: number, y: number, z: number, r = 0.06) => [
  part(sphere(r, 8, 6), HOLE, [x, y, z]),
  part(sphere(r, 8, 6), HOLE, [x, y, -z]),
];

export function snake(): Model {
  const group = new THREE.Group();
  // A cobra crawling forward: a chain of spheres riding a travelling sine wave along the ground,
  // with the head and neck lifted a little off it.
  const N = 48;
  const ball = sphere(1, 12, 8);
  const segments = Array.from({ length: N }, (_, i) => {
    const m = part(ball, LIGHT);
    m.scale.setScalar(0.26 * (1 - (i / N) * 0.8));
    group.add(m);
    return m;
  });

  const tongue = pivot(
    [0.42, -0.05, 0],
    part(box(0.3, 0.02, 0.035), DARK, [0.15, 0, 0]),
    part(box(0.12, 0.02, 0.03), DARK, [0.34, 0, 0.035], [0, 0.5, 0]),
    part(box(0.12, 0.02, 0.03), DARK, [0.34, 0, -0.035], [0, -0.5, 0]),
  );
  const head = pivot(
    [0, 0, 0],
    part(sphere(0.3), LIGHT, [0.1, 0, 0], [0, 0, 0], [1.5, 0.75, 1.15]),
    ...eyes(0.25, 0.13, 0.2),
    tongue,
  );
  group.add(head);

  const at = (i: number, t: number) => {
    const u = i / N;
    const x = 2.4 - i * 0.11;
    const lift = Math.max(0, 1 - u / 0.15);
    return new THREE.Vector3(x, 0.45 * lift * lift, Math.sin(x * 1.4 + t * 3.2) * 0.75 * (0.4 + u));
  };

  return {
    group,
    rest: { x: 0.85, y: -0.3 },
    zoom: 1.3,
    update(t, p) {
      segments.forEach((s, i) => s.position.copy(at(i, t)));
      const p0 = at(0, t),
        p1 = at(2, t);
      head.position.copy(p0).add(new THREE.Vector3(0.18, 0.04, 0));
      head.rotation.y = Math.atan2(-(p0.z - p1.z), p0.x - p1.x) + p.x * 0.3;
      head.rotation.z = -0.15;
      tongue.visible = t % 1.6 < 0.3;
    },
  };
}

export function dachshund(): Model {
  const group = new THREE.Group();
  group.add(part(capsule(0.5, 2.6), LIGHT, [0, 0, 0], [0, 0, Math.PI / 2]));

  const ear = (z: number) => part(sphere(0.3), MID, [-0.05, -0.2, z], [z > 0 ? 0.25 : -0.25, 0, 0], [0.55, 1.15, 0.18]);
  const head = pivot(
    [1.75, 0.45, 0],
    part(sphere(0.46), LIGHT, [0, 0, 0], [0, 0, 0], [1.1, 0.95, 0.9]),
    part(taperX(capsule(0.22, 0.5).rotateZ(Math.PI / 2), 0.75), LIGHT, [0.55, -0.12, 0]),
    part(sphere(0.1, 8, 6), HOLE, [0.98, -0.08, 0]),
    ...eyes(0.3, 0.14, 0.24, 0.065),
    ear(0.42),
    ear(-0.42),
  );
  group.add(head);

  for (const x of [1.15, -1.15]) {
    for (const z of [0.28, -0.28]) {
      group.add(part(cyl(0.13, 0.12, 0.55), LIGHT, [x, -0.62, z]));
      group.add(part(sphere(0.14, 8, 6), LIGHT, [x + 0.05, -0.9, z], [0, 0, 0], [1.3, 0.6, 1]));
    }
  }
  const tail = pivot([-1.7, 0.15, 0], part(cone(0.09, 0.9, 8), LIGHT, [-0.3, 0.32, 0], [0, 0, 0.8]));
  group.add(tail);

  return {
    group,
    rest: { y: -0.45, x: 0.12 },
    update(t, p) {
      head.rotation.y += (p.x * 0.7 - head.rotation.y) * 0.1;
      head.rotation.z += (-p.y * 0.35 - head.rotation.z) * 0.1;
      tail.rotation.y = Math.sin(t * 12) * 0.55;
      group.position.y = Math.abs(Math.sin(t * 3)) * 0.04;
    },
  };
}

export function crocodile(): Model {
  const group = new THREE.Group();
  // Body and tail are one flattened torpedo, thick at the shoulders and thin at the tail tip.
  group.add(part(torpedo(5.2, 0.62, 20), LIGHT, [-0.7, 0, 0], [0, 0, 0], [1, 0.48, 1]));

  const teeth = (y: number, up: boolean) =>
    Array.from({ length: 8 }, (_, i) =>
      [1, -1].map((z) =>
        part(cone(0.035, 0.11, 5), WHITE, [0.15 + i * 0.17, y, z * 0.24 * (1 - i * 0.055)], [up ? 0 : Math.PI, 0, 0]),
      ),
    ).flat();

  const jaw = pivot([0, -0.1, 0], part(taperX(box(1.55, 0.12, 0.52), 0.5), MID, [0.78, 0, 0]), ...teeth(0.08, true));
  const head = pivot(
    [1.75, 0.02, 0],
    part(sphere(0.4, 14, 10), LIGHT, [0, 0.02, 0], [0, 0, 0], [1.2, 0.6, 1.05]),
    part(taperX(box(1.6, 0.2, 0.56), 0.5), LIGHT, [0.85, 0.04, 0]),
    part(sphere(0.07, 8, 6), LIGHT, [1.6, 0.13, 0.06]),
    part(sphere(0.07, 8, 6), LIGHT, [1.6, 0.13, -0.06]),
    part(sphere(0.13, 10, 8), LIGHT, [0.05, 0.27, 0.2]),
    part(sphere(0.13, 10, 8), LIGHT, [0.05, 0.27, -0.2]),
    part(sphere(0.06, 8, 6), HOLE, [0.13, 0.33, 0.24]),
    part(sphere(0.06, 8, 6), HOLE, [0.13, 0.33, -0.24]),
    ...teeth(-0.08, false),
    jaw,
  );
  group.add(head);

  // Two rows of scutes down the back, following the body as it narrows.
  for (let i = 0; i < 16; i++) {
    const x = 1.2 - i * 0.28;
    const u = (x + 0.7 + 2.6) / 5.2;
    const r = 0.62 * Math.pow(Math.sin(Math.PI * u), 0.75) * (0.55 + 0.45 * u);
    for (const z of i < 9 ? [0.12, -0.12] : [0]) {
      group.add(part(box(0.14, 0.09, 0.08), MID, [x, r * 0.48 + 0.02, z * Math.min(1, r * 2)]));
    }
  }

  // Legs stick out sideways and bend down to the ground; they swing as it walks.
  const legs: THREE.Group[] = [];
  for (const [x, phase] of [
    [1.0, 0],
    [-0.55, Math.PI],
  ]) {
    for (const z of [1, -1]) {
      const leg = pivot(
        [x, -0.05, 0.42 * z],
        part(capsule(0.12, 0.35), LIGHT, [0, -0.05, 0.22 * z], [Math.PI / 2 - 0.5 * z, 0, 0]),
        part(capsule(0.1, 0.25), LIGHT, [0, -0.22, 0.45 * z]),
        part(sphere(0.15, 8, 6), LIGHT, [0.08, -0.38, 0.5 * z], [0, 0, 0], [1.4, 0.4, 1.1]),
      );
      leg.userData.phase = phase + (z > 0 ? 0 : Math.PI);
      group.add(leg);
      legs.push(leg);
    }
  }

  return {
    group,
    rest: { x: 0.8, y: -0.45 },
    zoom: 1.3,
    update(t, p) {
      head.rotation.y += (p.x * 0.3 - head.rotation.y) * 0.08;
      for (const leg of legs) leg.rotation.y = Math.sin(t * 2.4 + leg.userData.phase) * 0.35;
      group.rotation.y = Math.sin(t * 1.2) * 0.06;
      // Rests slightly open and snaps every three seconds.
      const k = (t % 3) / 3;
      jaw.rotation.z = -0.12 - (k > 0.75 ? Math.sin(((k - 0.75) / 0.25) * Math.PI) * 0.5 : 0);
    },
  };
}

function finShape(points: [number, number][]): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(...points[0]);
  for (let i = 1; i < points.length; i += 2) s.quadraticCurveTo(...points[i], ...(points[i + 1] ?? points[0]));
  return s;
}

export function shark(): Model {
  const group = new THREE.Group();
  group.add(part(torpedo(4, 0.62), LIGHT, [0, 0, 0], [0, 0, 0], [1, 1, 0.85]));

  const dorsal = finShape([
    [0.45, 0],
    [0.15, 0.55],
    [-0.35, 1.0],
    [-0.2, 0.4],
    [-0.45, 0],
  ]);
  group.add(part(extrude(dorsal, 0.06, 0.02), LIGHT, [0.1, 0.4, 0]));
  const pectoral = finShape([
    [0.25, 0],
    [-0.1, -0.2],
    [-0.55, -0.75],
    [-0.15, -0.25],
    [-0.25, 0],
  ]);
  for (const z of [1, -1]) {
    group.add(part(extrude(pectoral, 0.05, 0.02), LIGHT, [0.75, -0.3, 0.42 * z], [0.6 * -z, 0.35 * z, 0]));
  }
  const caudal = finShape([
    [0.1, 0.05],
    [-0.3, 0.5],
    [-0.55, 1.05],
    [-0.4, 0.3],
    [-0.2, 0],
    [-0.4, -0.25],
    [-0.45, -0.7],
    [-0.25, -0.3],
    [0.1, -0.05],
  ]);
  const tail = pivot([-1.85, 0, 0], part(extrude(caudal, 0.06, 0.02), LIGHT));
  group.add(tail);

  group.add(...eyes(1.35, 0.15, 0.3, 0.055));
  group.add(part(box(0.35, 0.04, 0.4), HOLE, [1.45, -0.27, 0], [0, 0, -0.15]));
  for (let i = 0; i < 4; i++) {
    for (const z of [0.47, -0.47]) group.add(part(box(0.02, 0.3, 0.02), DARK, [0.95 - i * 0.1, 0, z * (1 - i * 0.04)]));
  }

  return {
    group,
    rest: { y: -0.5, x: 0.15 },
    update(t) {
      tail.rotation.y = Math.sin(t * 3) * 0.4;
      group.rotation.y = Math.sin(t * 3 + 1) * 0.06;
      group.position.y = Math.sin(t * 1.2) * 0.08;
    },
  };
}

export function orca(): Model {
  const group = new THREE.Group();
  group.add(part(torpedo(4, 0.78), MID));
  // White belly and the eye patch: lighter shapes pressed into the dark body.
  group.add(part(sphere(1, 16, 10), WHITE, [0.55, -0.42, 0], [0, 0, 0.05], [1.45, 0.32, 0.5]));
  for (const z of [1, -1]) {
    group.add(part(sphere(1, 12, 8), WHITE, [1.05, 0.2, 0.55 * z], [0, 0.35 * z, 0.15], [0.33, 0.11, 0.1]));
  }

  const dorsal = finShape([
    [0.35, 0],
    [0.1, 0.8],
    [-0.05, 1.4],
    [-0.15, 0.6],
    [-0.4, 0],
  ]);
  group.add(part(extrude(dorsal, 0.08, 0.02), MID, [0, 0.55, 0]));
  for (const z of [1, -1]) {
    group.add(part(sphere(1, 12, 8), MID, [0.65, -0.45, 0.6 * z], [0.5 * z, 0.3 * z, -0.5], [0.45, 0.1, 0.22]));
  }
  const flukes = pivot(
    [-1.85, 0, 0],
    part(sphere(1, 12, 8), MID, [-0.25, 0, 0.35], [0, -0.45, 0], [0.38, 0.05, 0.3]),
    part(sphere(1, 12, 8), MID, [-0.25, 0, -0.35], [0, 0.45, 0], [0.38, 0.05, 0.3]),
  );
  group.add(flukes);
  group.add(...eyes(1.3, 0.12, 0.46, 0.045));

  return {
    group,
    rest: { y: -0.5, x: 0.15 },
    update(t) {
      flukes.rotation.z = Math.sin(t * 2.2) * 0.35;
      group.rotation.z = Math.sin(t * 2.2 - 1) * 0.06;
      group.position.y = Math.sin(t * 1.1) * 0.12;
    },
  };
}
