"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";

// The guide as a blocky voxel person, two blocks tall: pixel-art boxes built
// in code (no model files), wearing the owner's outfit: short dark hair,
// glasses, white tee, khaki trousers, white sneakers. Limbs swing when the
// guide walks, the head bobs while talking, and a click gets a wave.

type Props = { walking: boolean; dir: 1 | -1; hop: number; talk: string; still: boolean };

const C = {
  H: "#2a1f19", // hair
  h: "#3a2b22", // hair highlight
  S: "#c98f68", // skin
  s: "#b57c57", // skin shade
  G: "#18181a", // glasses frame
  W: "#f4f4f2", // eye white
  P: "#3b2a20", // pupil
  M: "#8a4f3c", // mouth
  T: "#eeedea", // tee
  t: "#d9d8d3", // tee shade
  K: "#b9a27a", // khaki
  k: "#a38e68", // khaki shade
  F: "#f1f1ef", // sneaker
  f: "#9a9a98", // sole
};

// A face texture from rows of palette letters; a little per-pixel noise keeps
// flat areas from looking like plastic.
function face(THREE: typeof THREE_NS, rows: string[]) {
  const h = rows.length;
  const w = rows[0].length;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  let seed = (rows.join("").length * 7919) % 2147483647 || 1;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const col = new THREE.Color(C[rows[y][x] as keyof typeof C]);
      col.offsetHSL(0, 0, (rnd() - 0.5) * 0.02);
      c.fillStyle = `#${col.getHexString()}`;
      c.fillRect(x, y, 1, 1);
    }
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  return tex;
}

const fill = (ch: string, w: number, h: number) => Array.from({ length: h }, () => ch.repeat(w));

// Box face order in three.js: +x, -x, +y (top), -y (bottom), +z (front), -z (back)
function part(THREE: typeof THREE_NS, size: [number, number, number], faces: string[][]) {
  const mats = faces.map((rows) => new THREE.MeshLambertMaterial({ map: face(THREE, rows) }));
  return new THREE.Mesh(new THREE.BoxGeometry(...size), mats);
}

