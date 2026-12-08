"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";

// The guide as a blocky voxel person, two blocks tall, built in code (no model
// files). Clean 16 px pixel art with the owner's outfit: dark side-parted hair,
// glasses, white tee, khaki trousers, white sneakers. Shading is baked per
// face so it reads crisply on any scene. Jointed at elbows and knees; every
// joint eases toward its target, so walking, idling, talking and waving blend
// instead of snapping.

type Props = { walking: boolean; dir: 1 | -1; hop: number; talk: string; still: boolean };

const COL = {
  hair: "#251b16",
  hairHi: "#3b2c23",
  skin: "#c8906b",
  skinSh: "#b47e5b",
  skinDk: "#9c6a4b",
  frame: "#141416",
  white: "#f6f5f2",
  iris: "#3a271d",
  glint: "#ffffff",
  mouth: "#7a4434",
  mouthIn: "#43201a",
  tee: "#f1f0ec",
  teeSh: "#dedcd6",
  teeRib: "#cfcdc6",
  khaki: "#bba57d",
  khakiSh: "#a69069",
  khakiDk: "#8f7a56",
  shoe: "#f3f3f1",
  shoeSh: "#d6d6d3",
  lace: "#a9a9a6",
  sole: "#7b7b78",
};

type Paint = (x: number, y: number, w: number, h: number, c: string) => void;

function makeTex(THREE: typeof THREE_NS, w: number, h: number, draw: (p: Paint) => void) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  draw((x, y, ww, hh, col) => {
    c.fillStyle = col;
    c.fillRect(x, y, ww, hh);
  });
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}

/* ---------------- pixel art (16 texels per 8 body units) ---------------- */

function drawFace(p: Paint, opts: { blink: boolean; open: boolean }) {
  p(0, 0, 16, 16, COL.skin);
  // side-parted hair with a fringe sweeping to one side
  p(0, 0, 16, 4, COL.hair);
  p(0, 4, 2, 3, COL.hair);
  p(14, 4, 2, 3, COL.hair);
  p(2, 4, 8, 1, COL.hair);
  p(3, 5, 4, 1, COL.hair);
  p(4, 1, 3, 1, COL.hairHi);
  p(10, 2, 3, 1, COL.hairHi);
  // brows
  p(3, 6, 4, 1, COL.hair);
  p(9, 6, 4, 1, COL.hair);
  // glasses
  for (const x0 of [2, 9]) {
    p(x0, 7, 5, 1, COL.frame);
    p(x0, 10, 5, 1, COL.frame);
    p(x0, 7, 1, 4, COL.frame);
    p(x0 + 4, 7, 1, 4, COL.frame);
  }
  p(7, 8, 2, 1, COL.frame);
  p(0, 8, 2, 1, COL.frame);
  p(14, 8, 2, 1, COL.frame);
  // eyes
  if (opts.blink) {
    p(3, 9, 3, 1, COL.skinDk);
    p(10, 9, 3, 1, COL.skinDk);
  } else {
    p(3, 8, 1, 2, COL.white);
    p(4, 8, 2, 2, COL.iris);
    p(4, 8, 1, 1, COL.glint);
    p(12, 8, 1, 2, COL.white);
    p(10, 8, 2, 2, COL.iris);
    p(10, 8, 1, 1, COL.glint);
  }
  // nose and cheeks
  p(7, 11, 2, 1, COL.skinSh);
  p(7, 12, 2, 1, COL.skinDk);
  // mouth
  if (opts.open) {
    p(6, 13, 4, 2, COL.mouthIn);
    p(6, 13, 4, 1, COL.white);
  } else {
    p(6, 13, 4, 1, COL.mouth);
    p(5, 12, 1, 1, COL.skinSh);
    p(10, 12, 1, 1, COL.skinSh);
  }
  p(0, 15, 16, 1, COL.skinSh);
}

