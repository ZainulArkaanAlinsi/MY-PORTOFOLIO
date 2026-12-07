"use client";

import { useEffect, useRef, useState } from "react";

// Puppets a single cut-out photo with a warp shader: breathing, weight shift,
// head and hands turning toward the visitor, blinking, talking mouth and a
// walk cycle. Coordinates are pixels of /world/guide.webp (196 x 394); retune
// them if the photo changes.
const PHOTO = "/world/guide.webp";
const PAD = 22; // room around the photo so motion is never clipped
const W = 196 + PAD * 2;
const H = 394 + PAD;

const VERT = `attribute vec2 p; varying vec2 px;
void main(){ px = vec2((p.x*0.5+0.5)*${W}.0 - ${PAD}.0, (0.5-p.y*0.5)*${H}.0 - ${PAD}.0); gl_Position = vec4(p,0.,1.); }`;

const FRAG = `precision mediump float; varying vec2 px;
uniform sampler2D img;
uniform float t, walk, talk, blink, wave; uniform vec2 look;
const vec2 SIZE = vec2(196., 394.);
vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c*v.x - s*v.y, s*v.x + c*v.y); }
float ell(vec2 p, vec2 c, vec2 r){ return length((p - c) / r); }
void main(){
  vec2 p = px;
  float feet = clamp(1. - p.y / 394., 0., 1.);        // 0 at the floor, 1 at the head
  // whole body: weight shift from the feet, and bob while walking
  p.x -= (sin(t*0.9)*2.6 + sin(t*0.37)*1.4) * feet * feet * (1. - walk);
  p.y -= -abs(sin(t*6.0)) * 6. * walk * smoothstep(0.0, 0.35, feet);
  p.x -= sin(t*6.0) * 2.2 * walk * feet;
  // breathing: chest widens and shoulders rise
  float chest = smoothstep(75., 120., p.y) * (1. - smoothstep(150., 240., p.y));
  p.x = 98. + (p.x - 98.) / (1. + 0.022 * sin(t*1.75) * chest);
  p.y += sin(t*1.75) * 1.5 * (1. - smoothstep(90., 230., p.y));
  // head, glasses and both hands move together; arms bend away down to the elbows
  float up = 1. - smoothstep(62., 128., p.y);
  float tilt = sin(t*0.8)*0.028 + sin(t*0.31)*0.02 + look.x*0.055 + wave*sin(t*11.)*0.09 + walk*sin(t*6.0)*0.025;
  p = mix(p, vec2(97., 84.) + rot(p - vec2(97., 84.), -tilt), up);
  p -= vec2(look.x*3.6, look.y*2.4 + sin(t*1.3)*0.8) * up;
  // legs step in turn
  float leg = smoothstep(262., 340., p.y);
  float side = p.x < 101. ? 0. : 3.14159;
  p.y += max(0., sin(t*6.0 + side)) * 13. * leg * walk;
  p.x -= sin(t*6.0 + side + 1.2) * 7. * leg * walk;
  // talking: the lower lip and chin drop a little
  float jaw = (1. - smoothstep(0.4, 1., ell(p, vec2(96.,65.), vec2(13.,9.)))) * step(60.5, p.y);
  float open = talk * (0.5 + 0.5*sin(t*17.)) * (0.6 + 0.4*sin(t*7.3));
  p.y -= open * 2.4 * jaw;

  vec2 uv = p / SIZE;
  if (uv.x < 0. || uv.x > 1. || uv.y < 0. || uv.y > 1.) { gl_FragColor = vec4(0.); return; }
  vec4 c = texture2D(img, uv);
  // mouth opening shadow
  float gap = 1. - smoothstep(0.6, 1., ell(p, vec2(96.,60.8), vec2(6., 0.4 + open*1.4)));
  c.rgb = mix(c.rgb, vec3(0.22,0.09,0.08) * c.a, gap * step(0.12, open));
  // blink: lids take the skin tone from just under each eye
  for (int i = 0; i < 2; i++) {
    vec2 eye = i == 0 ? vec2(86.5, 37.5) : vec2(105., 37.5);
    float lid = (1. - smoothstep(0.75, 1.05, ell(p, eye, vec2(5.2, 3.0)))) * blink;
    vec3 skin = texture2D(img, (vec2(p.x, eye.y + 9.)) / SIZE).rgb * 0.93;
    c.rgb = mix(c.rgb, skin, lid);
    float lash = (1. - smoothstep(0.6, 1.2, ell(p, eye + vec2(0., 0.8), vec2(4.6, 0.7)))) * blink;
    c.rgb = mix(c.rgb, vec3(0.14,0.08,0.07), lash * 0.85);
  }
  gl_FragColor = c;
}`;

