"use client";

import { useEffect, useRef, useState } from "react";
import type * as THREE_NS from "three";
import type { Scene } from "./Life";
import type { Island } from "./island3d/scene";

/** Grabs the current frame as a PNG data URL (used by "Save photo"). */
export type IslandShot = () => string | null;
declare global {
  interface Window {
    __islandShot?: IslandShot;
  }
}

/**
 * The island as a real 3D scene (three.js), built in code.
 * Renders at 30 fps only while `running`; otherwise the last frame stays on screen.
 */
export function Island3D({ scene, running }: { scene: Scene; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const island = useRef<Island | null>(null);
  const run = useRef(running);
  const [ready, setReady] = useState(false);
  const first = useRef(scene);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    let dead = false;
    let raf = 0;
    let ro: ResizeObserver | null = null;
    let renderer: THREE_NS.WebGLRenderer | null = null;

    (async () => {
      const [THREE, { buildIsland }] = await Promise.all([import("three"), import("./island3d/scene")]);
      if (dead) return;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      const quality = coarse || (navigator.hardwareConcurrency ?? 8) <= 4 ? "low" : "high";
      try {
        renderer = new THREE.WebGLRenderer({ canvas, antialias: quality === "high", powerPreference: "high-performance" });
      } catch {
        return; // no WebGL: the plain sky background stays
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      // the island never moves: shadows are drawn once per light change, not every frame
      renderer.shadowMap.autoUpdate = false;

      const isl = await buildIsland(renderer, quality);
      if (dead) {
        isl.dispose();
        renderer.dispose();
        return;
      }
      island.current = isl;
      isl.setPreset(first.current, true);
      // compile every shader off the main thread where the browser allows it, so the
      // first frame does not freeze the page
      await renderer.compileAsync(isl.scene, isl.camera).catch(() => {});
      if (dead) return;

      const resize = () => {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h || !renderer) return;
        renderer.setSize(w, h, false);
        isl.camera.aspect = w / h;
        isl.camera.updateProjectionMatrix();
        renderer.render(isl.scene, isl.camera);
      };
      ro = new ResizeObserver(resize);
      ro.observe(canvas);
      resize();
      renderer.shadowMap.needsUpdate = true;
      renderer.render(isl.scene, isl.camera);
      setReady(true);
      if (process.env.NODE_ENV !== "production") {
        // dev aid: where each place lands on the stage, in % (copy into src/data/world.ts)
        const out: Record<string, [number, number]> = {};
        for (const [k, v] of Object.entries(isl.anchors)) {
          const p = v.clone().project(isl.camera);
          out[k] = [+((p.x + 1) * 50).toFixed(1), +((1 - p.y) * 50).toFixed(1)];
        }
        (window as unknown as { __islandAnchors: typeof out }).__islandAnchors = out;
      }

      window.__islandShot = () => {
        if (!renderer) return null;
        renderer.render(isl.scene, isl.camera);
        return canvas.toDataURL("image/png");
      };

      // water and palms only need a gentle pace: 30 fps on desktop, 20 on phones
      const step = quality === "high" ? 32 : 48;
      let last = performance.now();
      const frame = (now: number) => {
        raf = requestAnimationFrame(frame);
        if (now - last < step) return;
        const dt = Math.min((now - last) / 1000, 0.1);
        last = now;
        const blending = isl.tick(run.current ? dt : 0);
        if (run.current || blending) renderer!.render(isl.scene, isl.camera);
      };
      raf = requestAnimationFrame(frame);
    })();

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      island.current?.dispose();
      island.current = null;
      renderer?.dispose();
      delete window.__islandShot;
    };
  }, []);

  useEffect(() => {
    run.current = running;
  }, [running]);

  useEffect(() => {
    island.current?.setPreset(scene);
  }, [scene]);

  return <canvas ref={ref} className="w-island3d" data-ready={ready} data-scene={scene} aria-hidden />;
}