// side of the head; `front` is the texel column that meets the face
function drawHeadSide(p: Paint, frontLeft: boolean) {
  const X = (x: number, w = 1) => (frontLeft ? x : 16 - x - w);
  p(0, 0, 16, 16, COL.skin);
  p(0, 0, 16, 5, COL.hair);
  p(X(6), 5, 10, 9, COL.hair); // back half
  p(X(4), 5, 2, 4, COL.hair); // sideburn
  p(X(10), 2, 3, 1, COL.hairHi);
  p(X(7), 8, 2, 4, COL.skinSh); // ear
  p(X(7), 9, 1, 2, COL.skinDk);
  p(X(0), 8, 7, 1, COL.frame); // glasses arm
  p(0, 15, 16, 1, COL.skinSh);
}

function drawHeadBack(p: Paint) {
  p(0, 0, 16, 16, COL.hair);
  p(3, 3, 4, 1, COL.hairHi);
  p(9, 6, 4, 1, COL.hairHi);
  p(5, 10, 3, 1, COL.hairHi);
  p(0, 14, 16, 2, COL.skinSh);
}

function drawHeadTop(p: Paint) {
  p(0, 0, 16, 16, COL.hair);
  p(6, 0, 1, 16, COL.skinSh); // the parting
  p(2, 3, 3, 1, COL.hairHi);
  p(9, 5, 4, 1, COL.hairHi);
  p(3, 10, 3, 1, COL.hairHi);
  p(10, 12, 3, 1, COL.hairHi);
}

function drawTeeFront(p: Paint) {
  p(0, 0, 16, 24, COL.tee);
  p(6, 0, 4, 2, COL.skin); // neck opening
  p(5, 0, 1, 2, COL.teeRib);
  p(10, 0, 1, 2, COL.teeRib);
  p(6, 2, 4, 1, COL.teeRib);
  p(0, 0, 1, 24, COL.teeSh);
  p(15, 0, 1, 24, COL.teeSh);
  p(4, 9, 1, 3, COL.teeSh); // soft folds
  p(11, 14, 1, 3, COL.teeSh);
  p(0, 22, 16, 2, COL.teeSh); // hem
}

function drawTeeBack(p: Paint) {
  p(0, 0, 16, 24, COL.tee);
  p(5, 0, 6, 1, COL.teeRib);
  p(0, 0, 1, 24, COL.teeSh);
  p(15, 0, 1, 24, COL.teeSh);
  p(7, 6, 1, 6, COL.teeSh);
  p(0, 22, 16, 2, COL.teeSh);
}

function drawTeeSide(p: Paint) {
  p(0, 0, 8, 24, COL.tee);
  p(3, 0, 2, 24, COL.teeSh); // side seam
  p(0, 22, 8, 2, COL.teeSh);
}

function drawTeeTop(p: Paint) {
  p(0, 0, 16, 8, COL.tee);
  p(6, 2, 4, 4, COL.skin);
}

function drawUpperArm(p: Paint) {
  p(0, 0, 8, 12, COL.skin);
  p(0, 0, 8, 6, COL.tee);
  p(0, 5, 8, 1, COL.teeRib); // sleeve hem
  p(0, 6, 8, 1, COL.skinSh); // shadow under the sleeve
}

function drawForearm(p: Paint) {
  p(0, 0, 8, 12, COL.skin);
  p(0, 8, 8, 4, COL.skinSh); // hand
  p(2, 11, 1, 1, COL.skinDk);
  p(5, 11, 1, 1, COL.skinDk);
}

function drawThigh(p: Paint, front: boolean) {
  p(0, 0, 8, 12, COL.khaki);
  if (front) {
    p(0, 0, 3, 1, COL.khakiDk); // pocket line
    p(2, 1, 1, 2, COL.khakiDk);
  }
  p(0, 11, 8, 1, COL.khakiSh);
}

function drawShin(p: Paint, front: boolean) {
  p(0, 0, 8, 12, COL.khaki);
  p(0, 5, 8, 1, COL.khakiDk); // cuff
  p(0, 6, 8, 6, COL.shoe);
  if (front) {
    p(2, 7, 4, 1, COL.lace);
    p(2, 9, 4, 1, COL.lace);
  }
  p(0, 10, 8, 1, COL.shoeSh);
  p(0, 11, 8, 1, COL.sole);
}

