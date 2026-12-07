"use client";

import { useEffect, useRef, useState } from "react";
import type { Scene } from "./Life";

// Ripples the sea and sways the palm crowns of the current still image.
// One fullscreen quad at 30 fps; everything outside the mask stays transparent,
// so buildings are never resampled.
const W = 1344;
const H = 756;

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
  vec2 wave = vec2(
    sin(q.y * 190.0 - t * 1.7 + sin(q.x * 31.0 + t * 0.6)) + 0.6 * sin((q.x + q.y) * 97.0 + t * 1.1),
    sin(q.x * 120.0 + t * 1.3 + sin(q.y * 43.0 - t * 0.8)) + 0.6 * sin(q.y * 71.0 - t * 2.1));
  vec2 off = wave * (0.0006 + 0.0017 * near) * m.r;
  float gust = 0.65 + 0.35 * sin(t * 0.43 + uv.x * 5.0);
  off += vec2(sin(t * 1.6 + uv.x * 40.0 + uv.y * 25.0), 0.35 * sin(t * 2.3 + uv.x * 60.0)) * 0.0026 * gust * m.g;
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

    Promise.all([load(`/world/scene-${scene}-1344.webp`), load("/world/mask.png")])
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
