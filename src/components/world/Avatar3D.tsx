"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";

// The guide as a rigged 3D game character (Kenney CC0, recoloured to the owner's
// outfit: white tee, khaki trousers, white sneakers, glasses). Idles, walks when
// the guide strolls, nods on a click. Small transparent canvas, paused when still.

type Props = { walking: boolean; dir: 1 | -1; hop: number; talk: string; still: boolean };

function outfit(THREE: typeof THREE_NS, src: THREE_NS.Texture) {
  const img = src.image as HTMLImageElement;
  const cv = document.createElement("canvas");
  cv.width = img.width;
  cv.height = img.height;
  const c = cv.getContext("2d")!;
  c.drawImage(img, 0, 0);
  const k = img.width / 512;
  const tint = (x: number, y: number, w: number, h: number, rgb: [number, number, number]) => {
    const d = c.getImageData(x * k, y * k, w * k, h * k);
    let max = 1;
    for (let n = 0; n < d.data.length; n += 4) max = Math.max(max, d.data[n] + d.data[n + 1] + d.data[n + 2]);
    for (let n = 0; n < d.data.length; n += 4) {
      const shade = 0.82 + 0.18 * ((d.data[n] + d.data[n + 1] + d.data[n + 2]) / max);
      d.data[n] = rgb[0] * shade;
      d.data[n + 1] = rgb[1] * shade;
      d.data[n + 2] = rgb[2] * shade;
    }
    c.putImageData(d, x * k, y * k);
  };
  // Cells measured from the model's UVs (Kenney colormap, 32 px cells).
  tint(288, 256, 32, 128, [246, 245, 240]); // shirt body
  tint(160, 256, 32, 32, [246, 245, 240]); // sleeves
  tint(160, 352, 32, 32, [246, 245, 240]); // sleeve cuffs
  tint(160, 288, 32, 64, [196, 172, 124]); // khaki trousers
  tint(96, 384, 32, 128, [240, 240, 238]); // white sneakers
  tint(32, 256, 32, 128, [205, 150, 112]); // warm tan skin
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = src.flipY;
  // palette cells sit side by side: no mipmaps, or neighbouring colours bleed in
  t.magFilter = THREE.NearestFilter;
  t.minFilter = THREE.NearestFilter;
  t.generateMipmaps = false;
  return t;
}

type Rig = {
  play: (name: string, once?: boolean) => void;
  face: (yaw: number) => void;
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
      const { GLTFLoader } = await import("three/examples/jsm/loaders/GLTFLoader.js");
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
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      const scene = new THREE.Scene();
      const camera = new THREE.PerspectiveCamera(22, 0.6, 0.1, 50);
      camera.position.set(0, 1.05, 6.8);
      camera.lookAt(0, 0.86, 0);
      scene.add(new THREE.HemisphereLight("#fff7ea", "#7a8c7a", 2.2));
      const key = new THREE.DirectionalLight("#fff1dc", 2.6);
      key.position.set(2, 4, 3);
      scene.add(key);
      const rim = new THREE.DirectionalLight("#bfe0ff", 1.4);
      rim.position.set(-3, 2, -2);
      scene.add(rim);

      const loader = new GLTFLoader();
      const [gltf, glasses] = await Promise.all([
        loader.loadAsync("/world3d/chars/character-male-f.glb"),
        loader.loadAsync("/world3d/chars/aid-glasses.glb"),
      ]);
      if (dead) {
        renderer.dispose();
        return;
      }
      const body = gltf.scene;
      body.traverse((o) => {
        const m = o as THREE_NS.Mesh;
        if (!m.isMesh) return;
        const mat = m.material as THREE_NS.MeshStandardMaterial;
        if (mat.map?.image) mat.map = outfit(THREE, mat.map);
        // The stock outfit has trouser straps over the chest; above the waist,
        // point those faces at the shirt colour so it reads as a plain tee.
        if (m.name === "body-mesh") {
          // Edit whole triangles (non-indexed) so a face never spans two palette cells.
          m.geometry = m.geometry.toNonIndexed();
          const pos = m.geometry.attributes.position;
          const uv = m.geometry.attributes.uv;
          for (let n = 0; n < uv.count; n += 3) {
            let x = 0, y = 0, u = 0;
            for (let k = 0; k < 3; k++) {
              x += pos.getX(n + k) / 3;
              y += pos.getY(n + k) / 3;
              u += (uv.getX(n + k) * 512) / 3;
            }
            let to: [number, number] | null = null;
            const chest = y > 0.2 && Math.abs(x) < 0.13;
            if ((y > 0.2 && u >= 160 && u < 192) || (chest && u < 64)) to = [304, 304]; // straps and skin on the chest: shirt
            else if (y > 0.15 && y < 0.26 && u >= 96 && u < 128) to = [240, 400]; // belt shares the shoe cell: dark leather
            if (to) for (let k = 0; k < 3; k++) uv.setXY(n + k, to[0] / 512, to[1] / 512);
          }
          uv.needsUpdate = true;
        }
      });
      // thin dark frames with tinted lenses, like the owner's glasses
      glasses.scene.traverse((o) => {
        const m = o as THREE_NS.Mesh;
        if (m.isMesh) m.material = new THREE.MeshStandardMaterial({ color: "#1c1c1e", roughness: 0.35, transparent: true, opacity: 0.5 });
      });
      // Glasses are modelled around their own origin; sit them at eye height on the
      // front of the head bone (offsets measured from the head mesh bounds).
      const head = body.getObjectByName("head");
      glasses.scene.position.set(0, 0.1, 0.09);
      (head ?? body).add(glasses.scene);
      const size = new THREE.Box3().setFromObject(body).getSize(new THREE.Vector3());
      body.scale.setScalar(1.75 / Math.max(size.y, 1e-3));
      const holder = new THREE.Group();
      holder.add(body);
      scene.add(holder);

      const mixer = new THREE.AnimationMixer(body);
      const actions = new Map(gltf.animations.map((c) => [c.name, mixer.clipAction(c)]));
      let current: THREE_NS.AnimationAction | undefined;
      const play = (name: string, once = false) => {
        const next = actions.get(name);
        if (!next || (next === current && !once)) return;
        next.reset();
        next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
        next.clampWhenFinished = once;
        if (current) next.crossFadeFrom(current, 0.25, false);
        next.play();
        current = next;
      };
      mixer.addEventListener("finished", () => play("idle"));
      play("idle");

      let yaw = 0.25;
      let yawTo = 0.25;
      let running = true;
      let raf = 0;
      const clock = new THREE.Clock();
      const frame = () => {
        raf = requestAnimationFrame(frame);
        if (!running) return;
        const dt = Math.min(clock.getDelta(), 0.05);
        yaw += (yawTo - yaw) * Math.min(1, dt * 6);
        holder.rotation.y = yaw;
        mixer.update(dt);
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
        play,
        face: (y) => (yawTo = y),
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
            const mat = m.material as THREE_NS.MeshStandardMaterial | undefined;
            mat?.map?.dispose();
            mat?.dispose();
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
    if (walking) {
      r.face(dir * 1.25);
      r.play("walk");
    } else {
      r.face(0.25 * dir);
      r.play("idle");
    }
  }, [walking, dir]);

  useEffect(() => {
    if (hop) rig.current?.play("emote-yes", true);
  }, [hop]);

  useEffect(() => {
    if (!walking && talk) rig.current?.play("emote-yes", true);
    // a new line comes with a small nod
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [talk]);

  if (failed) return null;
  return <canvas ref={ref} className="w-avatar3d" aria-hidden />;
}
