"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Armchair, Award, BarChart3, BookOpen, Bot, Brain, Check, ClipboardList, Coffee, Database, Flower2, Cpu, FileText, GraduationCap, Lamp, Layers, Loader2, Mail, Monitor, Presentation, Rocket, Server, ShieldAlert, Terminal, Truck, X } from "lucide-react";
import { education, featuredProjects, profile, skillGroups } from "@/data/portfolio";
import { chapters } from "@/data/school";
import type { DistrictId } from "@/data/world";
import { useApp } from "@/i18n/provider";
import { Avatar3D } from "./Avatar3D";

// Developer rooms on the island: photo interiors brought to life with light
// that moves (server LEDs, a live wall graph, screen glow, a turning hologram,
// dust in the sun). Everything here is decoration or local data; deploys and
// incidents are labelled simulations.

export type RoomId = "desk" | "server" | "rpl" | "ai";
export const ROOMS: RoomId[] = ["desk", "server", "rpl", "ai"];
export type RoomMode = "idle" | "alarm" | "secured";
type Fx = "idle" | "alarm" | "secured" | "deploy" | "awake";

const ICONS = { desk: Monitor, server: Server, rpl: GraduationCap, ai: Cpu } as const;

/* ------------------------------------------------------------------ */
/* Moving light, drawn on one canvas laid over the photo               */
/* ------------------------------------------------------------------ */

// Coordinates are fractions of the 16:9 photo.
type Led = { x: number; y: number; hue: number; rate: number; phase: number; size: number };

function rackLeds(): Led[] {
  const leds: Led[] = [];
  // left rack row: x 0.01..0.30, top edge 0.04..0.20, bottom 0.92..0.70 (perspective)
  // right rack row mirrors it from x 0.64..0.99
  const side = (x0: number, x1: number, near: number) => {
    for (let i = 0; i < 230; i++) {
      const t = Math.random();
      const x = x0 + (x1 - x0) * t;
      const depth = near === 0 ? t : 1 - t; // 0 = near the camera
      const top = 0.04 + 0.16 * depth;
      const bottom = 0.92 - 0.22 * depth;
      leds.push({
        x,
        y: top + (bottom - top) * Math.random(),
        hue: Math.random() < 0.72 ? 150 : Math.random() < 0.6 ? 200 : 40,
        rate: 0.4 + Math.random() * 3.2,
        phase: Math.random() * 6.28,
        size: 1 + (1 - depth) * 1.6,
      });
    }
  };
  side(0.01, 0.3, 0);
  side(0.64, 0.99, 1);
  return leds;
}

type Motes = { x: number; y: number; vx: number; vy: number; r: number; a: number }[];

