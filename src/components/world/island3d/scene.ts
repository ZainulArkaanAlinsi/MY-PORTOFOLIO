// The island, built in code: terrain, buildings, palms, rocks, sea and sky.
// No model files and no scene pictures; only small CC0 surface textures
// (Poly Haven, public/world3d/tex). Everything static is merged per material,
// so the whole island draws in a few dozen calls.
import * as THREE from "three";
import { Sky } from "three/examples/jsm/objects/Sky.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import type { Scene } from "../Life";

/* ------------------------------------------------------------------ */
/* Island shape: one formula shared by the terrain and the sea shader. */
/* ------------------------------------------------------------------ */

export const ISLAND = { a: 64, b: 34 };
/** Signed, normalised distance to the shore: < 0 on land, 0 on the waterline. */
export function shore(x: number, z: number) {
  const u = x / ISLAND.a;
  const v = z / ISLAND.b;
  const th = Math.atan2(v, u);
  return Math.hypot(u, v) - (1 + 0.06 * Math.sin(3 * th + 1) + 0.045 * Math.sin(5 * th + 2) + 0.02 * Math.sin(9 * th));
}
const GLSL_SHORE = `
float shore(vec2 p){
  vec2 q = vec2(p.x / ${ISLAND.a.toFixed(1)}, p.y / ${ISLAND.b.toFixed(1)});
  float th = atan(q.y, q.x);
  return length(q) - (1.0 + 0.06 * sin(3.0 * th + 1.0) + 0.045 * sin(5.0 * th + 2.0) + 0.02 * sin(9.0 * th));
}`;
/** Ground height: a flat plateau that slopes into the sea. */
export const GROUND = 1.4;
function height(x: number, z: number) {
  const d = shore(x, z);
  if (d < 0) return GROUND * THREE.MathUtils.smoothstep(-d, 0, 0.12);
  return -d * 26;
}

/* ------------------------------------------------------------------ */
/* Light presets, one per scene of the old picture set.               */
/* ------------------------------------------------------------------ */

type Preset = {
  elev: number; // sun elevation, degrees
  az: number; // sun azimuth, degrees
  turbidity: number;
  rayleigh: number;
  sun: number; // sun colour
  sunI: number;
  sky: number; // hemisphere sky colour
  ground: number;
  hemiI: number;
  fog: number;
  fogD: number;
  exposure: number;
  night: number; // 0..1 lit windows and lamps
  deep: number;
  shallow: number;
  skyMix: number; // 0 = physical sky, 1 = flat fog colour (overcast and night)
};

export const PRESETS: Record<Scene, Preset> = {
  morning: { elev: 12, az: 115, turbidity: 6, rayleigh: 2.2, sun: 0xffd2a6, sunI: 2.4, sky: 0xbcd3ea, ground: 0x8a7a5c, hemiI: 1.1, fog: 0xd7dfe6, fogD: 0.0016, exposure: 0.62, night: 0, deep: 0x1d5f73, shallow: 0x5fc4c0, skyMix: 0 },
  day: { elev: 42, az: 140, turbidity: 3, rayleigh: 1.2, sun: 0xfff4e4, sunI: 3.2, sky: 0xc6dcf2, ground: 0x9c8b6a, hemiI: 1.25, fog: 0xcfdde8, fogD: 0.0007, exposure: 0.72, night: 0, deep: 0x157a93, shallow: 0x62dccf, skyMix: 0 },
  golden: { elev: 7, az: 250, turbidity: 8, rayleigh: 2.6, sun: 0xffb46b, sunI: 2.6, sky: 0xe6c3a0, ground: 0x7d6448, hemiI: 0.9, fog: 0xe8c7a2, fogD: 0.0018, exposure: 0.6, night: 0.15, deep: 0x245466, shallow: 0x6fb7a8, skyMix: 0 },
  blue: { elev: -3, az: 255, turbidity: 10, rayleigh: 3, sun: 0x8aa6ff, sunI: 0.5, sky: 0x5d73a6, ground: 0x2d2c3a, hemiI: 0.75, fog: 0x45557e, fogD: 0.0022, exposure: 0.8, night: 0.8, deep: 0x16304a, shallow: 0x2f6f7c, skyMix: 0.55 },
  night: { elev: 35, az: 200, turbidity: 2, rayleigh: 0.2, sun: 0x9fb4ff, sunI: 0.35, sky: 0x24304f, ground: 0x111218, hemiI: 0.55, fog: 0x0d1424, fogD: 0.0024, exposure: 0.95, night: 1, deep: 0x0a1a2a, shallow: 0x123842, skyMix: 1 },
  cloudy: { elev: 40, az: 160, turbidity: 12, rayleigh: 0.6, sun: 0xe9edf2, sunI: 1.1, sky: 0xb7c0c9, ground: 0x7c7a72, hemiI: 1.5, fog: 0xaeb7bf, fogD: 0.0022, exposure: 0.6, night: 0, deep: 0x2a5a66, shallow: 0x5aa3a0, skyMix: 0.85 },
  rain: { elev: 35, az: 160, turbidity: 14, rayleigh: 0.4, sun: 0xc7d0da, sunI: 0.6, sky: 0x7d8792, ground: 0x4c4e50, hemiI: 1.3, fog: 0x7b858f, fogD: 0.0032, exposure: 0.62, night: 0.35, deep: 0x22434d, shallow: 0x46807f, skyMix: 0.95 },
  after: { elev: 22, az: 200, turbidity: 7, rayleigh: 1.8, sun: 0xfff0d8, sunI: 2.2, sky: 0xbfd2e2, ground: 0x6f6a5c, hemiI: 1.2, fog: 0xc4d0da, fogD: 0.0018, exposure: 0.58, night: 0, deep: 0x1a6070, shallow: 0x5cc0b6, skyMix: 0.15 },
};

