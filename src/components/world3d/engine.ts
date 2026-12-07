// Real-time island world: three.js scene with Kenney CC0 models, a rigged
// avatar that walks between islands, moving water, cars, boats and weather.
// No React in here; World3D.tsx owns the DOM and feeds state in.
import * as THREE from "three";
import { GLTFLoader, type GLTF } from "three/examples/jsm/loaders/GLTFLoader.js";
import { ISLANDS, ORDER, byId, type Island, type IslandId, type Prop } from "./layout";

export type Look = "morning" | "day" | "golden" | "blue" | "night" | "cloudy" | "rain" | "after";
export type Focus = IslandId | "home";

type Light = {
  sun: string;
  sunI: number;
  sunAt: [number, number, number];
  sky: string;
  ground: string;
  hemiI: number;
  water: string;
  fog: string;
  lamps: number; // 0..1
  rain: boolean;
};

const LOOKS: Record<Look, Light> = {
  morning: { sun: "#ffd8b0", sunI: 2.4, sunAt: [-30, 22, 18], sky: "#cfe6ff", ground: "#8a9a7a", hemiI: 1.3, water: "#3fb7c6", fog: "#e9e2d6", lamps: 0, rain: false },
  day: { sun: "#fff6e6", sunI: 3, sunAt: [18, 34, 22], sky: "#d8ecff", ground: "#90a07c", hemiI: 1.5, water: "#2fb3c9", fog: "#dfeaf0", lamps: 0, rain: false },
  golden: { sun: "#ffb46b", sunI: 2.6, sunAt: [34, 14, -6], sky: "#ffd9b0", ground: "#8c7b62", hemiI: 1.2, water: "#3aa3b4", fog: "#f3d9bd", lamps: 0.2, rain: false },
  blue: { sun: "#a9b8ff", sunI: 1.1, sunAt: [30, 18, 10], sky: "#7a8ccc", ground: "#3d4660", hemiI: 1.15, water: "#2b5f8c", fog: "#5d6a9c", lamps: 1, rain: false },
  night: { sun: "#9fb4ff", sunI: 0.9, sunAt: [-14, 30, 12], sky: "#4a5c94", ground: "#262c45", hemiI: 1.05, water: "#18385e", fog: "#1f2a48", lamps: 1, rain: false },
  cloudy: { sun: "#f2f4f8", sunI: 1.4, sunAt: [10, 30, 20], sky: "#d9dee6", ground: "#7f8a7c", hemiI: 1.6, water: "#4e9fae", fog: "#cfd6dd", lamps: 0, rain: false },
  rain: { sun: "#dfe6ee", sunI: 0.9, sunAt: [10, 30, 20], sky: "#aeb8c6", ground: "#5f6a66", hemiI: 1.3, water: "#3c7f90", fog: "#a9b3bf", lamps: 0.4, rain: true },
  after: { sun: "#ffe6c4", sunI: 2.2, sunAt: [20, 26, 16], sky: "#d4e4f0", ground: "#7d8f7a", hemiI: 1.4, water: "#36a9bb", fog: "#dbe3e6", lamps: 0, rain: false },
};

const FOV = 28;
// mostly from the south so the island chain runs left to right across the screen
const CAM_DIR = new THREE.Vector3(0.42, 1.15, 1).normalize();
const SAND = "#efd9a8";
const SPEED = 2.4; // walk, units per second

export type EngineOpts = {
  reduced: boolean;
  labels: () => Partial<Record<IslandId, HTMLElement | null>>;
  bubble: () => HTMLElement | null;
  onSelect: (id: IslandId) => void;
  onAvatar: () => void;
  onReady: () => void;
};

type Walker = { pts: THREE.Vector3[]; i: number; then: () => void };

export class World3D {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(FOV, 1, 0.5, 400);
  private loader = new GLTFLoader();
  private cache = new Map<string, Promise<GLTF>>();
  private clock = new THREE.Clock();
  private raf = 0;
  private running = true;
  private disposed = false;
  private size = { w: 1, h: 1 };
  private panel = { side: null as "left" | "right" | null, width: 0 };

  private sun = new THREE.DirectionalLight("#fff", 3);
  private sunOff = new THREE.Vector3(18, 34, 22);
  private hemi = new THREE.HemisphereLight("#fff", "#888", 1.5);
  private water!: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private time = { value: 0 };
  private foam: THREE.Mesh<THREE.ShapeGeometry, THREE.MeshBasicMaterial>[] = [];
  private grounds: THREE.Object3D[] = [];
  private swayers: { o: THREE.Object3D; k: number }[] = [];
  private lamps: { light: THREE.PointLight; glow: THREE.Sprite; max: number }[] = [];
  private beam?: THREE.Object3D;
  private flag?: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshStandardMaterial>;
  private flagBase?: Float32Array;
  private cars: { o: THREE.Object3D; t: number; speed: number; path: THREE.Vector3[] }[] = [];
  private boats: { o: THREE.Object3D; c: THREE.Vector3; r: number; t: number; speed: number }[] = [];
  private clouds: THREE.Object3D[] = [];
  private birds: { o: THREE.Group; wings: THREE.Mesh[]; t: number; r: number; c: THREE.Vector3; speed: number }[] = [];
  private rain?: THREE.LineSegments<THREE.BufferGeometry, THREE.LineBasicMaterial>;
  private look: Light = LOOKS.day;
  private lookTo: Light = LOOKS.day;