function buildPerson(THREE: typeof THREE_NS) {
  const px = 1.8 / 32; // 32 pixels tall, 1.8 m
  const head = part(THREE, [8 * px, 8 * px, 8 * px], [
    ["HHHHHHHH", "HHHHHHHH", "HHHHHHSS", "HHHHHSSS", "HHHHSSSS", "HHHHSSSS", "HHHSSSSS", "HHHSSSSS"],
    ["HHHHHHHH", "HHHHHHHH", "SSHHHHHH", "SSSHHHHH", "SSSSHHHH", "SSSSHHHH", "SSSSSHHH", "SSSSSHHH"],
    ["HHhHHHHH", "HHHHHhHH", "HhHHHHHH", "HHHHHHhH", "HHHHhHHH", "HhHHHHHH", "HHHHHHhH", "HHhHHHHH"],
    fill("S", 8, 8),
    ["HHHhHHHH", "HHHHHHHH", "HSSSSSSH", "SGGGGGGS", "SWPGGPWS", "SGGSSGGS", "SSSssSSS", "SSMMMMSS"],
    ["HHHHHHHH", "HHHhHHHH", "HHHHHHHH", "HHHHHhHH", "HHHHHHHH", "HhHHHHHH", "HHHHHHHH", "sSSSSSSs"],
  ]);
  const teeSide = ["TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "TTTT", "tttt"];
  const body = part(THREE, [8 * px, 12 * px, 4 * px], [
    teeSide,
    teeSide,
    ["TTSSSSTT", "TTTSSTTT", "TTTTTTTT", "TTTTTTTT"],
    fill("t", 8, 4),
    ["TTTSSTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "tttttttt"],
    ["TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "TTTTTTTT", "tttttttt"],
  ]);
  const armRows = ["TTTT", "TTTT", "TTTT", "tttt", "SSSS", "SSSS", "SSSS", "SSSS", "SSSS", "SSSS", "SSSS", "ssss"];
  const arm = () => part(THREE, [4 * px, 12 * px, 4 * px], [armRows, armRows, fill("T", 4, 4), fill("s", 4, 4), armRows, armRows]);
  const legRows = ["KKKK", "KKKK", "KKKK", "KKKK", "KKKK", "KKKK", "KKKK", "KKKK", "kkkk", "FFFF", "FFFF", "ffff"];
  const leg = () => part(THREE, [4 * px, 12 * px, 4 * px], [legRows, legRows, fill("K", 4, 4), fill("f", 4, 4), legRows, legRows]);

  // pivots at the neck, shoulders and hips so limbs swing like a person's
  const root = new THREE.Group();
  const hips = 12 * px;
  const pivot = (mesh: THREE_NS.Mesh, x: number, y: number, drop: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    mesh.position.y = -drop;
    g.add(mesh);
    root.add(g);
    return g;
  };
  body.position.y = hips + 6 * px;
  root.add(body);
  const headG = new THREE.Group();
  headG.position.y = hips + 12 * px;
  head.position.y = 4 * px;
  headG.add(head);
  root.add(headG);
  const armL = pivot(arm(), 6 * px, hips + 10 * px, 4 * px);
  const armR = pivot(arm(), -6 * px, hips + 10 * px, 4 * px);
  const legL = pivot(leg(), 2 * px, hips, 6 * px);
  const legR = pivot(leg(), -2 * px, hips, 6 * px);
  return { root, headG, armL, armR, legL, legR };
}

type Rig = {
  setWalking: (on: boolean) => void;
  face: (yaw: number) => void;
  wave: () => void;
  talk: () => void;
  setRunning: (on: boolean) => void;
  dispose: () => void;
};

export function Avatar3D({ walking, dir, hop, talk, still }: Props) {
  const ref = useRef<HTMLCanvasElement>(null);
  const rig = useRef<Rig | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let dead = false;
    (async () => {
      const THREE = await import("three");
      if (dead) return;
      let renderer: THREE_NS.WebGLRenderer;
      try {
        renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
      } catch {
        setFailed(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(20, 0.42, 0.1, 50);
      camera.position.set(0, 1.05, 6.4);
      camera.lookAt(0, 0.95, 0);
      scene.add(new THREE.HemisphereLight("#ffffff", "#8a9488", 2.1));
      const key = new THREE.DirectionalLight("#fff3e2", 1.5);
      key.position.set(2.5, 4, 3);
      scene.add(key);

      const p = buildPerson(THREE);
      const holder = new THREE.Group();
      holder.add(p.root);
      scene.add(holder);

      let walk = false;
      let walkAmt = 0; // eases in and out so steps never snap
      let phase = 0;
      let waveT = -1;
      let talkT = -1;
      let yaw = 0.35;
      let yawTo = 0.35;
      let running = true;
      let raf = 0;
      const clock = new THREE.Clock();
      const pose = (dt: number) => {
        const t = clock.elapsedTime;
        walkAmt += ((walk ? 1 : 0) - walkAmt) * Math.min(1, dt * 6);
        phase += dt * 7.5 * walkAmt;
        const swing = Math.sin(phase) * 0.75 * walkAmt;
        const breathe = Math.sin(t * 1.8) * 0.04 * (1 - walkAmt);
        p.legL.rotation.x = swing;
        p.legR.rotation.x = -swing;
        p.armL.rotation.x = -swing + breathe;
        p.armR.rotation.x = swing - breathe;
        p.armL.rotation.z = 0.05 + Math.abs(breathe) * 0.5;
        p.armR.rotation.z = -0.05 - Math.abs(breathe) * 0.5;
        p.root.position.y = Math.abs(Math.cos(phase)) * 0.04 * walkAmt;
        // idle: the head looks around a little
        p.headG.rotation.y = Math.sin(t * 0.5) * 0.25 * (1 - walkAmt);
        p.headG.rotation.x = 0;
        if (talkT >= 0) {
          talkT += dt;
          p.headG.rotation.x = Math.sin(talkT * 9) * 0.06;
          p.armR.rotation.x -= (Math.sin(talkT * 3) * 0.35 + 0.3) * (1 - walkAmt);
          if (talkT > 2.6) talkT = -1;
        }
        if (waveT >= 0) {
          waveT += dt;
          const up = Math.min(1, waveT * 5) * Math.min(1, Math.max(0, (1.6 - waveT) * 5));
          p.armL.rotation.z = 0.05 + up * 2.6 + Math.sin(waveT * 14) * 0.25 * up;
          p.armL.rotation.x = 0;
          p.root.position.y += Math.max(0, Math.sin((Math.min(waveT, 0.4) * Math.PI) / 0.4)) * 0.12;
          if (waveT > 1.6) waveT = -1;
        }
      };
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!running) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        yaw += (yawTo - yaw) * Math.min(1, dt * 5);
        holder.rotation.y = yaw;
        pose(dt);
        renderer.render(scene, camera);
      };
      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      const ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();
      raf = requestAnimationFrame(frame);

      rig.current = {
        setWalking: (on) => (walk = on),
        face: (y) => (yawTo = y),
        wave: () => (waveT = 0),
        talk: () => (talkT = 0),
        setRunning: (on) => {
          running = on;
          if (on) clock.getDelta();
          else renderer.render(scene, camera);
        },
        dispose: () => {
          cancelAnimationFrame(raf);
          ro.disconnect();
          scene.traverse((o) => {
            const m = o as THREE_NS.Mesh;
            m.geometry?.dispose();
            const mats = (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) as THREE_NS.MeshLambertMaterial[];
            for (const mat of mats) {
              mat.map?.dispose();
              mat.dispose();
            }
          });
          renderer.dispose();
          renderer.forceContextLoss();
        },
      };
      rig.current.setRunning(!still);
    })().catch(() => setFailed(true));
    return () => {
      dead = true;
      rig.current?.dispose();
      rig.current = null;
    };
    // the rig is built once; props below drive it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    rig.current?.setRunning(!still);
  }, [still]);

  useEffect(() => {
    const r = rig.current;
    if (!r) return;
    r.setWalking(walking);
    r.face(walking ? dir * 1.35 : 0.35 * dir);
  }, [walking, dir]);

  useEffect(() => {
    if (hop) rig.current?.wave();
  }, [hop]);

  useEffect(() => {
    if (!walking && talk) rig.current?.talk();
    // a new line comes with a little talking gesture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [talk]);

  if (failed) return null;
  return <canvas ref={ref} className="w-avatar3d" aria-hidden />;
}