/* ---------------- model ---------------- */

// baked light per face: +x, -x, top, bottom, front, back
const SHADE = [0.86, 0.86, 1.0, 0.62, 0.98, 0.78];

function box(THREE: typeof THREE_NS, size: [number, number, number], faces: THREE_NS.Texture[]) {
  const mats = faces.map((map, i) => {
    const m = new THREE.MeshBasicMaterial({ map });
    m.color.setScalar(SHADE[i]);
    return m;
  });
  return new THREE.Mesh(new THREE.BoxGeometry(...size), mats);
}

function buildPerson(THREE: typeof THREE_NS) {
  const u = 1.8 / 32; // 32 units tall, 1.8 m
  const T = (w: number, h: number, d: (p: Paint) => void) => makeTex(THREE, w, h, d);

  const faceOpen = T(16, 16, (p) => drawFace(p, { blink: false, open: false }));
  const faceTalk = T(16, 16, (p) => drawFace(p, { blink: false, open: true }));
  const faceBlink = T(16, 16, (p) => drawFace(p, { blink: true, open: false }));
  const head = box(THREE, [8 * u, 8 * u, 8 * u], [
    T(16, 16, (p) => drawHeadSide(p, false)),
    T(16, 16, (p) => drawHeadSide(p, true)),
    T(16, 16, drawHeadTop),
    T(16, 16, (p) => p(0, 0, 16, 16, COL.skinSh)),
    faceOpen,
    T(16, 16, drawHeadBack),
  ]);
  const headMat = (head.material as THREE_NS.MeshBasicMaterial[])[4];

  const teeSide = T(8, 24, drawTeeSide);
  const body = box(THREE, [8 * u, 12 * u, 4 * u], [teeSide, teeSide, T(16, 8, drawTeeTop), T(16, 8, (p) => p(0, 0, 16, 8, COL.teeSh)), T(16, 24, drawTeeFront), T(16, 24, drawTeeBack)]);

  const upper = T(8, 12, drawUpperArm);
  const fore = T(8, 12, drawForearm);
  const thighF = T(8, 12, (p) => drawThigh(p, true));
  const thigh = T(8, 12, (p) => drawThigh(p, false));
  const shinF = T(8, 12, (p) => drawShin(p, true));
  const shin = T(8, 12, (p) => drawShin(p, false));
  const tee = T(8, 8, (p) => p(0, 0, 8, 8, COL.tee));
  const skin = T(8, 8, (p) => p(0, 0, 8, 8, COL.skinSh));
  const khaki = T(8, 8, (p) => p(0, 0, 8, 8, COL.khaki));
  const sole = T(8, 8, (p) => p(0, 0, 8, 8, COL.sole));

  const seg = (faces: THREE_NS.Texture[]) => box(THREE, [4 * u, 6 * u, 4 * u], faces);
  // a joint: group at the pivot, mesh hanging below it
  const joint = (parent: THREE_NS.Object3D, mesh: THREE_NS.Mesh | null, x: number, y: number) => {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    if (mesh) {
      mesh.position.y = -3 * u;
      g.add(mesh);
    }
    parent.add(g);
    return g;
  };

  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 12 * u;
  root.add(hips);
  const torso = new THREE.Group();
  hips.add(torso);
  body.position.y = 6 * u;
  torso.add(body);
  const neck = new THREE.Group();
  neck.position.y = 12 * u;
  head.position.y = 4 * u;
  neck.add(head);
  torso.add(neck);

  const arm = (side: 1 | -1) => {
    const shoulder = joint(torso, seg([upper, upper, tee, skin, upper, upper]), side * 6 * u, 12 * u);
    const elbow = joint(shoulder, seg([fore, fore, skin, skin, fore, fore]), 0, -6 * u);
    return { shoulder, elbow };
  };
  const leg = (side: 1 | -1) => {
    const hip = joint(hips, seg([thigh, thigh, khaki, khaki, thighF, thigh]), side * 2 * u, 0);
    const knee = joint(hip, seg([shin, shin, khaki, sole, shinF, shin]), 0, -6 * u);
    return { hip, knee };
  };
  return { root, hips, torso, neck, armL: arm(1), armR: arm(-1), legL: leg(1), legR: leg(-1), headMat, faceOpen, faceTalk, faceBlink };
}