  // camera state (smoothed)
  private target = new THREE.Vector3();
  private targetTo = new THREE.Vector3();
  private dist = 60;
  private distTo = 60;
  private focus: Focus = "home";
  private pointer = new THREE.Vector2(0, 0);
  private parallax = new THREE.Vector2(0, 0);

  // avatar
  private avatar?: THREE.Group;
  private mixer?: THREE.AnimationMixer;
  private actions = new Map<string, THREE.AnimationAction>();
  private current?: THREE.AnimationAction;
  private walker?: Walker;
  private island: IslandId = "about";
  private idleFor = 0;
  private sitting = false;
  private ray = new THREE.Raycaster();

  constructor(
    private canvas: HTMLCanvasElement,
    private opts: EngineOpts,
  ) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.scene.fog = new THREE.Fog("#dfeaf0", 70, 160);

    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -36;
    sc.right = 36;
    sc.top = 22;
    sc.bottom = -22;
    sc.near = 1;
    sc.far = 120;
    this.sun.shadow.bias = -0.0004;
    this.sun.shadow.normalBias = 0.03;
    this.scene.add(this.sun, this.sun.target, this.hemi);

    this.buildSea();
    ISLANDS.forEach((i) => this.buildIsland(i));
    this.buildBridges();
    this.buildExtras();
    this.buildSky();
    this.applyLook(1);

    this.target.set(0, 0, 0);
    this.targetTo.copy(this.target);
    canvas.addEventListener("pointermove", this.onMove);
    canvas.addEventListener("click", this.onClick);