function RoomFx({ room, fx, reduced }: { room: RoomId; fx: Fx; reduced: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const fxRef = useRef(fx);
  useEffect(() => {
    fxRef.current = fx;
  }, [fx]);

  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    let w = 0;
    let h = 0;
    const size = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5);
      w = c.clientWidth;
      h = c.clientHeight;
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    size();
    const ro = new ResizeObserver(size);
    ro.observe(c);

    const leds = room === "server" ? rackLeds() : [];
    const graph = Array.from({ length: 48 }, (_, i) => 0.45 + 0.2 * Math.sin(i / 3));
    const motes: Motes = Array.from({ length: room === "rpl" ? 70 : room === "ai" ? 40 : 30 }, () => ({
      x: Math.random(),
      y: Math.random(),
      vx: (Math.random() - 0.5) * 0.00012,
      vy: -0.00005 - Math.random() * 0.0001,
      r: 0.6 + Math.random() * 1.6,
      a: 0.15 + Math.random() * 0.45,
    }));
    // hologram: points on a sphere
    const holo = Array.from({ length: 140 }, () => {
      const u = Math.random() * 2 - 1;
      const th = Math.random() * Math.PI * 2;
      const s = Math.sqrt(1 - u * u);
      return [s * Math.cos(th), u, s * Math.sin(th)] as [number, number, number];
    });
    let glow = 0; // eases toward the target for the current mode
    let raf = 0;
    let last = 0;
    let gt = 0;

    const draw = (now: number) => {
      raf = requestAnimationFrame(draw);
      if (now - last < 33) return; // ~30 fps is plenty for light
      const dt = last ? Math.min(100, now - last) : 33;
      last = now;
      const t = now / 1000;
      const mode = fxRef.current;
      const target = mode === "awake" || mode === "deploy" ? 1 : mode === "alarm" ? 0.8 : 0;
      glow += (target - glow) * 0.06;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      if (room === "server") {
        const alarm = mode === "alarm";
        const busy = mode === "deploy" ? 3 : 1;
        for (const l of leds) {
          const on = Math.sin(t * l.rate * busy + l.phase) > 0.2 ? 1 : 0.15;
          const hue = alarm ? (l.hue === 150 ? 0 : 20) : mode === "secured" ? 205 : l.hue;
          ctx.fillStyle = `hsla(${hue}, 95%, 62%, ${0.85 * on})`;
          ctx.beginPath();
          ctx.arc(l.x * w, l.y * h, l.size, 0, 6.283);
          ctx.fill();
          if (on > 0.5 && l.size > 1.8) {
            ctx.fillStyle = `hsla(${hue}, 95%, 60%, 0.12)`;
            ctx.beginPath();
            ctx.arc(l.x * w, l.y * h, l.size * 4, 0, 6.283);
            ctx.fill();
          }
        }
        // live graph on the wall monitor (x .425-.555, y .205-.31)
        gt += dt;
        if (gt > 140) {
          gt = 0;
          graph.shift();
          const base = mode === "deploy" ? 0.75 : alarm ? 0.9 : 0.45;
          graph.push(Math.max(0.05, Math.min(0.95, base + (Math.random() - 0.5) * (alarm ? 0.5 : 0.25))));
        }
        const gx = 0.43 * w;
        const gy = 0.215 * h;
        const gw = 0.12 * w;
        const gh = 0.085 * h;
        ctx.strokeStyle = alarm ? "rgba(255,80,70,0.9)" : "rgba(80,240,170,0.85)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        graph.forEach((v, i) => {
          const x = gx + (i / (graph.length - 1)) * gw;
          const y = gy + gh - v * gh;
          if (i) ctx.lineTo(x, y);
          else ctx.moveTo(x, y);
        });
        ctx.stroke();
        if (alarm) {
          // rotating beacon wash from the ceiling
          const a = (Math.sin(t * 5) + 1) / 2;
          const g = ctx.createRadialGradient(w * 0.5, 0, 0, w * 0.5, 0, h * 0.9);
          g.addColorStop(0, `rgba(255,30,20,${0.28 * a})`);
          g.addColorStop(1, "rgba(255,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
      }

      if (room === "desk") {
        // screens breathe and flicker as code scrolls
        const f = 0.75 + 0.1 * Math.sin(t * 1.3) + (Math.random() < 0.05 ? 0.12 : 0);
        const g = ctx.createRadialGradient(w * 0.5, h * 0.66, 0, w * 0.5, h * 0.72, w * 0.26);
        g.addColorStop(0, `rgba(120,170,255,${0.16 * f})`);
        g.addColorStop(1, "rgba(120,170,255,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
        // scan rows scrolling on the three monitors (x .305-.695, y .59-.71)
        for (let m = 0; m < 3; m++) {
          const x0 = (0.307 + m * 0.131) * w;
          const mw = 0.122 * w;
          for (let r = 0; r < 14; r++) {
            const y = 0.6 * h + ((r * 0.0075 + t * 0.006 * (m + 1)) % 0.105) * h;
            const len = ((Math.sin(r * 12.9 + m * 7 + Math.floor(t * 0.7 + r)) + 1) / 2) * 0.8 + 0.1;
            ctx.fillStyle = `hsla(${[200, 150, 40, 300][(r + m) % 4]}, 80%, 65%, 0.22)`;
            ctx.fillRect(x0 + (r % 3) * 6, y, mw * len * 0.85, 1.2);
          }
        }
        // warm lamp pool
        const lp = ctx.createRadialGradient(w * 0.25, h * 0.8, 0, w * 0.25, h * 0.8, w * 0.12);
        lp.addColorStop(0, `rgba(255,170,90,${0.12 + 0.02 * Math.sin(t * 2)})`);
        lp.addColorStop(1, "rgba(255,170,90,0)");
        ctx.fillStyle = lp;
        ctx.fillRect(0, 0, w, h);
        // steam from the mug (.81, .73)
        for (let i = 0; i < 6; i++) {
          const p = (t * 0.25 + i / 6) % 1;
          ctx.fillStyle = `rgba(255,255,255,${0.07 * (1 - p)})`;
          ctx.beginPath();
          ctx.arc(w * (0.81 + Math.sin(t + i) * 0.004), h * (0.725 - p * 0.08), 3 + p * 8, 0, 6.283);
          ctx.fill();
        }
      }

      if (room === "ai") {
        const cx = w * 0.475;
        const cy = h * 0.31;
        const R = w * (0.1 + 0.025 * glow);
        const rot = t * (0.25 + glow * 0.5);
        const cos = Math.cos(rot);
        const sin = Math.sin(rot);
        const pts = holo.map(([x, y, z]) => {
          const xr = x * cos - z * sin;
          const zr = x * sin + z * cos;
          return [cx + xr * R, cy + y * R * 1.35, zr] as const;
        });
        ctx.lineWidth = 0.6;
        for (let i = 0; i < pts.length; i += 2) {
          const a = pts[i];
          const b = pts[(i * 7 + 3) % pts.length];
          ctx.strokeStyle = `rgba(80,255,220,${0.05 + 0.1 * glow})`;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
        }
        for (const [x, y, z] of pts) {
          const d = (z + 1) / 2;
          ctx.fillStyle = `rgba(120,255,230,${(0.25 + 0.6 * d) * (0.5 + 0.5 * glow)})`;
          ctx.beginPath();
          ctx.arc(x, y, 0.8 + d * 1.6, 0, 6.283);
          ctx.fill();
        }
        // light cone from the table to the hologram
        const cone = ctx.createLinearGradient(0, h * 0.66, 0, h * 0.1);
        cone.addColorStop(0, `rgba(60,255,220,${0.1 + 0.12 * glow})`);
        cone.addColorStop(1, "rgba(60,255,220,0)");
        ctx.fillStyle = cone;
        ctx.beginPath();
        ctx.moveTo(w * 0.455, h * 0.66);
        ctx.lineTo(w * 0.495, h * 0.66);
        ctx.lineTo(w * 0.6, h * 0.05);
        ctx.lineTo(w * 0.35, h * 0.05);
        ctx.closePath();
        ctx.fill();
        // floor reflection
        const fl = ctx.createRadialGradient(w * 0.475, h * 0.9, 0, w * 0.475, h * 0.9, w * 0.2);
        fl.addColorStop(0, `rgba(60,255,220,${0.06 + 0.1 * glow})`);
        fl.addColorStop(1, "rgba(60,255,220,0)");
        ctx.fillStyle = fl;
        ctx.fillRect(0, 0, w, h);
      }

      // dust in the light (sunbeam in the lab, faint elsewhere)
      for (const m of motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < 0) m.y = 1;
        if (m.x < 0) m.x = 1;
        if (m.x > 1) m.x = 0;
        let x = m.x;
        let y = m.y;
        let a = m.a;
        if (room === "rpl") {
          x = 0.5 + m.x * 0.48; // the window side
          a *= 0.7 + 0.3 * Math.sin(t * 2 + m.r * 5);
          ctx.fillStyle = `rgba(255,244,210,${a})`;
        } else if (room === "ai") {
          x = 0.35 + m.x * 0.25;
          y = 0.1 + m.y * 0.6;
          ctx.fillStyle = `rgba(100,255,230,${a * (0.4 + glow)})`;
        } else {
          ctx.fillStyle = `rgba(220,230,255,${a * 0.35})`;
        }
        ctx.beginPath();
        ctx.arc(x * w, y * h, m.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    if (reduced) {
      // one still frame keeps the room lit without motion
      draw(performance.now());
      cancelAnimationFrame(raf);
    } else raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
    };
  }, [room, reduced]);

  return <canvas ref={ref} className="w-room__fx" aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Room panels                                                         */
/* ------------------------------------------------------------------ */

function Deploy({ onState, locked }: { onState: (running: boolean) => void; locked: boolean }) {
  const { t } = useApp();
  const r = t.world.lab.rooms;
  const [step, setStep] = useState(-1);
  const running = step >= 0 && step < r.steps.length;

  useEffect(() => {
    if (!running) return;
    const id = window.setTimeout(() => setStep((s) => s + 1), 650 + Math.random() * 700);
    return () => window.clearTimeout(id);
  }, [step, running]);

  useEffect(() => {
    onState(running);
  }, [running, onState]);

  return (
    <div className="w-deploy">
      <button className="w-btn" disabled={running || locked} onClick={() => setStep(0)}>
        {running ? <Loader2 size={15} className="w-spin" aria-hidden /> : <Rocket size={15} aria-hidden />}
        {running ? r.deploying : r.deploy}
      </button>
      {step >= 0 && (
        <ol className="w-deploy__steps" aria-live="polite">
          {r.steps.map((s, i) => (
            <li key={s} data-state={i < step ? "done" : i === step ? "run" : "wait"}>
              {i < step ? <Check size={13} aria-hidden /> : i === step ? <Loader2 size={13} className="w-spin" aria-hidden /> : <i />}
              {s}
            </li>
          ))}
        </ol>
      )}
      {step >= r.steps.length && <p className="w-deploy__ok">{r.deployed}</p>}
    </div>
  );
}

function Assistant({ onGo, awake }: { onGo: (id: DistrictId) => void; awake: boolean }) {
  const { t } = useApp();
  const r = t.world.lab.rooms;
  const [chat, setChat] = useState<{ who: "me" | "ai"; text: string; q?: number }[]>([]);
  const [typing, setTyping] = useState<{ full: string; q: number } | null>(null);
  const [shown, setShown] = useState("");
  const log = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!typing) return;
    let i = 0;
    const id = window.setInterval(() => {
      i += 2;
      setShown(typing.full.slice(0, i));
      if (i >= typing.full.length) {
        window.clearInterval(id);
        setChat((c) => [...c, { who: "ai", text: typing.full, q: typing.q }]);
        setTyping(null);
        setShown("");
      }
    }, 18);
    return () => window.clearInterval(id);
  }, [typing]);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: "smooth" });
  }, [chat, shown]);

  const ask = (q: number) => {
    if (typing) return;
    setChat((c) => [...c, { who: "me", text: r.qs[q] }]);
    setTyping({ full: r.as[q], q });
  };
  const links: (DistrictId | null)[] = ["about", "work", "skills", null, "contact"];

  if (!awake)
    return (
      <p className="w-ai__boot">
        <Loader2 size={15} className="w-spin" aria-hidden /> {r.waking}
      </p>
    );
  return (
    <div className="w-ai">
      <div className="w-ai__log" ref={log} aria-live="polite">
        <p className="w-ai__msg">{r.hello}</p>
        {chat.map((m, i) => (
          <div key={i} className={m.who === "me" ? "w-ai__me" : "w-ai__msg"}>
            <p>{m.text}</p>
            {m.who === "ai" && m.q !== undefined && links[m.q] && (
              <button className="w-ai__go" onClick={() => onGo(links[m.q!]!)}>
                {r.goto} {t.nav[links[m.q] as keyof typeof t.nav]} <span className="w-arr" aria-hidden>→</span>
              </button>
            )}
          </div>
        ))}
        {typing && (
          <p className="w-ai__msg">
            {shown}
            <span className="w-caret" aria-hidden />
          </p>
        )}
      </div>
      <div className="w-ai__qs">
        {r.qs.map((q, i) => (
          <button key={q} onClick={() => ask(i)} disabled={!!typing}>
            {q}
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Room view                                                           */
/* ------------------------------------------------------------------ */

type Props = {
  room: RoomId;
  setRoom: (r: RoomId) => void;
  onClose: () => void;
  mode: RoomMode;
  reduced: boolean;
  onGo: (id: DistrictId) => void;
  onTerminal: () => void;
  onIncident: () => void;
  eventBusy: boolean;
  setEvent: (running: boolean) => void;
  children?: React.ReactNode;
};

/* ------------------------------------------------------------------ */
/* Things in the room you can click                                    */
/* ------------------------------------------------------------------ */

type Thing = "projects" | "terminal" | "lamp" | "coffee" | "board" | "books" | "certs" | "stack" | "repos" | "deploy" | "drill" | "brain" | "plant" | "sofa";
// spots in percent of the room photo (the frame keeps the photo's 16:9)
const THINGS: Partial<Record<RoomId, { id: Thing; x: number; y: number }[]>> = {
  desk: [
    { id: "projects", x: 50, y: 64 },
    { id: "terminal", x: 73.5, y: 75 },
    { id: "lamp", x: 27.2, y: 52.5 },
    { id: "coffee", x: 81.6, y: 79 },
  ],
  rpl: [
    { id: "board", x: 45, y: 45 },
    { id: "books", x: 15, y: 87 },
    { id: "certs", x: 20, y: 61 },
  ],
  server: [
    { id: "stack", x: 50, y: 26 },
    { id: "repos", x: 16, y: 24 },
    { id: "deploy", x: 63.5, y: 67 },
    { id: "drill", x: 72, y: 80.5 },
  ],
  ai: [
    { id: "brain", x: 47, y: 30 },
    { id: "plant", x: 62.5, y: 60 },
    { id: "sofa", x: 85.5, y: 69 },
  ],
};
const THING_ICON = { projects: Layers, terminal: Terminal, lamp: Lamp, coffee: Coffee, board: Presentation, books: BookOpen, certs: Award, stack: BarChart3, repos: Database, deploy: Truck, drill: ClipboardList, brain: Brain, plant: Flower2, sofa: Armchair } as const;

const all = (k: "books" | "certificates") => chapters.flatMap((c) => (c.items[k] ?? []).map((name) => ({ name, sem: c.semester, year: c.year })));

/** A small OS-style window that opens over the room. */
function RoomWindow({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const { t } = useApp();
  return (
    <div className="w-win" role="dialog" aria-label={title}>
      <header>
        <span className="w-win__dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <strong>{title}</strong>
        <button onClick={onClose} aria-label={t.world.close}>
          <X size={15} aria-hidden />
        </button>
      </header>
      <div className="w-win__body">{children}</div>
    </div>
  );
}

function ThingWindow({ id, onClose, onGo }: { id: Thing; onClose: () => void; onGo: (d: DistrictId) => void }) {
  const { t } = useApp();
  const th = t.world.lab.rooms.things;
  const go = (d: DistrictId) => (
    <button className="w-btn" onClick={() => onGo(d)}>
      {th.open} {t.nav[d as keyof typeof t.nav]} <span className="w-arr" aria-hidden>→</span>
    </button>
  );
  if (id === "projects")
    return (
      <RoomWindow title={`~/projects — ${th.projects}`} onClose={onClose}>
        <ul className="w-win__list">
          {featuredProjects.map((p) => (
            <li key={p.name}>
              <span>
                <strong>{p.name}</strong>
                <small>
                  {p.category} · {p.year} · {p.stack.join(" · ")}
                </small>
              </span>
              <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} GitHub`}>
                <ArrowUpRight size={15} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        {go("work")}
      </RoomWindow>
    );
  if (id === "stack") {
    // counted from the featured projects themselves
    const n = new Map<string, number>();
    for (const p of featuredProjects) for (const s of p.stack) n.set(s, (n.get(s) ?? 0) + 1);
    const rows = [...n].sort((a, b) => b[1] - a[1]);
    const max = rows[0]?.[1] ?? 1;
    return (
      <RoomWindow title={th.stack} onClose={onClose}>
        <small>{th.stackSub}</small>
        <ul className="w-win__bars">
          {rows.map(([name, c], i) => (
            <li key={name}>
              <span>{name}</span>
              <i style={{ "--w": c / max, "--i": i } as React.CSSProperties} />
              <b>
                {c}/{featuredProjects.length}
              </b>
            </li>
          ))}
        </ul>
        {go("skills")}
      </RoomWindow>
    );
  }
  if (id === "repos")
    return (
      <RoomWindow title={th.repos} onClose={onClose}>
        <ul className="w-win__list">
          {featuredProjects.map((p) => (
            <li key={p.name}>
              <i className="w-win__led" aria-hidden />
              <span>
                <strong>{p.github.replace("https://github.com/", "")}</strong>
                <small>{p.name}</small>
              </span>
              <a href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} GitHub`}>
                <ArrowUpRight size={15} aria-hidden />
              </a>
            </li>
          ))}
        </ul>
        <a className="w-btn" href={`${profile.social.github}?tab=repositories`} target="_blank" rel="noopener noreferrer">
          {t.world.cs.archive} <ArrowUpRight size={14} aria-hidden />
        </a>
      </RoomWindow>
    );
  if (id === "brain") {
    const brain = Object.fromEntries(skillGroups.map((g) => [g.label, g.items.map((i) => i.name)]));
    return (
      <RoomWindow title={th.brain} onClose={onClose}>
        <pre className="w-snippet">
          <code>{JSON.stringify({ name: profile.name, role: profile.title, skills: brain }, null, 2)}</code>
        </pre>
        {go("skills")}
      </RoomWindow>
    );
  }
  if (id === "books" || id === "certs") {
    const list = all(id === "books" ? "books" : "certificates");
    return (
      <RoomWindow title={`${id === "books" ? th.books : th.certs} (${list.length})`} onClose={onClose}>
        <ul className={id === "books" ? "w-win__books" : "w-win__list"}>
          {list.map((b) => (
            <li key={b.name}>
              {id === "books" && <BookOpen size={18} aria-hidden />}
              <span>
                <strong>{b.name}</strong>
                <small>
                  {th.semester} {b.sem} · {b.year}
                </small>
              </span>
            </li>
          ))}
        </ul>
        {go("journey")}
      </RoomWindow>
    );
  }
  // board: the school journey, one row per semester
  return (
    <RoomWindow title={th.board} onClose={onClose}>
      <ol className="w-win__path">
        {chapters.map((c) => (
          <li key={c.semester}>
            <b>{c.semester}</b>
            <span>
              <strong>
                {th.semester} {c.semester} · {c.year}
              </strong>
              <small>{Object.values(c.items).flat().slice(0, 3).join(" · ")}</small>
            </span>
          </li>
        ))}
      </ol>
      {go("journey")}
    </RoomWindow>
  );
}

/** The guide walks into the room too and says a line or two about it. */
function RoomGuide({ room, reduced }: { room: RoomId; reduced: boolean }) {
  const { t } = useApp();
  const lines = t.world.guide.rooms[room];
  const [at, setAt] = useState({ room, line: 0, hop: 0 });
  if (at.room !== room) setAt({ room, line: 0, hop: at.hop });
  const [gone, setGone] = useState(false);
  const [card, setCard] = useState(false);
  useEffect(() => {
    if (reduced || gone) return;
    const id = window.setInterval(() => !document.hidden && setAt((a) => ({ ...a, line: (a.line + 1) % lines.length })), 6000);
    return () => window.clearInterval(id);
  }, [reduced, gone, lines.length]);
  if (gone) return null;
  const line = lines[at.line % lines.length];
  return (
    <div className="w-room__guide">
      {card ? (
        <div className="w-guide__bubble w-profile">
          <strong>{profile.name}</strong>
          <span>{t.hero.role}</span>
          <span className="w-profile__open">
            <i aria-hidden /> {t.world.hud.open} · {t.world.hud.place}
          </span>
          <div className="w-profile__acts">
            <a href={`mailto:${profile.email}`} aria-label="Email">
              <Mail size={15} aria-hidden />
            </a>
            <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer">
              in
            </a>
            <a href={profile.social.github} target="_blank" rel="noopener noreferrer">
              GH
            </a>
            <a href={profile.cv} target="_blank" rel="noopener noreferrer" aria-label="CV">
              <FileText size={15} aria-hidden />
            </a>
          </div>
          <button onClick={() => setCard(false)} aria-label={t.world.close}>
            <X size={12} aria-hidden />
          </button>
        </div>
      ) : (
        <div className="w-guide__bubble" role="status">
          <p key={`${room}-${at.line}`}>{line}</p>
          <button onClick={() => setGone(true)} aria-label={t.world.close}>
            <X size={12} aria-hidden />
          </button>
        </div>
      )}
      <button
        className="w-guide__body"
        aria-label={t.world.lab.rooms.things.profile}
        aria-expanded={card}
        onClick={() => {
          setCard((c) => !c);
          setAt((a) => ({ ...a, hop: a.hop + 1 }));
        }}
      >
        <Avatar3D walking={false} dir={-1} hop={at.hop} talk={line} still={reduced} />
        <span className="w-guide__shadow" aria-hidden />
      </button>
    </div>
  );
}

export function RoomView({ room, setRoom, onClose, mode, reduced, onGo, onTerminal, onIncident, eventBusy, setEvent, children }: Props) {
  const { t } = useApp();
  const r = t.world.lab.rooms;
  const [deploying, setDeploying] = useState(false);
  const [awake, setAwake] = useState(false);
  const [win, setWin] = useState<Thing | null>(null);
  const [lampOff, setLampOff] = useState(false);
  const [quip, setQuip] = useState({ n: 0, text: "" });
  // facts that are true about me, minus the easter-egg hint
  const facts = t.world.guide.facts.slice(0, -1);
  const say = (text: string, icon: string) => setQuip((q) => ({ n: q.n + 1, text: `${icon} ${text}` }));
  if (win && !(THINGS[room] ?? []).some((x) => x.id === win)) setWin(null);
  const Icon = ICONS[room];
  const things = mode === "idle" ? (THINGS[room] ?? []) : [];
  const th = r.things;
  const use = (id: Thing) => {
    if (id === "terminal") onTerminal();
    else if (id === "lamp") setLampOff((o) => !o);
    else if (id === "coffee") say(th.coffeeLine, "☕");
    else if (id === "plant") say(th.plantLine, "🌼");
    else if (id === "sofa") say(facts[(quip.n + 1) % facts.length], "💬");
    else if (id === "deploy") shell.current?.querySelector<HTMLButtonElement>(".w-deploy .w-btn")?.click();
    else if (id === "drill") onIncident();
    else setWin(id);
  };

  // AI awakening: the hologram powers up the first moment you walk in
  useEffect(() => {
    if (room !== "ai") return;
    const id = window.setTimeout(() => setAwake(true), reduced ? 200 : 2200);
    return () => {
      window.clearTimeout(id);
      setAwake(false);
    };
  }, [room, reduced]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || mode !== "idle") return;
      if (win) setWin(null);
      else onClose();
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [onClose, mode, win]);

  const fx: Fx = mode !== "idle" ? mode : deploying ? "deploy" : room === "ai" && !awake ? "awake" : "idle";
  const onDeploy = (running: boolean) => {
    setDeploying(running);
    setEvent(running);
  };
  const edu = education[0];

  // on phones the guide stands on top of the info card, so track its height
  const shell = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = shell.current;
    const card = el?.querySelector<HTMLElement>(".w-room__card");
    if (!el || !card) return;
    const ro = new ResizeObserver(() => el.style.setProperty("--card-h", `${card.offsetHeight}px`));
    ro.observe(card);
    return () => ro.disconnect();
  }, [room, mode]);

  return (
    <div className="w-room" ref={shell} data-room={room} data-mode={mode} data-lamp={room === "desk" && lampOff ? "off" : undefined} role="dialog" aria-modal="true" aria-label={r.names[room]}>
      <div className="w-room__frame" key={`f-${room}`}>
        <picture>
          <source
            type="image/avif"
            srcSet={`/world/room-${room}-960.avif 960w, /world/room-${room}-1344.avif 1344w, /world/room-${room}-1920.avif 1920w, /world/room-${room}-2688.avif 2688w`}
            sizes="max(100vw, 178vh)"
          />
          <img src={`/world/room-${room}-1920.webp`} alt="" width={1920} height={1080} decoding="async" draggable={false} />
        </picture>
        <RoomFx room={room} fx={fx} reduced={reduced} />
      </div>
      <div className="w-room__shade" aria-hidden />

      <nav className="w-room__bar" aria-label={r.title}>
        <div className="w-room__tabs">
          {ROOMS.map((id) => {
            const I = ICONS[id];
            return (
              <button key={id} aria-current={id === room} disabled={mode !== "idle"} onClick={() => setRoom(id)}>
                <I size={15} aria-hidden /> <span>{r.names[id]}</span>
              </button>
            );
          })}
        </div>
        <button className="w-room__x" onClick={onClose} disabled={mode !== "idle"} aria-label={t.world.lab.close}>
          <X size={18} aria-hidden />
        </button>
      </nav>

      {mode === "idle" && (
        <section className="w-room__card" key={`c-${room}`}>
          <p className="w-room__kicker">
            <Icon size={14} aria-hidden /> {r.names[room]}
          </p>
          <p className="w-room__blurb">{r.blurbs[room]}</p>
          {things.length > 0 && (
            <div className="w-room__things">
              {things.map((x) => {
                const I = THING_ICON[x.id];
                return (
                  <button key={x.id} onClick={() => use(x.id)}>
                    <I size={13} aria-hidden /> {th[x.id]}
                  </button>
                );
              })}
            </div>
          )}

          {room === "desk" && (
            <>
              <dl className="w-room__stack">
                {skillGroups.map((g) => (
                  <div key={g.label}>
                    <dt>{g.label}</dt>
                    <dd>{g.items.map((i) => i.name).join(" · ")}</dd>
                  </div>
                ))}
              </dl>
              <div className="w-room__acts">
                <button className="w-btn" onClick={onTerminal}>
                  <Terminal size={15} aria-hidden /> {t.world.lab.terminal}
                </button>
                <button className="w-btn w-btn--ghost" onClick={() => onGo("skills")}>
                  {r.goto} {t.nav.skills} <span className="w-arr" aria-hidden>→</span>
                </button>
              </div>
            </>
          )}

          {room === "server" && (
            <>
              <p className="w-room__sub">{r.repos}</p>
              <ul className="w-room__repos">
                {featuredProjects.map((p) => (
                  <li key={p.name}>
                    <i aria-hidden />
                    <a href={p.github} target="_blank" rel="noreferrer">
                      {p.name}
                    </a>
                    <small>{p.stack.slice(0, 3).join(" · ")}</small>
                  </li>
                ))}
              </ul>
              <Deploy onState={onDeploy} locked={eventBusy && !deploying} />
              <button className="w-btn w-btn--ghost w-btn--alarm" disabled={eventBusy} onClick={onIncident}>
                <ShieldAlert size={15} aria-hidden /> {t.world.lab.incident}
              </button>
            </>
          )}

          {room === "rpl" && (
            <>
              <div className="w-room__school">
                <strong>{edu.school}</strong>
                <span>{t.edu.program}</span>
                <small>{edu.period}</small>
              </div>
              <p className="w-p">{t.edu.description}</p>
              <div className="w-room__acts">
                <button className="w-btn" onClick={() => onGo("journey")}>
                  {r.goto} {t.nav.journey} <span className="w-arr" aria-hidden>→</span>
                </button>
              </div>
            </>
          )}

          {room === "ai" && (
            <>
              <p className="w-room__sub">
                <Bot size={14} aria-hidden /> {r.assistant}
              </p>
              <Assistant onGo={onGo} awake={awake} />
            </>
          )}
        </section>
      )}
      {mode === "idle" && <RoomGuide room={room} reduced={reduced} />}
      {/* clickable things sit in their own layer above the card and the guide, matched to the photo */}
      {things.length > 0 && (
        <div className="w-room__dots" key={`d-${room}`}>
          {things.map((x) => {
            const I = THING_ICON[x.id];
            return (
              <button key={x.id} className="w-thing" style={{ left: `${x.x}%`, top: `${x.y}%` }} onClick={() => use(x.id)} aria-pressed={x.id === "lamp" ? !lampOff : undefined}>
                <span className="w-thing__ring" aria-hidden />
                <span className="w-thing__label">
                  <I size={13} aria-hidden /> {th[x.id]}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {win && <ThingWindow id={win} onClose={() => setWin(null)} onGo={onGo} />}
      {quip.n > 0 && (
        <p className="w-toast w-room__quip" key={quip.n} role="status">
          {quip.text}
        </p>
      )}
      {children}
    </div>
  );
}