/* ------------------------------------------------------------------ */
/* Small helpers                                                      */
/* ------------------------------------------------------------------ */

let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const between = (a: number, b: number) => a + (b - a) * rnd();

/** UVs from world position (box-projected), so textures keep a real-world scale on any shape. */
function worldUV(g: THREE.BufferGeometry, metresPerTile: number) {
  g.computeVertexNormals();
  const p = g.attributes.position;
  const n = g.attributes.normal;
  const uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i));
    const ay = Math.abs(n.getY(i));
    const az = Math.abs(n.getZ(i));
    const [u, v] = ay >= ax && ay >= az ? [p.getX(i), p.getZ(i)] : ax >= az ? [p.getZ(i), p.getY(i)] : [p.getX(i), p.getY(i)];
    uv[i * 2] = u / metresPerTile;
    uv[i * 2 + 1] = v / metresPerTile;
  }
  g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
  return g;
}

function canvasTex(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void, srgb = true) {
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  draw(cv.getContext("2d")!);
  const t = new THREE.CanvasTexture(cv);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** A hip roof: ridge along x, eaves all round. */
function hipRoof(w: number, d: number, h: number) {
  const r = Math.max(0, (w - d) / 2);
  const W = w / 2;
  const D = d / 2;
  const v = [
    // front and back trapezoids
    -W, 0, D, W, 0, D, r, h, 0, -W, 0, D, r, h, 0, -r, h, 0,
    W, 0, -D, -W, 0, -D, -r, h, 0, W, 0, -D, -r, h, 0, r, h, 0,
    // side triangles
    W, 0, D, W, 0, -D, r, h, 0,
    -W, 0, -D, -W, 0, D, -r, h, 0,
  ];
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(v, 3));
  return g;
}

/* ------------------------------------------------------------------ */
/* Textures drawn in code                                             */
/* ------------------------------------------------------------------ */

/** Curtain wall: white mullions, tinted glass; the second map lights some rooms at night. */
function curtainWall(cols: number, rows: number, frame = "#e9ecef", glass = ["#3f5f73", "#6d8fa3"]) {
  const W = 512;
  const H = 512;
  const cw = W / cols;
  const rh = H / rows;
  const lit: boolean[] = [];
  for (let i = 0; i < cols * rows; i++) lit.push(rnd() < 0.42);
  const map = canvasTex(W, H, (c) => {
    c.fillStyle = frame;
    c.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const g = c.createLinearGradient(0, y * rh, 0, (y + 1) * rh);
        g.addColorStop(0, glass[1]);
        g.addColorStop(1, glass[0]);
        c.fillStyle = g;
        c.fillRect(x * cw + 2, y * rh + 2, cw - 4, rh - 4);
      }
  });
  const glow = canvasTex(W, H, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, W, H);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        if (!lit[y * cols + x]) continue;
        c.fillStyle = rnd() < 0.8 ? "#ffd59a" : "#e8f1ff";
        c.fillRect(x * cw + 3, y * rh + 3, cw - 6, rh - 6);
      }
  });
  return { map, glow };
}

/** Plaster facade with ribbon windows. */
function ribbonFacade(floors: number) {
  const W = 512;
  const H = 512;
  const fh = H / floors;
  const lit: boolean[] = [];
  for (let i = 0; i < floors * 8; i++) lit.push(rnd() < 0.5);
  const map = canvasTex(W, H, (c) => {
    c.fillStyle = "#f1f0ec";
    c.fillRect(0, 0, W, H);
    for (let f = 0; f < floors; f++) {
      const y = f * fh + fh * 0.28;
      const g = c.createLinearGradient(0, y, 0, y + fh * 0.5);
      g.addColorStop(0, "#5d7686");
      g.addColorStop(1, "#2f4250");
      c.fillStyle = g;
      c.fillRect(0, y, W, fh * 0.5);
      c.fillStyle = "#dfe2e3";
      for (let x = 0; x < W; x += W / 8) c.fillRect(x, y, 4, fh * 0.5);
    }
  });
  const glow = canvasTex(W, H, (c) => {
    c.fillStyle = "#000";
    c.fillRect(0, 0, W, H);
    for (let f = 0; f < floors; f++)
      for (let k = 0; k < 8; k++) {
        if (!lit[f * 8 + k]) continue;
        c.fillStyle = "#ffd9a3";
        c.fillRect(k * (W / 8) + 4, f * fh + fh * 0.28, W / 8 - 4, fh * 0.5);
      }
  });
  return { map, glow };
}