    Promise.all([this.loadProps(), this.loadAvatar()])
      .then(() => {
        if (this.disposed) return;
        this.opts.onReady();
      })
      .catch((e) => console.warn("world3d: load failed", e));
    this.raf = requestAnimationFrame(this.frame);
  }

  // ---------------------------------------------------------------- public

  resize(w: number, h: number) {
    this.size = { w: Math.max(1, w), h: Math.max(1, h) };
    this.renderer.setSize(this.size.w, this.size.h, false);
    this.camera.aspect = this.size.w / this.size.h;
    this.frameView(true);
  }

  setPanel(side: "left" | "right" | null, width: number) {
    this.panel = { side, width };
    this.frameView(false);
  }

  setRunning(on: boolean) {
    this.running = on;
    if (on) this.clock.getDelta();
  }

  setLook(look: Look) {
    this.lookTo = LOOKS[look];
    if (this.opts.reduced) this.applyLook(1);
  }

  setFocus(id: Focus) {
    this.focus = id;
    this.frameView(false);
    if (id !== "home") this.walkTo(id);
  }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.canvas.removeEventListener("pointermove", this.onMove);
    this.canvas.removeEventListener("click", this.onClick);
    this.scene.traverse((o) => {
      const m = o as THREE.Mesh;
      if (m.geometry) m.geometry.dispose();
      const mat = m.material as THREE.Material | THREE.Material[] | undefined;
      (Array.isArray(mat) ? mat : mat ? [mat] : []).forEach((x) => {
        Object.values(x).forEach((v) => v instanceof THREE.Texture && v.dispose());
        x.dispose();
      });
    });
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  // ---------------------------------------------------------------- camera

  private frameView(snap: boolean) {
    const aspect = this.size.w / this.size.h;
    const tan = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    if (this.focus === "home") {
      // fit the whole chain (about 52 units across, about 30 deep on screen)
      const byW = 70 / (2 * tan * aspect);
      const byH = 26 / (2 * tan);
      this.distTo = Math.max(byW, byH);
      this.targetTo.set(0, 0, 0.5);
    } else {
      const i = byId[this.focus];
      this.distTo = i.view.dist * Math.max(1, 1.25 / aspect);
      this.targetTo.set(i.x, 0.6, i.z);
    }
    // keep the open island in the free space beside the info panel
    const shift = this.focus !== "home" && this.panel.side ? this.panel.width / 2 : 0;
    const dir = this.panel.side === "right" ? 1 : -1;
    this.camera.setViewOffset(this.size.w, this.size.h, dir * shift, 0, this.size.w, this.size.h);
    if (snap || this.opts.reduced) {
      this.target.copy(this.targetTo);
      this.dist = this.distTo;
    }
  }

  private placeCamera(dt: number) {
    const k = this.opts.reduced ? 1 : 1 - Math.exp(-dt * 2.6);
    this.target.lerp(this.targetTo, k);
    this.dist += (this.distTo - this.dist) * k;
    this.parallax.lerp(this.pointer, 1 - Math.exp(-dt * 3));
    const yaw = this.opts.reduced ? 0 : this.parallax.x * 0.06;
    const dir = CAM_DIR.clone().applyAxisAngle(new THREE.Vector3(0, 1, 0), yaw);
    dir.y += this.opts.reduced ? 0 : -this.parallax.y * 0.05;
    this.camera.position.copy(this.target).addScaledVector(dir.normalize(), this.dist);
    this.camera.lookAt(this.target);
  }

  // ---------------------------------------------------------------- world

  private buildSea() {
    const geo = new THREE.PlaneGeometry(320, 320, 200, 200);
    const mat = new THREE.MeshStandardMaterial({
      color: "#2fb3c9",
      roughness: 0.45,
      metalness: 0,
      flatShading: true,
      transparent: true,
      opacity: 0.9,
    });
    mat.onBeforeCompile = (s) => {
      s.uniforms.uTime = this.time;
      s.vertexShader = s.vertexShader
        .replace("#include <common>", "#include <common>\nuniform float uTime;")
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
           float w = sin(position.x * 0.32 + uTime * 0.9) * 0.11 + cos(position.y * 0.27 + uTime * 0.7) * 0.09
                   + sin((position.x + position.y) * 0.8 + uTime * 1.6) * 0.035;
           transformed.z += w;`,
        );
    };
    this.water = new THREE.Mesh(geo, mat);
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.y = -0.42;
    this.water.receiveShadow = true;
    this.scene.add(this.water);

    // the sea floor gives the water its depth colour; shallows glow near land
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(320, 320),
      new THREE.MeshStandardMaterial({ color: "#0f5f73", roughness: 1 }),
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -3;
    this.scene.add(floor);
  }

  private rounded(w: number, d: number, r: number) {
    const s = new THREE.Shape();
    const x = -w / 2;
    const y = -d / 2;
    r = Math.min(r, w / 2, d / 2);
    s.moveTo(x + r, y);
    s.lineTo(x + w - r, y);
    s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + d - r);
    s.quadraticCurveTo(x + w, y + d, x + w - r, y + d);
    s.lineTo(x + r, y + d);
    s.quadraticCurveTo(x, y + d, x, y + d - r);
    s.lineTo(x, y + r);
    s.quadraticCurveTo(x, y, x + r, y);
    return s;
  }

  private slab(shape: THREE.Shape, depth: number, top: string, side: string, bevel = 0.18) {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelSegments: 3, curveSegments: 18 });
    g.rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, [
      new THREE.MeshStandardMaterial({ color: top, roughness: 0.95 }),
      new THREE.MeshStandardMaterial({ color: side, roughness: 0.95 }),
    ]);
    m.receiveShadow = true;
    return m;
  }

  private buildIsland(i: Island) {
    const g = new THREE.Group();
    g.position.set(i.x, 0, i.z);
    const r = Math.min(i.w, i.d) * 0.38;

    const sand = this.slab(this.rounded(i.w + 2.2, i.d + 2.2, r + 1), 1.6, SAND, "#d9b980", 0.35);
    sand.position.y = -1.95;
    const shallow = new THREE.Mesh(
      new THREE.ShapeGeometry(this.rounded(i.w + 6, i.d + 6, r + 3), 24),
      new THREE.MeshBasicMaterial({ color: "#7fe3e0", transparent: true, opacity: 0.55, depthWrite: false }),
    );
    shallow.rotation.x = -Math.PI / 2;
    shallow.position.y = -1.2;

    const grass = this.slab(this.rounded(i.w, i.d, r), 0.5, i.grass, "#a98b5c", 0.2);
    grass.position.y = -0.7;
    grass.userData.island = i.id;
    sand.userData.island = i.id;
    this.grounds.push(grass, sand);

    const outer = this.rounded(i.w + 3.4, i.d + 3.4, r + 1.6);
    outer.holes.push(this.rounded(i.w + 2.6, i.d + 2.6, r + 1.2) as unknown as THREE.Path);
    const foam = new THREE.Mesh(
      new THREE.ShapeGeometry(outer, 24),
      new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.5, depthWrite: false }),
    );
    foam.rotation.x = -Math.PI / 2;
    foam.position.y = -0.3;
    foam.userData.phase = i.x * 0.3;
    this.foam.push(foam);

    g.add(shallow, sand, grass, foam);
    this.scene.add(g);
  }

  /** A gate point on an island edge, toward its neighbour. */
  private gate(i: Island, side: 1 | -1) {
    return new THREE.Vector3(i.x + side * (i.w / 2 - 0.4), 0, i.z + 1.4);
  }

  private buildBridges() {
    const wood = new THREE.MeshStandardMaterial({ color: "#b07a4a", roughness: 0.9 });
    const dark = new THREE.MeshStandardMaterial({ color: "#7a5333", roughness: 0.9 });
    for (let k = 0; k < ISLANDS.length - 1; k++) {
      const a = this.gate(ISLANDS[k], 1);
      const b = this.gate(ISLANDS[k + 1], -1);
      const len = a.distanceTo(b);
      const g = new THREE.Group();
      g.position.copy(a).lerp(b, 0.5);
      g.lookAt(b.x, g.position.y, b.z);
      const n = Math.round(len / 0.32);
      for (let p = 0; p < n; p++) {
        const plank = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.08, 0.26), p % 2 ? wood : dark);
        plank.position.set(0, 0.02 + Math.sin((p / n) * Math.PI) * 0.35, -len / 2 + (p + 0.5) * (len / n));
        plank.castShadow = plank.receiveShadow = true;
        g.add(plank);
      }
      for (let p = 0; p <= 4; p++) {
        for (const side of [-0.72, 0.72]) {
          const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.07, 2.2, 6), dark);
          const z = -len / 2 + (p / 4) * len;
          post.position.set(side, -0.4 + Math.sin((p / 4) * Math.PI) * 0.35, z);
          post.castShadow = true;
          g.add(post);
        }
      }
      for (const side of [-0.72, 0.72]) {
        const pts = Array.from({ length: 12 }, (_, s) => {
          const t = s / 11;
          return new THREE.Vector3(side, 0.62 + Math.sin(t * Math.PI) * 0.35, -len / 2 + t * len);
        });
        const rail = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.045, 5), wood);
        rail.castShadow = true;
        g.add(rail);
      }
      this.scene.add(g);
    }
  }

  private buildExtras() {
    // ring road with cars on the Work island
    const w = byId.work;
    const loop = this.rounded(9.4, 7.6, 2.2);
    const hole = this.rounded(8.2, 6.4, 1.6);
    const ring = loop.clone();
    ring.holes.push(hole as unknown as THREE.Path);
    const road = new THREE.Mesh(new THREE.ShapeGeometry(ring, 32), new THREE.MeshStandardMaterial({ color: "#4a4f57", roughness: 0.85 }));
    road.rotation.x = -Math.PI / 2;
    road.position.set(w.x + 0.3, 0.012, w.z - 0.9);
    road.receiveShadow = true;
    this.scene.add(road);
    const mid = this.rounded(8.8, 7, 1.9).getSpacedPoints(160);
    const path = mid.map((p) => new THREE.Vector3(w.x + 0.3 + p.x, 0.02, w.z - 0.9 - p.y));
    const dash = new THREE.MeshBasicMaterial({ color: "#f4f1e6" });
    path.forEach((p, n) => {
      if (n % 4) return;
      const next = path[(n + 1) % path.length];
      const m = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.01, 0.22), dash);
      m.position.copy(p);
      m.lookAt(next.x, p.y, next.z);
      this.scene.add(m);
    });
    // lane offsets: inner and outer lanes go opposite ways
    const lane = (off: number) =>
      path.map((p, n) => {
        const a = path[(n + path.length - 1) % path.length];
        const b = path[(n + 1) % path.length];
        const t = b.clone().sub(a).normalize();
        return p.clone().add(new THREE.Vector3(-t.z, 0, t.x).multiplyScalar(off));
      });
    const outer = lane(0.26);
    const inner = lane(-0.26).reverse();
    (["cars/taxi", "cars/sedan", "cars/van", "cars/delivery"] as const).forEach((m, n) => {
      const holder = new THREE.Group();
      this.scene.add(holder);
      this.cars.push({ o: holder, t: n / 4, speed: 0.045 + n * 0.006, path: n % 2 ? inner : outer });
      this.model(m).then((o) => holder.add(this.fit(o, { w: 0.55 })));
    });

    // lighthouse and dock on Contact
    const c = byId.contact;
    const lh = new THREE.Group();
    lh.position.set(c.x + 2.4, 0, c.z - 2.2);
    const white = new THREE.MeshStandardMaterial({ color: "#f6f3ec", roughness: 0.7 });
    const red = new THREE.MeshStandardMaterial({ color: "#d4483b", roughness: 0.7 });
    for (let s = 0; s < 5; s++) {
      const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.62 - (s + 1) * 0.06, 0.62 - s * 0.06, 0.7, 20), s % 2 ? red : white);
      seg.position.y = 0.35 + s * 0.7;
      seg.castShadow = true;
      lh.add(seg);
    }
    const cab = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.5, 16), new THREE.MeshStandardMaterial({ color: "#fff6c8", emissive: "#ffd36b", emissiveIntensity: 0.2 }));
    cab.position.y = 3.75;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.48, 0.5, 16), red);
    roof.position.y = 4.25;
    lh.add(cab, roof);
    const beam = new THREE.Mesh(
      new THREE.ConeGeometry(1.4, 9, 24, 1, true),
      new THREE.MeshBasicMaterial({ color: "#fff1b8", transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending }),
    );
    beam.rotation.z = Math.PI / 2;
    beam.position.x = 4.5;
    const beamPivot = new THREE.Group();
    beamPivot.position.y = 3.75;
    beamPivot.add(beam);
    lh.add(beamPivot);
    this.beam = beamPivot;
    this.addLamp(new THREE.Vector3(c.x + 2.4, 3.8, c.z - 2.2), "#ffd97a", 6);
    this.scene.add(lh);

    const dock = new THREE.Group();
    dock.position.set(c.x + 0.6, 0, c.z + c.d / 2 + 1.2);
    const plankMat = new THREE.MeshStandardMaterial({ color: "#a8754a", roughness: 0.9 });
    for (let p = 0; p < 10; p++) {
      const plank = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.08, 0.26), plankMat);
      plank.position.set(0, 0.0, p * 0.32);
      plank.castShadow = plank.receiveShadow = true;
      dock.add(plank);
    }
    this.scene.add(dock);

    // flag on the school (Journey)
    const j = byId.journey;
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 3.4, 8), new THREE.MeshStandardMaterial({ color: "#d9dde2", metalness: 0.4, roughness: 0.4 }));
    pole.position.set(j.x + 3, 1.7, j.z + 0.2);
    pole.castShadow = true;
    const flagGeo = new THREE.PlaneGeometry(1.1, 0.7, 12, 4);
    this.flagBase = Float32Array.from(flagGeo.attributes.position.array as Float32Array);
    const flagTex = this.flagTexture();
    this.flag = new THREE.Mesh(flagGeo, new THREE.MeshStandardMaterial({ map: flagTex, side: THREE.DoubleSide, roughness: 0.8 }));
    this.flag.position.set(j.x + 3 + 0.56, 3.05, j.z + 0.2);
    this.flag.castShadow = true;
    this.scene.add(pole, this.flag);

    // semester numbers above the four signs
    [
      [-3.2, 1.2],
      [-1.1, 2.3],
      [1.1, 2.3],
      [3.2, 1.2],
    ].forEach(([x, z], n) => {
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: this.badge(String(n + 1)), depthWrite: false }));
      s.position.set(j.x + x, 1.55, j.z + z);
      s.scale.setScalar(0.55);
      this.scene.add(s);
    });

    // street lamps and the campfire glow at night
    this.addLamp(new THREE.Vector3(w.x - 5.2, 1.4, w.z + 3.9), "#ffd28a", 5);
    this.addLamp(new THREE.Vector3(w.x + 5.6, 1.4, w.z + 3.8), "#ffd28a", 5);
    this.addLamp(new THREE.Vector3(c.x - 0.2, 0.5, c.z + 0.4), "#ff9a4a", 5);
    const sk = byId.skills;
    this.addLamp(new THREE.Vector3(sk.x + 0.3, 1.35, sk.z + 0.4), "#ffe2a8", 4);

    // canoes drifting near the shores
    [
      [c.x + 2, c.z + 7, 2.4],
      [byId.about.x - 3, byId.about.z + 8, 2.8],
    ].forEach(([x, z, r], n) => {
      const holder = new THREE.Group();
      this.scene.add(holder);
      this.boats.push({ o: holder, c: new THREE.Vector3(x, -0.35, z), r, t: n * 2, speed: 0.12 + n * 0.03 });
      this.model("nature/canoe").then((o) => holder.add(this.fit(o, { w: 2.2 })));
    });
  }

  private addLamp(at: THREE.Vector3, color: string, max: number) {
    const light = new THREE.PointLight(color, 0, 9, 1.6);
    light.position.copy(at);
    const glow = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.glowTexture(), color, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }),
    );
    glow.position.copy(at);
    glow.scale.setScalar(1.6);
    this.scene.add(light, glow);
    this.lamps.push({ light, glow, max });
  }

  private buildSky() {
    const white = new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1, flatShading: true });
    for (let n = 0; n < 9; n++) {
      const g = new THREE.Group();
      const parts = 3 + (n % 3);
      for (let p = 0; p < parts; p++) {
        const s = new THREE.Mesh(new THREE.IcosahedronGeometry(1 + ((p * 7 + n) % 5) * 0.25, 1), white);
        s.position.set(p * 1.3 - parts * 0.6, Math.sin(p * 2.1) * 0.3, Math.cos(p * 1.7 + n) * 0.6);
        s.scale.y = 0.6;
        g.add(s);
      }
      // a band of clouds drifting behind the islands, never over them
      g.position.set(-60 + n * 14, 4 + (n % 3) * 1.5, -24 - (n % 3) * 6);
      this.clouds.push(g);
      this.scene.add(g);
    }
    const wingMat = new THREE.MeshBasicMaterial({ color: "#2f3540", side: THREE.DoubleSide });
    for (let n = 0; n < 4; n++) {
      const g = new THREE.Group();
      const wings = [-1, 1].map((side) => {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, -0.12, 0, 0, 0.12, side * 0.55, 0, 0], 3));
        const m = new THREE.Mesh(geo, wingMat);
        g.add(m);
        return m;
      });
      this.birds.push({ o: g, wings, t: n * 1.6, r: 9 + n * 3, c: new THREE.Vector3(-10 + n * 7, 7 + n, -2 + n), speed: 0.25 + n * 0.04 });
      this.scene.add(g);
    }
    // rain streaks around the camera target
    const N = 1400;
    const pos = new Float32Array(N * 6);
    for (let n = 0; n < N; n++) {
      const x = (Math.random() - 0.5) * 70;
      const y = Math.random() * 22;
      const z = (Math.random() - 0.5) * 50;
      pos.set([x, y, z, x + 0.08, y - 0.6, z], n * 6);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    this.rain = new THREE.LineSegments(geo, new THREE.LineBasicMaterial({ color: "#dfe8f2", transparent: true, opacity: 0 }));
    this.scene.add(this.rain);
  }

  private canvasTexture(draw: (c: CanvasRenderingContext2D, s: number) => void, s = 128) {
    const cv = document.createElement("canvas");
    cv.width = cv.height = s;
    draw(cv.getContext("2d")!, s);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  private glowTexture() {
    return this.canvasTexture((c, s) => {
      const g = c.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      g.addColorStop(0, "rgba(255,255,255,1)");
      g.addColorStop(0.3, "rgba(255,255,255,.45)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, s, s);
    });
  }

  private badge(text: string) {
    return this.canvasTexture((c, s) => {
      c.fillStyle = "#1f6f5c";
      c.beginPath();
      c.arc(s / 2, s / 2, s / 2 - 6, 0, Math.PI * 2);
      c.fill();
      c.lineWidth = 8;
      c.strokeStyle = "#fffaf0";
      c.stroke();
      c.fillStyle = "#fffaf0";
      c.font = `700 ${s * 0.5}px system-ui, sans-serif`;
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(text, s / 2, s / 2 + 4);
    });
  }

  private flagTexture() {
    return this.canvasTexture((c, s) => {
      c.fillStyle = "#e23b3b";
      c.fillRect(0, 0, s, s / 2);
      c.fillStyle = "#ffffff";
      c.fillRect(0, s / 2, s, s / 2);
    });
  }

  // ---------------------------------------------------------------- models

  private model(path: string) {
    let p = this.cache.get(path);
    if (!p) {
      p = this.loader.loadAsync(`/world3d/${path}.glb`);
      this.cache.set(path, p);
    }
    return p.then((g) => g.scene.clone(true));
  }

  /** Scale a model to a target height or footprint, centre it, sit it on y=0. */
  private fit(o: THREE.Object3D, size: { h?: number; w?: number }) {
    const box = new THREE.Box3().setFromObject(o);
    const s = box.getSize(new THREE.Vector3());
    const k = size.h ? size.h / Math.max(s.y, 1e-3) : (size.w ?? 1) / Math.max(s.x, s.z, 1e-3);
    const c = box.getCenter(new THREE.Vector3());
    o.scale.multiplyScalar(k);
    o.position.set(-c.x * k, -box.min.y * k, -c.z * k);
    o.traverse((m) => {
      if ((m as THREE.Mesh).isMesh) {
        m.castShadow = true;
        m.receiveShadow = true;
      }
    });
    const holder = new THREE.Group();
    holder.add(o);
    return holder;
  }

  private loadProps() {
    const jobs: Promise<void>[] = [];
    for (const i of ISLANDS) {
      for (const p of i.props) jobs.push(this.place(i, p));
    }
    return Promise.all(jobs);
  }

  private async place(i: Island, p: Prop) {
    const o = this.fit(await this.model(p.m), { h: p.h, w: p.w });
    o.position.set(i.x + p.x, 0, i.z + p.z);
    o.rotation.y = THREE.MathUtils.degToRad(p.r ?? 0);
    if (p.sway) this.swayers.push({ o, k: Math.random() * 6 });
    this.scene.add(o);
  }

  private async loadAvatar() {
    const gltf = await this.loader.loadAsync("/world3d/chars/character-male-f.glb");
    const body = gltf.scene;
    // Outfit from the owner's photo: white tee, khaki trousers, white sneakers.
    body.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true;
      const mat = m.material as THREE.MeshStandardMaterial;
      if (mat.map?.image) mat.map = this.outfit(mat.map);
    });
    const glasses = (await this.loader.loadAsync("/world3d/chars/aid-glasses.glb")).scene;
    const head = body.getObjectByName("head");
    body.updateMatrixWorld(true);
    if (head) head.attach(glasses);
    else body.add(glasses);

    const holder = new THREE.Group();
    // about a third of a house tall: big enough to read as a person from the overview
    const tall = new THREE.Box3().setFromObject(body).getSize(new THREE.Vector3()).y;
    body.scale.setScalar(1.45 / Math.max(tall, 1e-3));
    holder.add(body);
    holder.userData.avatar = true;
    const home = byId.about;
    holder.position.set(home.x + home.home[0], 0, home.z + home.home[1]);
    holder.rotation.y = 0.5;
    this.avatar = holder;
    this.scene.add(holder);

    this.mixer = new THREE.AnimationMixer(body);
    for (const clip of gltf.animations) this.actions.set(clip.name, this.mixer.clipAction(clip));
    this.play("idle");
  }

  private outfit(src: THREE.Texture) {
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
    tint(288, 256, 32, 128, [246, 245, 240]); // shirt
    tint(160, 256, 32, 128, [205, 182, 132]); // trousers
    tint(96, 384, 32, 128, [238, 238, 236]); // shoes
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    t.flipY = src.flipY;
    t.magFilter = THREE.NearestFilter;
    return t;
  }

  private play(name: string, once = false, then?: () => void) {
    const next = this.actions.get(name);
    if (!next || !this.mixer) return;
    if (this.current === next && !once) return;
    next.reset();
    next.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    next.clampWhenFinished = once;
    next.enabled = true;
    if (this.current) next.crossFadeFrom(this.current, 0.25, false);
    next.play();
    this.current = next;
    if (once && then) {
      const mixer = this.mixer;
      const done = (e: { action: THREE.AnimationAction }) => {
        if (e.action !== next) return;
        mixer.removeEventListener("finished", done);
        then();
      };
      mixer.addEventListener("finished", done);
    }
  }

  // ---------------------------------------------------------------- avatar

  private walkTo(id: IslandId) {
    if (!this.avatar) return;
    const from = ORDER.indexOf(this.island);
    const to = ORDER.indexOf(id);
    const pts: THREE.Vector3[] = [];
    const step = to >= from ? 1 : -1;
    for (let k = from; k !== to; k += step) {
      pts.push(this.gate(ISLANDS[k], step as 1 | -1), this.gate(ISLANDS[k + step], (-step) as 1 | -1));
    }
    const dest = byId[id];
    pts.push(new THREE.Vector3(dest.x + dest.home[0], 0, dest.z + dest.home[1]));
    this.island = id;
    this.sitting = false;
    if (this.opts.reduced) {
      this.avatar.position.copy(pts[pts.length - 1]);
      this.arrive();
      return;
    }
    this.walker = { pts, i: 0, then: () => this.arrive() };
    this.play(from === to ? "walk" : Math.abs(to - from) > 1 ? "sprint" : "walk");
  }

  private arrive() {
    this.walker = undefined;
    this.idleFor = 0;
    const i = byId[this.island];
    if (i.sit && !this.opts.reduced) {
      // stroll to the desk and sit down to work
      const seat = new THREE.Vector3(i.x + i.sit.x, 0, i.z + i.sit.z + 0.45);
      const r = i.sit.r;
      this.walker = {
        pts: [seat],
        i: 0,
        then: () => {
          this.walker = undefined;
          this.avatar!.rotation.y = THREE.MathUtils.degToRad(r);
          this.avatar!.position.z -= 0.25;
          this.sitting = true;
          this.play("sit");
        },
      };
      this.play("walk");
      return;
    }
    this.faceCamera();
    this.play("emote-yes", true, () => this.play("idle"));
  }

  private faceCamera() {
    if (!this.avatar) return;
    const to = this.camera.position.clone().sub(this.avatar.position);
    this.avatar.rotation.y = Math.atan2(to.x, to.z);
  }

  private stepAvatar(dt: number) {
    if (!this.avatar) return;
    const w = this.walker;
    if (w) {
      const goal = w.pts[w.i];
      const d = goal.clone().sub(this.avatar.position);
      d.y = 0;
      const len = d.length();
      const speed = this.current === this.actions.get("sprint") ? SPEED * 2 : SPEED;
      if (len < 0.08) {
        w.i++;
        if (w.i >= w.pts.length) w.then();
        return;
      }
      const move = Math.min(len, speed * dt);
      this.avatar.position.addScaledVector(d.normalize(), move);
      const want = Math.atan2(d.x, d.z);
      let diff = want - this.avatar.rotation.y;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      this.avatar.rotation.y += diff * Math.min(1, dt * 10);
      // follow the bridge arch
      this.avatar.position.y = this.bridgeHeight(this.avatar.position);
      return;
    }
    if (this.sitting || this.opts.reduced) return;
    this.idleFor += dt;
    if (this.idleFor > 7 + Math.random() * 4) {
      this.idleFor = 0;
      const i = byId[this.island];
      const [x, z] = i.wander[Math.floor(Math.random() * i.wander.length)];
      this.walker = {
        pts: [new THREE.Vector3(i.x + x, 0, i.z + z)],
        i: 0,
        then: () => {
          this.walker = undefined;
          this.faceCamera();
          this.play(Math.random() < 0.35 ? "interact-right" : "idle", true, () => this.play("idle"));
        },
      };
      this.play("walk");
    }
  }

  /** Height of the walking surface: the bridges arch over the water. */
  private bridgeHeight(p: THREE.Vector3) {
    for (let k = 0; k < ISLANDS.length - 1; k++) {
      const a = this.gate(ISLANDS[k], 1);
      const b = this.gate(ISLANDS[k + 1], -1);
      const ab = b.clone().sub(a);
      const t = p.clone().sub(a).dot(ab) / ab.lengthSq();
      if (t > 0 && t < 1) {
        const off = a.clone().addScaledVector(ab, t).distanceTo(p);
        if (off < 1) return 0.06 + Math.sin(t * Math.PI) * 0.35;
      }
    }
    return 0;
  }

  // ---------------------------------------------------------------- look

  private applyLook(k: number) {
    const a = this.look;
    const b = this.lookTo;
    const mix = (x: string, y: string) => new THREE.Color(x).lerp(new THREE.Color(y), k);
    const n = (x: number, y: number) => x + (y - x) * k;
    this.sun.color.copy(mix(a.sun, b.sun));
    this.sun.intensity = n(a.sunI, b.sunI);
    this.sunOff.set(n(a.sunAt[0], b.sunAt[0]), n(a.sunAt[1], b.sunAt[1]), n(a.sunAt[2], b.sunAt[2]));
    this.hemi.color.copy(mix(a.sky, b.sky));
    this.hemi.groundColor.copy(mix(a.ground, b.ground));
    this.hemi.intensity = n(a.hemiI, b.hemiI);
    this.water.material.color.copy(mix(a.water, b.water));
    (this.scene.fog as THREE.Fog).color.copy(mix(a.fog, b.fog));
    const lamps = n(a.lamps, b.lamps);
    for (const l of this.lamps) {
      l.light.intensity = l.max * lamps;
      l.glow.material.opacity = 0.85 * lamps;
    }
    if (this.beam) (this.beam.children[0] as THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>).material.opacity = 0.16 * lamps;
    if (this.rain) this.rain.material.opacity = n(a.rain ? 0.55 : 0, b.rain ? 0.55 : 0);
    if (k >= 1) this.look = b;
  }

  private lookT = 1;
  private lookFrom?: Light;

  private stepLook(dt: number) {
    if (this.lookTo !== this.look) {
      if (this.lookFrom !== this.look) {
        this.lookFrom = this.look;
        this.lookT = 0;
      }
      this.lookT = Math.min(1, this.lookT + dt / 1.6);
      this.applyLook(this.lookT);
    }
  }

  // ---------------------------------------------------------------- input

  private onMove = (e: PointerEvent) => {
    const r = this.canvas.getBoundingClientRect();
    this.pointer.set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    const hit = this.pick(e);
    this.canvas.style.cursor = hit ? "pointer" : "";
  };

  private onClick = (e: MouseEvent) => {
    const hit = this.pick(e);
    if (hit === "avatar") {
      this.opts.onAvatar();
      if (!this.walker && !this.sitting) this.play("jump", true, () => this.play("idle"));
    } else if (hit) this.opts.onSelect(hit);
  };

  private pick(e: MouseEvent): IslandId | "avatar" | null {
    const r = this.canvas.getBoundingClientRect();
    const ndc = new THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    this.ray.setFromCamera(ndc, this.camera);
    if (this.avatar && this.ray.intersectObject(this.avatar, true).length) return "avatar";
    const hit = this.ray.intersectObjects(this.grounds, false)[0];
    return (hit?.object.userData.island as IslandId) ?? null;
  }

  // ---------------------------------------------------------------- frame

  private v = new THREE.Vector3();

  private frame = () => {
    this.raf = requestAnimationFrame(this.frame);
    if (!this.running) return;
    const dt = Math.min(this.clock.getDelta(), 0.05);
    const still = this.opts.reduced;
    if (!still) this.time.value += dt;
    const t = this.time.value;

    this.stepLook(dt);
    this.mixer?.update(dt);
    this.stepAvatar(dt);
    this.placeCamera(dt);

    for (const f of this.foam) {
      const s = 1 + Math.sin(t * 0.9 + f.userData.phase) * 0.02;
      f.scale.set(s, s, 1);
      f.material.opacity = 0.32 + Math.sin(t * 0.9 + f.userData.phase) * 0.18;
    }
    for (const s of this.swayers) {
      s.o.rotation.z = Math.sin(t * 1.1 + s.k) * 0.03;
      s.o.rotation.x = Math.cos(t * 0.8 + s.k) * 0.02;
    }
    for (const c of this.cars) {
      c.t = (c.t + dt * c.speed) % 1;
      const n = c.path.length;
      const f = c.t * n;
      const a = c.path[Math.floor(f) % n];
      const b = c.path[(Math.floor(f) + 1) % n];
      c.o.position.copy(a).lerp(b, f % 1);
      c.o.lookAt(b.x, c.o.position.y, b.z);
    }
    for (const b of this.boats) {
      b.t += dt * b.speed;
      b.o.position.set(b.c.x + Math.cos(b.t) * b.r, b.c.y + Math.sin(t * 1.4 + b.r) * 0.06, b.c.z + Math.sin(b.t) * b.r * 0.6);
      b.o.rotation.y = -b.t + Math.PI;
      b.o.rotation.z = Math.sin(t * 1.2 + b.r) * 0.05;
    }
    for (const c of this.clouds) {
      c.position.x += dt * 0.6;
      if (c.position.x > 70) c.position.x = -70;
    }
    for (const b of this.birds) {
      b.t += dt * b.speed;
      b.o.position.set(b.c.x + Math.cos(b.t) * b.r, b.c.y + Math.sin(b.t * 2) * 0.4, b.c.z + Math.sin(b.t) * b.r);
      b.o.rotation.y = -b.t;
      const flap = Math.sin(t * 9 + b.r) * 0.6;
      b.wings[0].rotation.z = flap;
      b.wings[1].rotation.z = -flap;
    }
    if (this.beam) this.beam.rotation.y = t * 0.8;
    if (this.flag && this.flagBase) {
      const pos = this.flag.geometry.attributes.position as THREE.BufferAttribute;
      for (let n = 0; n < pos.count; n++) {
        const x = this.flagBase[n * 3] + 0.55;
        pos.setZ(n, Math.sin(x * 5 - t * 4) * 0.08 * x);
      }
      pos.needsUpdate = true;
      this.flag.geometry.computeVertexNormals();
    }
    if (this.rain && this.rain.material.opacity > 0) {
      const p = this.rain.geometry.attributes.position as THREE.BufferAttribute;
      for (let n = 0; n < p.count; n += 2) {
        let y = p.getY(n) - dt * 18;
        if (y < -0.5) y += 22;
        p.setY(n, y);
        p.setY(n + 1, y - 0.6);
      }
      p.needsUpdate = true;
      this.rain.position.set(this.target.x, 0, this.target.z);
    }
    // the shadow box follows the camera so the open island always has crisp shadows
    this.sun.target.position.copy(this.target);
    this.sun.position.copy(this.target).add(this.sunOff);

    this.renderer.render(this.scene, this.camera);
    this.placeLabels();
  };

  private placeLabels() {
    const labels = this.opts.labels();
    const half = { w: this.size.w / 2, h: this.size.h / 2 };
    const project = (p: THREE.Vector3) => {
      const v = p.clone().project(this.camera);
      return { x: (v.x + 1) * half.w, y: (1 - v.y) * half.h, z: v.z };
    };
    for (const i of ISLANDS) {
      const el = labels[i.id];
      if (!el) continue;
      const s = project(this.v.set(i.x, 0.2, i.z + i.d / 2 + 1.3));
      el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
    }
    const bubble = this.opts.bubble();
    if (bubble && this.avatar) {
      const s = project(this.v.copy(this.avatar.position).setY(this.avatar.position.y + (this.sitting ? 1.5 : 1.85)));
      bubble.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
    }
  }
}
