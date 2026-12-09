import * as THREE from 'three';
import {
  type Model,
  WHITE,
  LIGHT,
  MID,
  DARK,
  HOLE,
  PAPER,
  PAPER_DIM,
  part,
  pivot,
  extrude,
  sphere,
  box,
  cyl,
  capsule,
} from './common';

/** The sash runs from the top left down to the bottom right, as on the shirt. */
const SASH_ANGLE = 0.74;

/**
 * Club crest as a medal in low relief, half 2D and half 3D: a raised white rim around the black
 * field, the white sash, and the caravel with the cross on its sail, each a thin layer standing
 * a little proud of the one behind it.
 */
export function crest(): Model {
  const group = new THREE.Group();
  const shield = (k: number, path: THREE.Path = new THREE.Shape()) => {
    path.moveTo(-1 * k, 1.2 * k);
    path.lineTo(1 * k, 1.2 * k);
    path.lineTo(1 * k, -0.2 * k);
    path.quadraticCurveTo(1 * k, -1.0 * k, 0, -1.4 * k);
    path.quadraticCurveTo(-1 * k, -1.0 * k, -1 * k, -0.2 * k);
    path.lineTo(-1 * k, 1.2 * k);
    return path;
  };
  const rim = shield(1.1) as THREE.Shape;
  rim.holes.push(shield(1, new THREE.Path()));
  group.add(part(extrude(rim, 0.22, 0.02), WHITE));
  group.add(part(extrude(shield(1) as THREE.Shape, 0.1, 0), DARK, [0, 0, -0.03]));

  // The sash, top left to bottom right, cut to stay inside the field.
  const sash = new THREE.Shape();
  sash.moveTo(-1, 1.2);
  sash.lineTo(-0.6, 1.2);
  sash.lineTo(1, -0.3);
  sash.lineTo(0.76, -0.8);
  sash.lineTo(-1, 0.85);
  sash.lineTo(-1, 1.2);
  group.add(part(extrude(sash, 0.04, 0), WHITE, [0, 0, 0.05]));

  const hull = new THREE.Shape();
  hull.moveTo(-0.6, 0);
  hull.lineTo(0.6, 0);
  hull.quadraticCurveTo(0.5, -0.28, 0.3, -0.32);
  hull.lineTo(-0.35, -0.32);
  hull.quadraticCurveTo(-0.55, -0.28, -0.6, 0);
  const sail = new THREE.Shape();
  sail.moveTo(-0.34, 0);
  sail.quadraticCurveTo(-0.4, 0.3, -0.34, 0.62);
  sail.lineTo(0.34, 0.62);
  sail.quadraticCurveTo(0.4, 0.3, 0.34, 0);
  sail.lineTo(-0.34, 0);
  // Cross with flared arms.
  const cross = new THREE.Shape();
  const arm = [
    [-0.05, 0.05],
    [-0.09, 0.2],
    [0.09, 0.2],
    [0.05, 0.05],
    [0.2, 0.09],
    [0.2, -0.09],
    [0.05, -0.05],
    [0.09, -0.2],
    [-0.09, -0.2],
    [-0.05, -0.05],
    [-0.2, -0.09],
    [-0.2, 0.09],
  ];
  cross.moveTo(arm[0][0], arm[0][1]);
  for (const [x, y] of arm.slice(1)) cross.lineTo(x, y);
  cross.lineTo(arm[0][0], arm[0][1]);

  const ship = pivot(
    [0.02, -0.2, 0.1],
    part(extrude(hull, 0.06, 0.01), LIGHT),
    part(box(0.05, 0.95, 0.05), LIGHT, [0, 0.5, 0]),
    part(extrude(sail, 0.03, 0), WHITE, [0, 0.18, 0.05]),
    part(extrude(cross, 0.03, 0), HOLE, [0, 0.49, 0.08]),
    part(box(0.22, 0.1, 0.02), LIGHT, [0.12, 1.0, 0], [0, 0, -0.15]),
  );
  group.add(ship);

  return {
    group,
    rest: {},
    update(t) {
      // Mostly flat to the viewer: a slow wobble shows the relief without turning it side-on.
      group.rotation.y = Math.sin(t * 0.8) * 0.18;
      group.rotation.x = Math.sin(t * 0.6) * 0.06;
    },
  };
}