/** One palm frond: a midrib with drooping leaflets, cut out with alpha. */
function frondTexture() {
  return canvasTex(256, 64, (c) => {
    c.clearRect(0, 0, 256, 64);
    c.strokeStyle = "#5f7a2c";
    c.lineWidth = 2.5;
    c.beginPath();
    c.moveTo(0, 32);
    c.lineTo(256, 32);
    c.stroke();
    for (let x = 4; x < 252; x += 3) {
      const len = 29 * Math.sin((x / 256) * Math.PI * 0.9 + 0.15) + 3;
      const shade = 60 + Math.floor(rnd() * 50);
      c.strokeStyle = `rgb(${50 + shade / 3},${shade + 55},${28})`;
      c.lineWidth = 2.4;
      for (const s of [-1, 1]) {
        c.beginPath();
        c.moveTo(x, 32);
        c.quadraticCurveTo(x + 6, 32 + s * len * 0.5, x + 12, 32 + s * len);
        c.stroke();
      }
    }
  });
}

function barkTexture() {
  return canvasTex(64, 256, (c) => {
    c.fillStyle = "#8a7454";
    c.fillRect(0, 0, 64, 256);
    for (let y = 0; y < 256; y += 9) {
      c.fillStyle = `rgba(60,45,30,${0.35 + rnd() * 0.3})`;
      c.fillRect(0, y, 64, 3);
    }
  });
}

/* ------------------------------------------------------------------ */
/* Sea                                                                */
/* ------------------------------------------------------------------ */

const SEA_VERT = `
varying vec3 vWorld;
void main(){
  vec4 w = modelMatrix * vec4(position, 1.0);
  vWorld = w.xyz;
  gl_Position = projectionMatrix * viewMatrix * w;
}`;
const SEA_FRAG = `
uniform float uTime, uFogD, uSkyMix, uFoam;
uniform vec3 uDeep, uShallow, uSky, uHorizon, uSun, uSunDir, uFog;
varying vec3 vWorld;
${GLSL_SHORE}
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7))) * 43758.5453); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
vec2 grad(vec2 p, float t){
  // a few drifting octaves of noise read as small wind ripples
  float e = 0.15;
  float s = 0.0; vec2 g = vec2(0.0);
  float a = 1.0; vec2 q = p * 0.18;
  for (int i = 0; i < 4; i++) {
    vec2 o = vec2(t * (0.35 + float(i) * 0.12), t * 0.21);
    float c = noise(q + o);
    g += a * vec2(noise(q + o + vec2(e,0.0)) - c, noise(q + o + vec2(0.0,e)) - c) / e;
    q *= 2.1; a *= 0.5;
  }
  return g;
}
void main(){
  vec3 V = normalize(cameraPosition - vWorld);
  float dist = length(cameraPosition - vWorld);
  vec2 g = grad(vWorld.xz, uTime) * mix(0.1, 0.02, smoothstep(40.0, 600.0, dist));
  vec3 N = normalize(vec3(-g.x, 1.0, -g.y));
  float d = shore(vWorld.xz);
  // turquoise over the sandy shelf, deep blue further out
  float shelf = 1.0 - smoothstep(0.0, 0.55, d);
  vec3 body = mix(uDeep, uShallow, shelf * shelf);
  // sandy bottom shows through right at the beach
  body = mix(body, vec3(0.78, 0.86, 0.78), (1.0 - smoothstep(0.0, 0.07, d)) * 0.55);
  float fres = pow(1.0 - max(dot(N, V), 0.0), 4.0);
  vec3 R = reflect(-V, N);
  vec3 sky = mix(uHorizon, uSky, smoothstep(0.0, 0.5, R.y));
  sky = mix(sky, uFog, uSkyMix * 0.6);
  vec3 col = mix(body, sky, clamp(fres * 0.55 + 0.04, 0.0, 0.8));
  float spec = pow(max(dot(R, uSunDir), 0.0), 900.0);
  col += uSun * spec * 1.2;
  // surf: a soft white band at the waterline that breathes in and out
  float surf = 1.0 - smoothstep(0.0, 0.035 + 0.01 * sin(uTime * 0.8 + vWorld.x * 0.05), d);
  float lace = smoothstep(0.35, 0.75, noise(vWorld.xz * 0.6 + uTime * 0.25));
  col = mix(col, vec3(0.97) * uFoam, surf * (0.45 + 0.55 * lace) * step(0.0, d) * (1.0 - smoothstep(0.0, 0.06, d)));
  float f = 1.0 - exp(-uFogD * uFogD * dist * dist);
  gl_FragColor = vec4(mix(col, uFog, f), 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`;

/* ------------------------------------------------------------------ */
/* Build                                                              */
/* ------------------------------------------------------------------ */

export type Island = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  /** Move toward a light preset; returns true while still blending. */
  setPreset: (s: Scene, instant?: boolean) => void;
  tick: (dt: number) => boolean;
  /** Screen position (0..100 %) of each named place, for the hotspots. */
  anchors: Record<string, THREE.Vector3>;
  dispose: () => void;
};

type Quality = "high" | "low";