/* ---------------- component ---------------- */

type Rig = {
  setWalking: (on: boolean) => void;
  face: (yaw: number) => void;
  wave: () => void;
  talk: () => void;
  setRunning: (on: boolean) => void;
  dispose: () => void;
};

const ease = (x: number) => x * x * (3 - 2 * x);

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
      // build after the next paint, so the click that mounted the guide is not held up by WebGL setup
      await new Promise<void>((r) => requestAnimationFrame(() => setTimeout(r, 0)));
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
      // the frame leaves room around the body for raised arms, hops and turns
      const camera = new THREE.PerspectiveCamera(20, 0.9, 0.1, 50);
      camera.position.set(0, 1.24, 7.17);
      camera.lookAt(0, 1.1, 0);

      const p = buildPerson(THREE);
      const holder = new THREE.Group();
      holder.add(p.root);
      scene.add(holder);

      // every joint eases toward a target each frame
      const joints = [p.hips, p.torso, p.neck, p.armL.shoulder, p.armL.elbow, p.armR.shoulder, p.armR.elbow, p.legL.hip, p.legL.knee, p.legR.hip, p.legR.knee];
      const target = new Map<THREE_NS.Object3D, THREE_NS.Euler>(joints.map((j) => [j, new THREE.Euler()]));
      const set = (j: THREE_NS.Object3D, x = 0, y = 0, z = 0) => target.get(j)!.set(x, y, z);

      let walk = false;
      let walkAmt = 0;
      let phase = 0;
      let waveT = -1;
      let talkT = -1;
      let yaw = 0.35;
      let yawTo = 0.35;
      let look = { y: 0, x: 0 };
      let lookTo = { y: 0, x: 0 };
      let nextLook = 1.5;
      let nextBlink = 2.5;
      let blinkT = -1;
      let running = true;
      let raf = 0;
      const clock = new THREE.Clock();

      const pose = (dt: number) => {
        const t = clock.elapsedTime;
        walkAmt += ((walk ? 1 : 0) - walkAmt) * Math.min(1, dt * 4);
        phase += dt * 6.4 * Math.max(walkAmt, 0.001);
        const s = Math.sin(phase);
        const w = walkAmt;
        const idle = 1 - w;
        const breath = Math.sin(t * 1.7);

        // legs: thighs swing, knees fold on the forward swing
        const kneeL = Math.max(0, Math.sin(phase + 1.1)) * 0.9;
        const kneeR = Math.max(0, Math.sin(phase + Math.PI + 1.1)) * 0.9;
        set(p.legL.hip, -s * 0.55 * w, 0, 0.015 * idle);
        set(p.legL.knee, kneeL * w);
        set(p.legR.hip, s * 0.55 * w, 0, -0.015 * idle);
        set(p.legR.knee, kneeR * w);

        // arms swing against the legs, elbows soft
        set(p.armL.shoulder, s * 0.5 * w + breath * 0.03 * idle, 0, 0.07 + 0.02 * breath * idle);
        set(p.armL.elbow, -0.18 - 0.35 * Math.max(0, -s) * w);
        set(p.armR.shoulder, -s * 0.5 * w - breath * 0.03 * idle, 0, -0.07 - 0.02 * breath * idle);
        set(p.armR.elbow, -0.18 - 0.35 * Math.max(0, s) * w);

        // body: lean and twist on the walk, weight shift and breathing at rest
        set(p.hips, 0, -s * 0.06 * w, Math.sin(t * 0.45) * 0.025 * idle);
        set(p.torso, 0.07 * w, s * 0.1 * w, -Math.sin(t * 0.45) * 0.02 * idle);
        p.torso.scale.y = 1 + breath * 0.007 * idle;
        p.root.position.y = (Math.cos(phase * 2) * 0.5 + 0.5) * 0.035 * w;

        // the head glances around now and then
        if (t > nextLook) {
          lookTo = { y: (Math.random() - 0.5) * 0.7, x: (Math.random() - 0.4) * 0.18 };
          nextLook = t + 2 + Math.random() * 2.5;
        }
        look = { y: look.y + (lookTo.y - look.y) * Math.min(1, dt * 3), x: look.x + (lookTo.x - look.x) * Math.min(1, dt * 3) };
        set(p.neck, look.x * idle, look.y * idle - s * 0.07 * w, 0);

        if (talkT >= 0) {
          talkT += dt;
          const k = ease(Math.min(1, talkT * 3)) * ease(Math.min(1, Math.max(0, (2.8 - talkT) * 3))) * idle;
          const n = target.get(p.neck)!;
          n.x += Math.sin(talkT * 7) * 0.05 * k;
          const sh = target.get(p.armR.shoulder)!;
          sh.x += (-0.55 + Math.sin(talkT * 3.2) * 0.15) * k;
          sh.z -= 0.12 * k;
          target.get(p.armR.elbow)!.x += (-0.9 + Math.sin(talkT * 4.1) * 0.2) * k;
          p.headMat.map = Math.sin(talkT * 19) > 0.1 && talkT < 2.6 ? p.faceTalk : p.faceOpen;
          if (talkT > 2.8) {
            talkT = -1;
            p.headMat.map = p.faceOpen;
          }
        }
        if (waveT >= 0) {
          waveT += dt;
          const k = ease(Math.min(1, waveT * 3.5)) * ease(Math.min(1, Math.max(0, (1.9 - waveT) * 3.5)));
          const sh = target.get(p.armL.shoulder)!;
          sh.set(sh.x * (1 - k), 0, sh.z * (1 - k) + (2.5 + Math.sin(waveT * 12) * 0.22) * k);
          target.get(p.armL.elbow)!.x = -0.35 * k + target.get(p.armL.elbow)!.x * (1 - k);
          p.root.position.y += Math.max(0, Math.sin(Math.min(waveT, 0.45) * (Math.PI / 0.45))) * 0.1;
          if (waveT > 1.9) waveT = -1;
        }

        // blinking
        if (t > nextBlink && blinkT < 0 && talkT < 0) {
          blinkT = 0;
          nextBlink = t + 2.5 + Math.random() * 3;
        }
        if (blinkT >= 0) {
          blinkT += dt;
          p.headMat.map = blinkT < 0.12 ? p.faceBlink : p.faceOpen;
          if (blinkT >= 0.12) blinkT = -1;
        }

        const k = Math.min(1, dt * 12);
        for (const j of joints) {
          const e = target.get(j)!;
          j.rotation.x += (e.x - j.rotation.x) * k;
          j.rotation.y += (e.y - j.rotation.y) * k;
          j.rotation.z += (e.z - j.rotation.z) * k;
        }
      };

      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!running) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        yaw += (yawTo - yaw) * Math.min(1, dt * 4);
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
          const maps = new Set<THREE_NS.Texture>([p.faceOpen, p.faceTalk, p.faceBlink]);
          scene.traverse((o) => {
            const m = o as THREE_NS.Mesh;
            m.geometry?.dispose();
            const mats = (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []) as THREE_NS.MeshBasicMaterial[];
            for (const mat of mats) {
              if (mat.map) maps.add(mat.map);
              mat.dispose();
            }
          });
          maps.forEach((t) => t.dispose());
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
    r.face(walking ? dir * 1.3 : 0.35 * dir);
  }, [walking, dir]);

  useEffect(() => {
    if (hop) rig.current?.wave();
  }, [hop]);

  useEffect(() => {
    if (!walking && talk) rig.current?.talk();
    // a new line comes with talking: mouth, nods and a hand gesture
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [talk]);

  if (failed) return null;
  return <canvas ref={ref} className="w-avatar3d" aria-hidden />;
}