/** Roberto Dinamite: the black shirt with the white sash and the 10 on the back, and a lit stick of dynamite. */
export function dinamite(): Model {
  const group = new THREE.Group();
  const s = new THREE.Shape();
  s.moveTo(-0.35, 1.1);
  s.quadraticCurveTo(0, 0.85, 0.35, 1.1);
  s.lineTo(0.9, 0.95);
  s.lineTo(1.4, 0.45);
  s.lineTo(1.1, 0.15);
  s.lineTo(0.85, 0.4);
  s.lineTo(0.85, -1.2);
  s.lineTo(-0.85, -1.2);
  s.lineTo(-0.85, 0.4);
  s.lineTo(-1.1, 0.15);
  s.lineTo(-1.4, 0.45);
  s.lineTo(-0.9, 0.95);
  s.closePath();

  const shirt = new THREE.Group();
  shirt.add(part(extrude(s, 0.2, 0.05), DARK));
  shirt.add(part(box(0.42, 2.2, 0.32), WHITE, [0, -0.1, 0], [0, 0, SASH_ANGLE]));

  // The 10, on the back: a bar and an oval ring.
  const ring = new THREE.Shape();
  ring.absellipse(0, 0, 0.28, 0.42, 0, Math.PI * 2, false, 0);
  const holePath = new THREE.Path();
  holePath.absellipse(0, 0, 0.15, 0.29, 0, Math.PI * 2, true, 0);
  ring.holes.push(holePath);
  const ten = pivot(
    [0, 0.05, -0.17],
    part(box(0.14, 0.84, 0.06), WHITE, [-0.32, 0, 0]),
    part(extrude(ring, 0.06, 0), WHITE, [0.15, 0, 0]),
  );
  ten.rotation.y = Math.PI;
  shirt.add(ten);
  group.add(shirt);

  const spark = part(sphere(0.09, 8, 6), WHITE, [0, 0.95, 0]);
  const stick = pivot(
    [1.65, -0.55, 0.3],
    part(cyl(0.16, 0.16, 1.1, 14), LIGHT),
    part(cyl(0.165, 0.165, 0.12, 14), DARK, [0, 0.25, 0]),
    part(cyl(0.165, 0.165, 0.12, 14), DARK, [0, -0.25, 0]),
    part(
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(0, 0.55, 0),
          new THREE.Vector3(0.08, 0.75, 0),
          new THREE.Vector3(-0.02, 0.92, 0),
        ]),
        10,
        0.02,
        5,
      ),
      MID,
    ),
    spark,
  );
  stick.rotation.z = -0.35;
  group.add(stick);

  return {
    group,
    rest: {},
    update(t) {
      // Eases round to show the 10 on the back, holds, and turns back to the front.
      shirt.rotation.y = THREE.MathUtils.lerp(
        0,
        Math.PI,
        (1 - Math.cos(Math.min(1, Math.max(0, Math.sin(t * 0.5) * 2)) * Math.PI)) / 2,
      );
      spark.scale.setScalar(0.6 + Math.random() * 0.9);
    },
  };
}