export async function buildIsland(renderer: THREE.WebGLRenderer, quality: Quality): Promise<Island> {
  seed = 7;
  const scene = new THREE.Scene();
  // a drone shot from the south-west: the whole island, the sea and the hills on the horizon
  const camera = new THREE.PerspectiveCamera(34, 16 / 9, 1, 5000);
  camera.position.set(-30, 58, 142);
  camera.lookAt(4, 19, -8);

  /* --- textures ------------------------------------------------------ */
  // decode off the main thread (ImageBitmap): a plain <img> decodes during the GPU upload and stalls the page
  const loader = new THREE.ImageBitmapLoader().setOptions({ imageOrientation: "flipY" });
  const tex = (name: string, srgb = true) =>
    new Promise<THREE.Texture>((res) =>
      loader.load(
        `/world3d/tex/${name}.webp`,
        (bmp) => {
          const t = new THREE.Texture(bmp as unknown as HTMLImageElement);
          t.flipY = false;
          t.wrapS = t.wrapT = THREE.RepeatWrapping;
          t.anisotropy = quality === "high" ? 8 : 2;
          if (srgb) t.colorSpace = THREE.SRGBColorSpace;
          t.needsUpdate = true;
          res(t);
        },
        undefined,
        () => res(new THREE.Texture()),
      ),
    );
  const names = ["sand", "grass", "pavers", "asphalt", "planks", "roof", "concrete", "rock"] as const;
  const maps = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await tex(n)] as const))) as Record<(typeof names)[number], THREE.Texture>;
  const normals: Partial<Record<(typeof names)[number], THREE.Texture>> = {};
  if (quality === "high") for (const [n, t] of await Promise.all(names.map(async (n) => [n, await tex(`${n}-n`, false)] as const))) normals[n] = t;

  const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
  const surf = (n: (typeof names)[number], extra: THREE.MeshStandardMaterialParameters = {}) =>
    std({ map: maps[n], normalMap: normals[n] ?? null, normalScale: new THREE.Vector2(0.8, 0.8), roughness: 0.92, ...extra });

  const tower = curtainWall(8, 18, "#f2f4f5", ["#1f3442", "#3d5a6c"]);
  const office = ribbonFacade(4);
  const lowGlass = curtainWall(10, 3, "#dfe3e6", ["#2f4b5a", "#5f8193"]);
  const M = {
    sand: surf("sand", { color: 0xfff6e6, normalScale: new THREE.Vector2(0.35, 0.35) }),
    grass: surf("grass", { color: 0xb9d88f }),
    pavers: surf("pavers", { color: 0xe4e1da }),
    asphalt: surf("asphalt", { color: 0x9a9a9a }),
    planks: surf("planks", { color: 0xc9a27a }),
    roof: surf("roof", { color: 0xf2c2a6, side: THREE.DoubleSide }),
    rock: surf("rock", { color: 0xd8d2c8 }),
    white: surf("concrete", { color: 0xffffff, roughness: 0.7, normalScale: new THREE.Vector2(0.3, 0.3) }),
    tower: std({ map: tower.map, emissiveMap: tower.glow, emissive: 0xffffff, emissiveIntensity: 0, metalness: 0.85, roughness: 0.06 }),
    office: std({ map: office.map, emissiveMap: office.glow, emissive: 0xffffff, emissiveIntensity: 0, metalness: 0.15, roughness: 0.45 }),
    glass: std({ map: lowGlass.map, emissiveMap: lowGlass.glow, emissive: 0xffffff, emissiveIntensity: 0, metalness: 0.5, roughness: 0.15 }),
    solar: std({ color: 0x1d2c52, metalness: 0.6, roughness: 0.25 }),
    redRoof: std({ color: 0xc8453c, roughness: 0.55, metalness: 0.2, side: THREE.DoubleSide }),
    wood: surf("planks", { color: 0x8c6644 }),
    bark: std({ map: barkTexture(), roughness: 0.95 }),
    frond: std({ map: frondTexture(), alphaTest: 0.45, side: THREE.DoubleSide, roughness: 0.8 }),
    bush: std({ color: 0x3f6b2e, roughness: 1, flatShading: true }),
    lamp: std({ color: 0x333333, emissive: 0xffd18a, emissiveIntensity: 0 }),
    hill: std({ vertexColors: true, roughness: 1 }),
  };
  M.frond.color = new THREE.Color(0xa9c48a);
  M.bush.color = new THREE.Color(0x3e6b2c);

  // palms sway in the vertex shader: tip moves most, a gust runs across the island
  const sway = { value: 0 };
  M.frond.onBeforeCompile = (sh) => {
    sh.uniforms.uTime = sway;
    sh.vertexShader = sh.vertexShader
      .replace("#include <common>", "#include <common>\nuniform float uTime;\nattribute float aBend;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nfloat gust = 0.6 + 0.4 * sin(uTime * 0.4 + position.x * 0.05);\ntransformed.x += aBend * gust * 0.35 * sin(uTime * 1.3 + position.z * 0.2);\ntransformed.z += aBend * 0.18 * sin(uTime * 1.7 + position.x * 0.3);",
      );
  };

  /* --- geometry, collected per material and merged ------------------- */
  const parts = new Map<THREE.Material, THREE.BufferGeometry[]>();
  const put = (g: THREE.BufferGeometry, m: THREE.Material, mat?: THREE.Matrix4) => {
    if (mat) g.applyMatrix4(mat);
    if (!parts.has(m)) parts.set(m, []);
    parts.get(m)!.push(g.index ? g.toNonIndexed() : g);
  };
  const at = (x: number, y: number, z: number, ry = 0, sx = 1, sy = 1, sz = 1) =>
    new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sx, sy, sz));
  const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, ry = 0, tile = 4) => {
    const g = new THREE.BoxGeometry(w, h, d);
    g.applyMatrix4(at(x, y + h / 2, z, ry));
    put(worldUV(g, tile), m);
  };
  /** Box whose side faces show a whole facade texture once (windows line up with floors). */
  const facadeBox = (w: number, h: number, d: number, m: THREE.Material, x: number, z: number, ry = 0, repX = 1) => {
    const g = new THREE.BoxGeometry(w, h, d);
    const uv = g.attributes.uv as THREE.BufferAttribute;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * repX);
    g.applyMatrix4(at(x, GROUND + h / 2, z, ry));
    put(g, m);
  };

  // terrain
  {
    const seg = quality === "high" ? 1 : 0.6;
    const g = new THREE.PlaneGeometry(190, 120, Math.round(190 * seg), Math.round(120 * seg));
    g.rotateX(-Math.PI / 2);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setY(i, height(p.getX(i), p.getZ(i)));
    put(worldUV(g, 10), M.sand);
  }

  // flat surfaces laid on the plateau
  const flat = (pts: [number, number][], m: THREE.Material, lift: number, tile: number) => {
    const shape = new THREE.Shape(pts.map(([x, z]) => new THREE.Vector2(x, -z)));
    const g = new THREE.ShapeGeometry(shape, 24);
    g.rotateX(-Math.PI / 2);
    g.translate(0, GROUND + lift, 0);
    put(worldUV(g, tile), m);
  };
  const blob = (cx: number, cz: number, rx: number, rz: number, n = 18, wob = 0.15): [number, number][] =>
    Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const k = 1 + wob * Math.sin(a * 3 + cx) * Math.cos(a * 2 + cz);
      return [cx + Math.cos(a) * rx * k, cz + Math.sin(a) * rz * k];
    });
  flat(blob(-2, -4, 52, 24, 36, 0.07), M.grass, 0.03, 6);
  flat([[-24, -22], [34, -22], [36, 4], [12, 6], [-6, 14], [-22, 6]], M.pavers, 0.06, 3);
  flat([[-6, 14], [12, 6], [30, 8], [32, 14], [14, 14], [6, 26], [-2, 25]], M.asphalt, 0.07, 5);
  flat(blob(-30, 6, 9, 7), M.grass, 0.08, 5);
  flat(blob(40, 18, 9, 5), M.grass, 0.08, 5);
  flat(blob(-12, 22, 7, 4), M.grass, 0.08, 5);

  // the studio tower: glass shaft on a podium, roof crown and mast
  const TX = -18;
  const TZ = -12;
  const TH = 48;
  facadeBox(13, TH, 13, M.tower, TX, TZ, 0.12, 1);
  box(15, 1.2, 15, M.white, TX, GROUND + TH, TZ, 0.12, 4);
  box(8, 3, 8, M.white, TX, GROUND + TH + 1.2, TZ, 0.12, 4);
  box(0.4, 12, 0.4, M.white, TX, GROUND + TH + 4.2, TZ, 0, 4);
  box(22, 5, 16, M.white, TX + 4, GROUND, TZ + 4, 0.12, 4);
  facadeBox(20, 4, 14.2, M.glass, TX + 4, TZ + 4.6, 0.12, 2);

  // office block with ribbon windows
  facadeBox(20, 15, 11, M.office, 6, -10, 0, 1.6);
  box(21, 0.8, 12, M.white, 6, GROUND + 15, -10, 0, 4);
  box(3, 2.5, 3, M.white, 10, GROUND + 15.8, -11, 0, 4);

  // glass hall with a solar roof
  facadeBox(24, 7, 13, M.glass, 24, -2, -0.06, 2.4);
  box(25.5, 0.8, 14.5, M.white, 24, GROUND + 7, -2, -0.06, 4);
  for (let i = 0; i < 6; i++)
    for (let j = 0; j < 3; j++) {
      const g = new THREE.BoxGeometry(3.2, 0.2, 3.4);
      g.rotateX(-0.22);
      g.applyMatrix4(at(24 - 9 + i * 3.6, GROUND + 8.4, -2 - 3.8 + j * 3.8, -0.06));
      put(g, M.solar);
    }

  // the pavilion: columns under a wide tiled hip roof, glass walls set back
  {
    const cx = 20;
    const cz = 14;
    const ry = -0.08;
    facadeBox(22, 5, 11, M.glass, cx, cz, ry, 2.2);
    for (let i = 0; i < 6; i++)
      for (const s of [-1, 1]) box(0.6, 5.6, 0.6, M.white, cx - 12.5 + i * 5, GROUND, cz + s * 7, ry, 2);
    box(28, 0.8, 16, M.white, cx, GROUND + 5.6, cz, ry, 4);
    const r = hipRoof(27, 15, 3.6);
    r.applyMatrix4(at(cx, GROUND + 6.4, cz, ry));
    put(worldUV(r, 3), M.roof);
  }

  // two wooden pendopo on the west lawn
  for (const [x, z, s] of [[-31, 4, 1], [-25, 12, 0.8]] as const) {
    for (const dx of [-1, 1]) for (const dz of [-1, 1]) box(0.45 * s, 3.4 * s, 0.45 * s, M.wood, x + dx * 3 * s, GROUND, z + dz * 3 * s, 0, 2);
    box(7.2 * s, 0.5 * s, 7.2 * s, M.wood, x, GROUND, z, 0, 2);
    const r = hipRoof(9 * s, 9 * s, 3.2 * s);
    r.applyMatrix4(at(x, GROUND + 3.4 * s, z, 0.785));
    put(worldUV(r, 3), M.roof);
  }

  // the kiosk by the beach
  box(6, 3.2, 4, M.white, 2, GROUND, 27, 0.05, 4);
  {
    const r = hipRoof(7, 5, 1.6);
    r.applyMatrix4(at(2, GROUND + 3.2, 27, 0.05));
    put(r, M.redRoof);
  }

  // the jetty
  {
    const ry = -0.65;
    const base = new THREE.Vector3(36, 0, 26);
    const dir = new THREE.Vector3(Math.sin(-ry), 0, Math.cos(-ry));
    for (let i = 0; i < 9; i++) {
      const p = base.clone().addScaledVector(dir, i * 2.4);
      const g = new THREE.BoxGeometry(3.2, 0.3, 2.2);
      g.applyMatrix4(at(p.x, 0.9, p.z, ry));
      put(worldUV(g, 2), M.planks);
      for (const s of [-1, 1]) {
        const post = new THREE.CylinderGeometry(0.15, 0.15, 3, 6);
        post.applyMatrix4(at(p.x + Math.cos(ry) * 1.5 * s, -0.4, p.z - Math.sin(ry) * 1.5 * s));
        put(post, M.wood);
      }
    }
  }

  // street lamps along the road
  for (const [x, z] of [[-4, 20], [8, 12], [24, 12]] as const) {
    box(0.18, 4.5, 0.18, M.lamp, x, GROUND, z, 0, 2);
    box(0.7, 0.25, 0.4, M.lamp, x, GROUND + 4.5, z, 0, 2);
  }

  // palms: a bent trunk and a crown of drooping fronds
  const palm = (x: number, z: number, hgt: number, lean: number, rot: number) => {
    const base = new THREE.Vector3(x, height(x, z) - 0.2, z);
    const dir = new THREE.Vector3(Math.cos(rot), 0, Math.sin(rot));
    const top = base.clone().addScaledVector(dir, lean).setY(base.y + hgt);
    const mid = base.clone().lerp(top, 0.5).addScaledVector(dir, -lean * 0.15);
    const curve = new THREE.QuadraticBezierCurve3(base, mid, top);
    const trunk = new THREE.TubeGeometry(curve, 10, 0.26, 7, false);
    put(trunk, M.bark);
    const n = 13;
    for (let i = 0; i < n; i++) {
      const L = between(4.4, 6);
      const g = new THREE.PlaneGeometry(L, 2.1, 10, 1);
      const p = g.attributes.position;
      const bend = new Float32Array(p.count);
      for (let k = 0; k < p.count; k++) {
        const u = (p.getX(k) + L / 2) / L; // 0 at trunk, 1 at tip
        p.setX(k, u * L);
        p.setY(k, p.getY(k) * (1 - u * 0.6));
        p.setZ(k, -u * u * L * 0.55 + u * 0.8);
        bend[k] = u * u;
      }
      // lay flat (leaflets sideways), then turn round the crown
      g.rotateX(-Math.PI / 2);
      g.rotateY((i / n) * Math.PI * 2 + between(-0.2, 0.2));
      g.translate(top.x, top.y, top.z);
      g.setAttribute("aBend", new THREE.BufferAttribute(bend, 1));
      put(g, M.frond);
    }
  };
  const palms: [number, number, number, number, number][] = [
    [-34, -6, 10, 2, 2.6], [-29, -11, 9, 1.5, 3.4], [-38, 10, 8, 2.5, 2.2], [-12, 10, 9, 1.2, 1.2], [-8, 14, 10, 2, 0.5],
    [-2, 6, 9, 1.4, 4], [4, 10, 8.5, 1.8, 1.8], [-17, 4, 11, 1, 5], [46, 10, 9, 2.6, 0.3], [50, 6, 10, 2.2, 5.8],
    [42, 16, 8, 2, 1], [-44, 0, 9, 2.4, 3], [14, 30, 7, 1.5, 1.4], [-22, 22, 8, 2, 2], [30, -12, 9, 1.2, 4.2],
  ];
  for (const p of palms) palm(...p);

  // beach rocks and garden shrubs
  for (let i = 0; i < 34; i++) {
    const a = between(1.7, 3.7);
    const r = between(0.93, 1.02);
    const x = Math.cos(a) * ISLAND.a * r;
    const z = Math.sin(a) * ISLAND.b * r * 0.98;
    const s = between(0.5, 1.4);
    const g = new THREE.IcosahedronGeometry(s, 1);
    const p = g.attributes.position;
    for (let k = 0; k < p.count; k++) p.setXYZ(k, p.getX(k) * between(0.85, 1.2), p.getY(k) * between(0.5, 0.75), p.getZ(k) * between(0.85, 1.2));
    g.translate(x, height(x, z) + s * 0.2, z);
    put(worldUV(g, 2), M.rock);
  }
  for (let i = 0; i < 60; i++) {
    const x = between(-46, 50);
    const z = between(-16, 22);
    if (shore(x, z) > -0.2) continue;
    if (x > -26 && x < 38 && z > -22 && z < 8) continue; // keep shrubs off the buildings
    const s = between(0.6, 1.2);
    for (let k = 0; k < 3; k++) {
      const g = new THREE.IcosahedronGeometry(s * between(0.7, 1), 1);
      g.scale(1.2, 0.85, 1.2);
      g.translate(x + between(-0.8, 0.8) * s, GROUND + s * 0.55, z + between(-0.8, 0.8) * s);
      put(g, M.bush);
    }
  }

  // distant forested islands, faded by the haze
  {
    const g: THREE.BufferGeometry[] = [];
    const hills: [number, number, number, number, number][] = [
      [-620, -1100, 420, 70, 200], [-180, -1250, 340, 55, 180], [300, -1150, 460, 80, 220], [780, -980, 340, 60, 180], [-980, -820, 300, 50, 160],
    ];
    for (const [x, z, w, h, d] of hills) {
      const s = new THREE.SphereGeometry(1, 64, 20, 0, Math.PI * 2, 0, Math.PI / 2);
      const p = s.attributes.position;
      const col = new Float32Array(p.count * 3);
      for (let k = 0; k < p.count; k++) {
        const nx = p.getX(k);
        const nz = p.getZ(k);
        const ny = p.getY(k);
        const bump = 1 + 0.12 * Math.sin(nx * 9 + x) * Math.cos(nz * 7) + 0.05 * Math.sin(nx * 31 + nz * 23);
        p.setXYZ(k, nx * w, ny * h * bump, nz * d);
        const shade = 0.75 + 0.25 * rnd();
        col.set([0.09 * shade, 0.2 * shade, 0.1 * shade], k * 3);
      }
      s.setAttribute("color", new THREE.BufferAttribute(col, 3));
      s.translate(x, -4, z);
      g.push(s.toNonIndexed());
    }
    put(mergeGeometries(g), M.hill);
  }

  for (const [m, list] of parts) {
    const geo = mergeGeometries(list.map((g) => {
      // merge needs the same attribute set everywhere
      if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
      if (!g.attributes.normal) g.computeVertexNormals();
      return g;
    }));
    if (!geo) continue;
    const mesh = new THREE.Mesh(geo, m);
    mesh.castShadow = m !== M.sand && m !== M.hill && m !== M.grass && m !== M.pavers && m !== M.asphalt;
    mesh.receiveShadow = m !== M.hill && m !== M.frond;
    scene.add(mesh);
  }

  /* --- sea ------------------------------------------------------------ */
  const seaU = {
    uTime: { value: 0 },
    uFogD: { value: 0 },
    uSkyMix: { value: 0 },
    uFoam: { value: 1 },
    uDeep: { value: new THREE.Color() },
    uShallow: { value: new THREE.Color() },
    uSky: { value: new THREE.Color() },
    uHorizon: { value: new THREE.Color() },
    uSun: { value: new THREE.Color() },
    uSunDir: { value: new THREE.Vector3() },
    uFog: { value: new THREE.Color() },
  };
  const sea = new THREE.Mesh(new THREE.PlaneGeometry(4000, 4000).rotateX(-Math.PI / 2), new THREE.ShaderMaterial({ uniforms: seaU, vertexShader: SEA_VERT, fragmentShader: SEA_FRAG }));
  scene.add(sea);

  // nothing on the island moves as a whole: skip the per-frame matrix work
  scene.traverse((o) => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
  });

  /* --- sky and light -------------------------------------------------- */
  const sky = new Sky();
  sky.scale.setScalar(2800);
  scene.add(sky);
  const skyU = sky.material.uniforms;
  const skyFlat = new THREE.Mesh(new THREE.SphereGeometry(2700, 24, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, transparent: true, fog: false, depthWrite: false }));
  scene.add(skyFlat);
  const hemi = new THREE.HemisphereLight();
  scene.add(hemi);
  const sunL = new THREE.DirectionalLight();
  sunL.castShadow = true;
  sunL.shadow.mapSize.setScalar(quality === "high" ? 2048 : 1024);
  const sc = sunL.shadow.camera;
  sc.left = -80;
  sc.right = 80;
  sc.top = 60;
  sc.bottom = -60;
  sc.near = 10;
  sc.far = 400;
  sunL.shadow.bias = -0.0004;
  sunL.shadow.normalBias = 0.04;
  scene.add(sunL, sunL.target);
  scene.fog = new THREE.FogExp2(0xffffff, 0.002);

  // the sky is also the reflection map for glass and water-facing surfaces
  const pmrem = new THREE.PMREMGenerator(renderer);
  let env: THREE.WebGLRenderTarget | null = null;
  const envScene = new THREE.Scene();
  const envSky = new Sky();
  envSky.scale.setScalar(1000);
  envScene.add(envSky);

  // current values, eased toward the target preset
  const cur = { ...PRESETS.day } as Record<keyof Preset, number>;
  let target = PRESETS.day as Record<keyof Preset, number>;
  let blend = 1;
  const from = { ...cur };
  const colorKeys = new Set(["sun", "sky", "ground", "fog", "deep", "shallow"]);
  const ca = new THREE.Color();
  const cb = new THREE.Color();
  const apply = (rebuildEnv: boolean) => {
    const phi = THREE.MathUtils.degToRad(90 - cur.elev);
    const theta = THREE.MathUtils.degToRad(cur.az);
    const sunDir = new THREE.Vector3().setFromSphericalCoords(1, phi, theta);
    for (const u of [skyU, envSky.material.uniforms]) {
      u.turbidity.value = cur.turbidity;
      u.rayleigh.value = cur.rayleigh;
      u.mieCoefficient.value = 0.005;
      u.mieDirectionalG.value = 0.8;
      u.sunPosition.value.copy(sunDir);
    }
    // night and overcast: the light comes from the moon / the cloud layer instead
    const lightDir = cur.elev > 2 ? sunDir : new THREE.Vector3(-0.4, 0.75, 0.5).normalize();
    sunL.position.copy(lightDir).multiplyScalar(200);
    sunL.color.set(cur.sun);
    sunL.intensity = cur.sunI;
    hemi.color.set(cur.sky);
    hemi.groundColor.set(cur.ground);
    hemi.intensity = cur.hemiI;
    (scene.fog as THREE.FogExp2).color.set(cur.fog);
    (scene.fog as THREE.FogExp2).density = cur.fogD;
    const fm = skyFlat.material as THREE.MeshBasicMaterial;
    fm.color.set(cur.fog);
    fm.opacity = cur.skyMix;
    renderer.toneMappingExposure = cur.exposure;
    for (const m of [M.tower, M.office, M.glass]) m.emissiveIntensity = cur.night * 1.6;
    // reflections dim with the light: a night sky reflects almost nothing
    const envI = Math.max(0.08, 1 - Math.max(cur.night, cur.skyMix * 0.5));
    for (const m of Object.values(M)) (m as THREE.MeshStandardMaterial).envMapIntensity = envI;
    M.lamp.emissiveIntensity = cur.night * 3;
    seaU.uDeep.value.set(cur.deep);
    seaU.uShallow.value.set(cur.shallow);
    seaU.uFog.value.set(cur.fog);
    seaU.uFogD.value = cur.fogD;
    seaU.uSkyMix.value = cur.skyMix;
    // surf is lit like everything else: bright by day, faint at night
    seaU.uFoam.value = Math.min(1, 0.18 + (cur.sunI / 3) * (1 - cur.night * 0.85) + cur.hemiI * 0.1);
    seaU.uSky.value.set(cur.sky).lerp(new THREE.Color(cur.fog), cur.skyMix * 0.5);
    seaU.uHorizon.value.set(cur.fog);
    seaU.uSun.value.set(cur.sun).multiplyScalar(cur.elev > 2 ? Math.min(1, cur.sunI / 2.5) : 0.15);
    seaU.uSunDir.value.copy(lightDir);
    if (rebuildEnv) {
      env?.dispose();
      env = pmrem.fromScene(envScene, 0.04, 0.1, 2000);
      scene.environment = env.texture;
      renderer.shadowMap.needsUpdate = true;
    }
  };

  const setPreset = (s: Scene, instant = false) => {
    target = PRESETS[s] as Record<keyof Preset, number>;
    Object.assign(from, cur);
    blend = instant ? 1 : 0;
    if (instant) {
      Object.assign(cur, target);
      apply(true);
    }
  };

  const tick = (dt: number) => {
    seaU.uTime.value += dt;
    sway.value += dt;
    if (blend >= 1) return false;
    blend = Math.min(1, blend + dt / 1.6);
    const k = THREE.MathUtils.smoothstep(blend, 0, 1);
    for (const key of Object.keys(target) as (keyof Preset)[]) {
      if (colorKeys.has(key)) cur[key] = ca.set(from[key]).lerp(cb.set(target[key]), k).getHex();
      else cur[key] = from[key] + (target[key] - from[key]) * k;
    }
    // reflections and shadows are re-rendered only at the end of a blend
    apply(blend >= 1);
    return true;
  };

  // places the hotspots point at (top centre of each building)
  const anchors = {
    tower: new THREE.Vector3(TX, GROUND + TH + 6, TZ),
    about: new THREE.Vector3(-28, GROUND + 6, 8),
    skills: new THREE.Vector3(24, GROUND + 9, -2),
    work: new THREE.Vector3(20, GROUND + 10, 14),
    journey: new THREE.Vector3(6, GROUND + 17, -10),
    contact: new THREE.Vector3(2, GROUND + 5, 27),
  };

  return {
    scene,
    camera,
    setPreset,
    tick,
    anchors,
    dispose: () => {
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : m.material ? [m.material] : [];
        for (const mat of mats as THREE.MeshStandardMaterial[]) {
          for (const t of [mat.map, mat.normalMap, mat.emissiveMap]) t?.dispose();
          mat.dispose();
        }
      });
      envScene.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
      env?.dispose();
      pmrem.dispose();
    },
  };
}
