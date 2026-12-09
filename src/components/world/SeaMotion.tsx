"use client";

import { useEffect, useRef, useState } from "react";
import type { Scene } from "./Life";

// Real moving water over the sea of the current still image. Waves are built
// on the water plane (so they shrink toward the horizon), lit by the sun of
// the light state, reflect the sky at grazing angles, glitter where the sun
// path falls, and wash foam onto the beach. Palm crowns sway. One fullscreen
// quad at 30 fps; everything outside the mask stays transparent, so the
// buildings are never resampled.
const W = 1920;
const H = 1080;

const VERT = `attribute vec2 p; varying vec2 uv;
void main(){ uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`;

const FRAG = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv;
uniform sampler2D img, mask; uniform float t;
uniform vec3 sun;      // direction the sunlight comes from (x right, y up, z away)
uniform vec3 sunCol;   // colour and strength of the glitter
uniform float relief;  // how strongly the wave shapes show (lower in flat light)
uniform float chop;    // wave height: calm at dusk, rough in rain
// sine-free hash: stays smooth for large coordinates on low-precision GPUs
float hash(vec2 p){ p = fract(p * vec2(0.1031, 0.1030)); p += dot(p, p.yx + 33.33); return fract((p.x + p.y) * p.x); }
float noise(vec2 p){
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + 1.0), f.x), f.y);
}
// one travelling wave: adds its slope (d height / dx, d height / dz)
vec2 wave(vec2 p, vec2 d, float len, float amp){
  float k = 6.2831 / len;
  float ph = k * dot(d, p) - sqrt(9.8 * k) * t * 0.55;
  return d * (amp * k * cos(ph));
}
void main(){
  vec3 m = texture2D(mask, uv).rgb;
  float a = clamp(max(m.r, m.g) * 1.4, 0.0, 1.0);
  if (a < 0.01) { gl_FragColor = vec4(0.0); return; }
  // screen to water plane: rows near the horizon are far away
  float depth = 1.0 / max(uv.y - 0.27, 0.03);
  vec2 p = vec2((uv.x - 0.5) * 1.7778 * depth, depth) * 4.2;
  float near = smoothstep(0.3, 1.0, uv.y);
  // a few swells from the open sea plus wind chop, then fine noise ripples
  vec2 g = wave(p, normalize(vec2(0.25, -1.0)), 3.6, 0.10)
         + wave(p, normalize(vec2(-0.55, -1.0)), 2.1, 0.062)
         + wave(p, normalize(vec2(0.9, -0.45)), 1.25, 0.036)
         + wave(p, normalize(vec2(-0.2, -1.0)), 0.62, 0.016)
         + wave(p, normalize(vec2(0.6, 0.8)), 0.37, 0.008);
  vec2 q = p * 3.0 + vec2(t * 0.25, -t * 0.4);
  g += (vec2(noise(q + vec2(0.1, 0.0)) - noise(q - vec2(0.1, 0.0)), noise(q + vec2(0.0, 0.1)) - noise(q - vec2(0.0, 0.1)))) * 0.08;
  g *= chop * m.r;
  vec3 n = normalize(vec3(-g.x, 1.0, -g.y));
  // light passes through the surface: the sea floor and painted water bend a little
  // bend less near the beach, so the edge of the sea mask never shows as a line
  vec2 off = n.xz * (0.004 + 0.007 * near) * m.r * (1.0 - 0.85 * m.b);
  // palm crowns lean as one piece with the wind, plus a light flutter at the tips
  float gust = 0.6 + 0.4 * sin(t * 0.35 + uv.x * 2.0);
  off += vec2(sin(t * 0.9 + uv.x * 7.0) * 0.0022 * gust + sin(t * 3.1 + uv.y * 90.0) * 0.00035, 0.25 * sin(t * 1.2 + uv.x * 9.0) * 0.0015) * m.g;
  vec3 c = texture2D(img, uv + off).rgb;
  if (m.r > 0.01) {
    vec3 view = normalize(vec3((uv.x - 0.5) * 0.6, 0.75, -1.0));
    // wave relief: faces turned to the light brighten, the backs darken
    float lit = dot(n, sun) - sun.y;
    c *= 1.0 + relief * lit * 7.0 * m.r;
    // sky reflection grows where waves tilt toward the horizon (Fresnel)
    float fres = pow(1.0 - clamp(dot(n, view), 0.0, 1.0), 5.0);
    // one sky colour for the whole sea: the top row of the picture, averaged so
    // peaks and clouds there do not paint stripes into the water
    vec3 sky = vec3(0.0);
    for (int i = 0; i < 8; i++) sky += texture2D(img, vec2(0.06 + float(i) * 0.125, 0.012)).rgb;
    sky /= 8.0;
    c = mix(c, sky, clamp(fres * 2.0, 0.0, 0.32) * m.r);
    // sun glitter: tiny facets mirroring the sun, brightest along its path
    vec3 r = reflect(-view, n);
    float spec = pow(max(dot(r, sun), 0.0), 600.0);
    float sparkle = smoothstep(0.78, 0.95, noise(p * 9.0 + t * 1.7));
    c += sunCol * spec * (0.15 + sparkle) * 0.6 * m.r;
    // foam: lines of surf roll in and fade on the sand, broken up by noise
    float shore = m.b;
    float roll = sin(shore * 9.0 - t * 1.1 + noise(p * 0.8) * 3.0);
    float foam = smoothstep(0.55, 0.95, roll) * shore * (1.0 - smoothstep(0.75, 1.0, shore));
    foam *= smoothstep(0.35, 0.8, noise(p * 6.0 + vec2(t * 0.3, -t * 0.5)));
    float lum = dot(c, vec3(0.299, 0.587, 0.114));
    c = mix(c, vec3(min(1.0, lum * 1.5 + 0.25)), clamp(foam, 0.0, 1.0) * 0.75 * m.r * m.r);
  }
  gl_FragColor = vec4(c * a, a);
}`;

// Light of each state: where the sun sits, how bright its glitter is, how
// strongly wave shapes show, and how rough the water is.
const LIGHT: Record<Scene, { sun: [number, number, number]; col: [number, number, number]; relief: number; chop: number }> = {
  morning: { sun: [-0.45, 0.35, 0.82], col: [1.0, 0.86, 0.7], relief: 0.05, chop: 0.8 },
  day: { sun: [0.15, 0.75, 0.64], col: [1.1, 1.08, 1.0], relief: 0.06, chop: 1.0 },
  golden: { sun: [0.5, 0.18, 0.85], col: [1.6, 1.0, 0.5], relief: 0.07, chop: 0.9 },
  blue: { sun: [0.2, 0.25, 0.95], col: [0.35, 0.42, 0.6], relief: 0.04, chop: 0.6 },
  night: { sun: [-0.1, 0.4, 0.9], col: [0.55, 0.6, 0.75], relief: 0.035, chop: 0.6 },
  cloudy: { sun: [0.0, 0.8, 0.6], col: [0.25, 0.25, 0.25], relief: 0.04, chop: 1.1 },
  rain: { sun: [0.0, 0.8, 0.6], col: [0.1, 0.1, 0.1], relief: 0.05, chop: 1.2 },
  after: { sun: [0.25, 0.6, 0.76], col: [0.8, 0.8, 0.75], relief: 0.05, chop: 0.9 },
};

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
        const light = LIGHT[scene];
        const sun = Math.hypot(...light.sun);
        gl.uniform3f(gl.getUniformLocation(program, "sun"), light.sun[0] / sun, light.sun[1] / sun, light.sun[2] / sun);
        gl.uniform3f(gl.getUniformLocation(program, "sunCol"), ...light.col);
        gl.uniform1f(gl.getUniformLocation(program, "relief"), light.relief);
        gl.uniform1f(gl.getUniformLocation(program, "chop"), light.chop);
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