/** Juninho's free kick: the ball curls over the wall into the top corner. */
export function freeKick(): Model {
  const group = new THREE.Group();
  const post = (x: number) => part(cyl(0.05, 0.05, 1.6, 8), WHITE, [x, 0.8, -1.6]);
  group.add(post(1.7), post(-1.7));
  group.add(part(cyl(0.05, 0.05, 3.45, 8), WHITE, [0, 1.6, -1.6], [0, 0, Math.PI / 2]));
  group.add(part(box(3.4, 1.6, 0.02), MID, [0, 0.8, -2.2]));
  group.add(part(box(3.4, 0.02, 0.6), MID, [0, 1.6, -1.9]));

  for (let i = 0; i < 4; i++) {
    const x = -0.45 + i * 0.3;
    group.add(part(capsule(0.13, 0.55), WHITE, [x, 0.42, 0.1]));
    group.add(part(sphere(0.12, 10, 8), WHITE, [x, 0.95, 0.1]));
  }

  const path = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.3, 0.12, 2.2),
    new THREE.Vector3(-0.9, 1.1, 0.9),
    new THREE.Vector3(-0.2, 1.55, -0.3),
    new THREE.Vector3(1.35, 1.4, -1.6),
  ]);
  for (let i = 1; i < 14; i++) group.add(part(sphere(0.045, 6, 4), WHITE, path.getPoint(i / 14).toArray()));
  const ball = part(new THREE.IcosahedronGeometry(0.2, 1), WHITE);
  group.add(ball);

  return {
    group,
    rest: { x: 0.35, y: 0.45 },
    update(t) {
      // 1.4 s of flight, then it rests in the net before the next one.
      const k = Math.min(1, (t % 3) / 1.4);
      ball.position.copy(path.getPoint(k));
      ball.rotation.set(t * 8, t * 5, 0);
    },
  };
}

/** The 1924 letter, sealed, with the quill that signed it. */
export function letter(): Model {
  const group = new THREE.Group();
  const sheet = new THREE.PlaneGeometry(2.1, 2.9, 12, 16);
  const pos = sheet.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i),
      y = pos.getY(i);
    // A slight wave across the paper and a curled top-right corner.
    const curl = Math.max(0, x + y - 2.0) ** 2 * 0.5;
    pos.setZ(i, Math.sin(y * 1.4) * 0.04 + curl);
  }
  sheet.computeVertexNormals();
  const paper = part(sheet, PAPER_DIM);
  group.add(paper);

  group.add(part(box(0.9, 0.06, 0.02), HOLE, [0.4, 1.15, 0.06]));
  for (let i = 0; i < 9; i++) {
    const w = 1.5 - ((i * 37) % 5) * 0.08;
    group.add(part(box(w, 0.05, 0.02), HOLE, [-0.75 + w / 2, 0.75 - i * 0.2, 0.06]));
  }
  const sign = new THREE.CatmullRomCurve3(
    Array.from({ length: 9 }, (_, i) => new THREE.Vector3(0.15 + i * 0.09, -1.05 + Math.sin(i * 1.7) * 0.07, 0.05)),
  );
  group.add(part(new THREE.TubeGeometry(sign, 40, 0.025, 4), HOLE));
  group.add(part(cyl(0.22, 0.22, 0.07, 18), DARK, [-0.6, -1.0, 0.06], [Math.PI / 2, 0, 0]));

  const feather = new THREE.Shape();
  feather.moveTo(0, 0);
  feather.quadraticCurveTo(0.22, 0.7, 0, 1.5);
  feather.quadraticCurveTo(-0.16, 0.7, 0, 0);
  const quill = pivot(
    [1.0, -1.0, 0.3],
    part(cyl(0.015, 0.02, 0.6, 6), WHITE, [0, 0.3, 0]),
    part(new THREE.ShapeGeometry(feather, 12), PAPER, [0, 0.45, 0]),
  );
  quill.rotation.set(0.3, 0, 0.55);
  group.add(quill);

  return {
    group,
    // Sized and centered on the sheet alone, so the quill hanging off its corner doesn't push it down.
    measure: paper,
    rest: { x: -0.35, y: 0.3 },
    update(t) {
      quill.position.x = 1.0 + Math.sin(t * 3) * 0.05;
      group.rotation.y = Math.sin(t * 0.7) * 0.25;
    },
  };
}
