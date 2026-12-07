"use client";

import { useEffect, useRef, useState } from "react";
import type { Scene } from "./Life";

// Ripples the sea and sways the palm crowns of the current still image.
// One fullscreen quad at 30 fps; everything outside the mask stays transparent,
// so buildings are never resampled.
const W = 1920;
const H = 1080;

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `precision mediump float; varying vec2 uv;
uniform sampler2D img, mask; uniform float t;
float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
void main(){
  vec2 m = texture2D(mask, uv).rg;
  float a = clamp(max(m.r, m.g) * 1.4, 0.0, 1.0);
  if (a < 0.01) { gl_FragColor = vec4(0.0); return; }
  float near = smoothstep(0.28, 1.0, uv.y);            // closer water moves more
  vec2 q = uv * vec2(1.7778, 1.0);
  // long, slow swells instead of fine ripples, so the picture never looks stirred
  vec2 wave = vec2(
    sin(q.y * 70.0 - t * 0.9 + sin(q.x * 9.0 + t * 0.3) * 1.5) + 0.45 * sin((q.x * 0.6 + q.y) * 46.0 + t * 0.7),
    sin(q.x * 52.0 + t * 0.7 + sin(q.y * 14.0 - t * 0.4)) + 0.45 * sin(q.y * 38.0 - t * 1.1));
  vec2 off = wave * (0.0005 + 0.0013 * near) * m.r;
  // palm crowns lean as one piece with the wind, plus a light flutter at the tips
  float gust = 0.6 + 0.4 * sin(t * 0.35 + uv.x * 2.0);
  off += vec2(sin(t * 0.9 + uv.x * 7.0) * 0.0022 * gust + sin(t * 3.1 + uv.y * 90.0) * 0.00035, 0.25 * sin(t * 1.2 + uv.x * 9.0) * 0.0015) * m.g;
  vec3 c = texture2D(img, uv + off).rgb;
  float glint = step(0.992, hash(floor(q * 300.0))) * pow(max(0.0, sin(t * 2.2 + hash(floor(q * 300.0).yx) * 6.283)), 8.0);
  c += glint * m.r * near * 0.35 * dot(c, vec3(0.33));
  gl_FragColor = vec4(c * a, a);
}`;

const load = (src: string) =>
  new Promise<HTMLImageElement>((resolve, reject) => {
    const i = new Image();
    i.decoding = "async";
    i.onload = () => resolve(i);
    i.onerror = reject;
    i.src = src;
  });

export function SeaMotion({ scene, running }: { scene: Scene; running: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [ready, setReady] = useState<Scene | null>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !running) return;
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
    if (!gl) return; // no WebGL: the still image remains

    let raf = 0;
    let dead = false;
    const program = gl.createProgram()!;
    for (const [type, source] of [
      [gl.VERTEX_SHADER, VERT],
      [gl.FRAGMENT_SHADER, FRAG],
    ] as const) {
      const shader = gl.createShader(type)!;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      gl.attachShader(program, shader);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return;
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const textures: WebGLTexture[] = [];
    const texture = (unit: number, name: string, image: HTMLImageElement) => {
      const tex = gl.createTexture()!;
      textures.push(tex);
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
      gl.uniform1i(gl.getUniformLocation(program, name), unit);
    };

    Promise.all([load(`/world/scene-${scene}-1920.webp`), load("/world/mask.png")])
      .then(([image, mask]) => {
        if (dead) return;
        texture(0, "img", image);
        texture(1, "mask", mask);
        const time = gl.getUniformLocation(program, "t");
        let last = 0;
        const frame = (now: number) => {
          raf = requestAnimationFrame(frame);
          if (now - last < 32) return;
          last = now;
          gl.uniform1f(time, (now / 1000) % 600);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        };
        raf = requestAnimationFrame(frame);
        setReady(scene);
      })
      .catch(() => {});

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      textures.forEach((tex) => gl.deleteTexture(tex));
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, [scene, running]);

  return <canvas ref={ref} className="w-sea" width={W} height={H} data-on={running && ready === scene} aria-hidden />;
}
