// The left-hand stage: one 3D model at a time, drawn as text by three.js' AsciiEffect.
// The model turns to follow the pointer; swapping models shrinks the old one away and grows the new one in.

import * as THREE from 'three';
import { AsciiEffect } from 'three/addons/effects/AsciiEffect.js';
import { RAMP } from './scramble';
import { MODELS, type ModelId } from './models';
import type { Model } from './models/common';

/**
 * Every model is scaled to fit both limits: its longest side at most MAX_SIDE, and its two longest
 * sides averaging (geometric mean) at most MAX_SPAN. The second limit keeps squat, boxy things like
 * the amp or the crest from looking much bigger than long, thin ones like the guitar.
 */
const MAX_SIDE = 3.2;
const MAX_SPAN = 2.4;
const SWAP_MS = 260;

export interface Stage {
  show(id: ModelId): void;
  stop(): void;
}

export interface StageOptions {
  /** false draws a single still frame per show(), as for reduced motion. */
  animate?: boolean;
  /** Camera distance; lower fills a short box. The full-height ascii stage uses the default, 9. */
  distance?: number;
}

export function startStage(el: HTMLElement, onClick: () => void, options: StageOptions = {}): Stage {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0.4, options.distance ?? 9);
  scene.add(new THREE.AmbientLight(0xffffff, 0.35));
  const key = new THREE.DirectionalLight(0xffffff, 2.8);
  key.position.set(4, 6, 5);
  scene.add(key);
  const fill = new THREE.DirectionalLight(0xffffff, 0.9);
  fill.position.set(-5, 1, 4);
  scene.add(fill);
  const rim = new THREE.PointLight(0xffffff, 30);
  rim.position.set(-5, 2, -3);
  scene.add(rim);

  // turntable follows the pointer; inside it, each model sits in its rest pose, centered and scaled.
  const turntable = new THREE.Group();
  scene.add(turntable);

  const renderer = new THREE.WebGLRenderer();
  const effect = new AsciiEffect(renderer, RAMP, { invert: true, resolution: 0.2 });
  effect.domElement.classList.add('ascii-canvas');
  el.prepend(effect.domElement);

  const resize = () => {
    camera.aspect = el.clientWidth / el.clientHeight;
    camera.updateProjectionMatrix();
    effect.setSize(el.clientWidth, el.clientHeight);
  };
  addEventListener('resize', resize);
  resize();

  const pointer = { x: 0, y: 0 };
  const onMove = (e: PointerEvent) => {
    pointer.x = (e.clientX / innerWidth) * 2 - 1;
    pointer.y = (e.clientY / innerHeight) * 2 - 1;
  };
  addEventListener('pointermove', onMove);
  el.addEventListener('click', onClick);

  type Slot = { model: Model; holder: THREE.Group; born: number; leaving?: number };
  let current: Slot | null = null;
  let outgoing: Slot | null = null;
  const now = () => performance.now() / 1000;

  function build(id: ModelId): Slot {
    const model = MODELS[id]();
    model.update?.(0, pointer);
    const box = new THREE.Box3().setFromObject(model.measure ?? model.group);
    const size = box.getSize(new THREE.Vector3());
    const center = box.getCenter(new THREE.Vector3());

    // Centering goes on a wrapper, so models stay free to move their own group when animating.
    const centered = new THREE.Group();
    centered.add(model.group);
    centered.position.copy(center).negate();
    const holder = new THREE.Group();
    holder.add(centered);
    holder.rotation.set(model.rest?.x ?? 0, model.rest?.y ?? 0, model.rest?.z ?? 0);
    const [a, b] = [size.x, size.y, size.z].sort((p, q) => q - p);
    holder.userData.scale = Math.min(MAX_SIDE / a, MAX_SPAN / Math.sqrt(a * b)) * (model.zoom ?? 1);
    holder.scale.setScalar(0.001);
    turntable.add(holder);
    return { model, holder, born: now() };
  }

  function dispose(slot: Slot) {
    turntable.remove(slot.holder);
    slot.holder.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
  }

  const ease = (k: number) => 1 - (1 - k) ** 3;
  const still = options.animate === false || matchMedia('(prefers-reduced-motion: reduce)').matches;

  function draw() {
    const t = now();
    turntable.rotation.y += (pointer.x * 0.7 + Math.sin(t * 0.4) * 0.2 - turntable.rotation.y) * 0.06;
    turntable.rotation.x += (pointer.y * 0.35 - turntable.rotation.x) * 0.06;

    if (outgoing) {
      const k = Math.min(1, (t - outgoing.leaving!) / (SWAP_MS / 1000));
      outgoing.holder.scale.setScalar(outgoing.holder.userData.scale * (1 - ease(k)));
      outgoing.holder.rotation.y += 0.15;
      if (k >= 1) {
        dispose(outgoing);
        outgoing = null;
      }
    }
    if (current) {
      const k = outgoing ? 0 : Math.min(1, (t - current.born) / (SWAP_MS / 1000));
      if (outgoing) current.born = t;
      current.holder.scale.setScalar(Math.max(0.001, current.holder.userData.scale * ease(k)));
      current.model.update?.(t - current.born, pointer);
    }
    effect.render(scene, camera);
  }

  let onScreen = true;
  const io = new IntersectionObserver(([entry]) => (onScreen = entry.isIntersecting));
  io.observe(el);
  let raf = 0;
  const loop = () => {
    if (onScreen) draw();
    raf = requestAnimationFrame(loop);
  };
  if (!still) loop();

  return {
    show(id) {
      if (outgoing) dispose(outgoing);
      outgoing = current ? { ...current, leaving: now() } : null;
      current = build(id);
      if (still) {
        if (outgoing) dispose(outgoing);
        outgoing = null;
        current.holder.scale.setScalar(current.holder.userData.scale);
        current.model.update?.(0, pointer);
        effect.render(scene, camera);
      }
    },
    stop() {
      cancelAnimationFrame(raf);
      io.disconnect();
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onMove);
      el.removeEventListener('click', onClick);
      if (outgoing) dispose(outgoing);
      if (current) dispose(current);
      effect.domElement.remove();
      renderer.dispose();
    },
  };
}