export function LivingPhoto({ walking, speech, hop, still }: { walking: boolean; speech: string; hop: number; still: boolean }) {
  const box = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);
  // live values read by the render loop without restarting it
  const state = useRef({ walking: false, talkUntil: 0, waveUntil: 0 });

  useEffect(() => {
    state.current.walking = walking;
  }, [walking]);
  useEffect(() => {
    state.current.talkUntil = performance.now() + 500 + Math.min(2600, speech.length * 38);
  }, [speech]);
  useEffect(() => {
    state.current.waveUntil = performance.now() + 1400;
  }, [hop]);

  useEffect(() => {
    const host = box.current;
    if (!host) return;
    // A fresh canvas per run, released on cleanup: browsers allow only ~16 live
    // WebGL contexts, and the guide mounts again on every section change.
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    host.appendChild(canvas);
    const gl = canvas.getContext("webgl", { premultipliedAlpha: true });
    const fail = () => requestAnimationFrame(() => setFailed(true));
    const release = () => {
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
      canvas.remove();
    };
    if (!gl) {
      release();
      fail();
      return;
    }
    const onLost = (e: Event) => {
      e.preventDefault();
      setFailed(true);
    };
    canvas.addEventListener("webglcontextlost", onLost);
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
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      canvas.removeEventListener("webglcontextlost", onLost);
      release();
      fail();
      return;
    }
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const pos = gl.getAttribLocation(program, "p");
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const u = Object.fromEntries(
      ["t", "walk", "talk", "blink", "wave", "look"].map((n) => [n, gl.getUniformLocation(program, n)]),
    );
    const pointer = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / 420));
      pointer.y = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height * 0.15)) / 360));
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let raf = 0;
    let dead = false;
    const image = new Image();
    image.onload = () => {
      if (dead) return;
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      for (const [key, value] of [
        [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
        [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
        [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);

      let walk = 0;
      let nextBlink = performance.now() + 1500;
      const look = { x: 0, y: 0 };
      const draw = (now: number) => {
        const s = state.current;
        walk += ((s.walking ? 1 : 0) - walk) * 0.08;
        look.x += (pointer.x - look.x) * 0.06;
        look.y += (pointer.y - look.y) * 0.06;
        if (now > nextBlink + 140) nextBlink = now + 2200 + Math.random() * 3200;
        gl.uniform1f(u.t, (now / 1000) % 600);
        gl.uniform1f(u.walk, walk);
        gl.uniform1f(u.talk, !still && now < s.talkUntil ? 1 : 0);
        gl.uniform1f(u.blink, !still && now > nextBlink && now < nextBlink + 140 ? 1 : 0);
        gl.uniform1f(u.wave, still ? 0 : Math.max(0, Math.min(1, (s.waveUntil - now) / 600)));
        gl.uniform2f(u.look, look.x, look.y);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      };
      if (still) {
        draw(0);
        return;
      }
      const loop = (now: number) => {
        raf = requestAnimationFrame(loop);
        draw(now);
      };
      raf = requestAnimationFrame(loop);
    };
    image.onerror = () => setFailed(true);
    image.src = PHOTO;

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("webglcontextlost", onLost);
      release();
    };
  }, [still]);

  if (failed) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={PHOTO} alt="" width={196} height={394} draggable={false} />;
  }
  return <span ref={box} className="w-photo" aria-hidden />;
}
