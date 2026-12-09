"use client";

import { useEffect, useRef } from "react";
import type { Scene } from "./Life";

// Weather and light that a still image cannot hold: rain with depth, splashes
// and lightning; stars and fireflies at night; drifting mist; sun rays and dust.
// One 2D canvas over the view (outside the camera layer), 30 fps, stops when
// hidden. Screen space on purpose: weather sits between the lens and the island.

type Drop = { x: number; y: number; z: number; len: number };
type Mote = { x: number; y: number; r: number; p: number; s: number };
type Splash = { x: number; y: number; age: number };
type Spark = { x: number; y: number; vx: number; vy: number; age: number; life: number; hue: number };
type Rocket = { x: number; y: number; vy: number; top: number; hue: number; at: number };
type Gull = { x: number; y: number; s: number; v: number; p: number };
type Cloud = { x: number; y: number; r: number; v: number; puffs: { dx: number; dy: number; r: number }[] };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

export function Atmosphere({ scene, running, party = 0 }: { scene: Scene; running: boolean; party?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // Easter egg: each new value launches a short fireworks show.
  const partyRef = useRef(party);
  useEffect(() => {
    partyRef.current = party;
  }, [party]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !running) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const resize = () => {
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const rain = scene === "rain";
    const night = scene === "night" || scene === "blue";
    const misty = scene === "morning" || scene === "cloudy" || scene === "after" || rain;
    const rays = scene === "morning" || scene === "golden" || scene === "after";
    const dusty = scene === "golden" || scene === "day";

    const drops: Drop[] = rain
      ? Array.from({ length: Math.round((w * h) / 2600) }, () => ({
          x: rand(-0.1, 1.1),
          y: rand(0, 1),
          z: Math.random(),
          len: rand(14, 30),
        }))
      : [];
    const splashes: Splash[] = [];
    const stars: Mote[] = night
      ? Array.from({ length: 90 }, () => ({ x: Math.random(), y: rand(0, 0.2), r: rand(0.4, 1.3), p: rand(0, 6.28), s: rand(0.6, 2) }))
      : [];
    const flies: Mote[] =
      scene === "night"
        ? Array.from({ length: 18 }, () => ({ x: rand(0.2, 0.95), y: rand(0.55, 0.95), r: rand(1.2, 2.2), p: rand(0, 6.28), s: rand(0.2, 0.5) }))
        : [];
    const motes: Mote[] = dusty
      ? Array.from({ length: 26 }, () => ({ x: Math.random(), y: rand(0.3, 1), r: rand(0.6, 1.6), p: rand(0, 6.28), s: rand(0.004, 0.012) }))
      : [];
    const fog = misty
      ? Array.from({ length: 5 }, (_, n) => ({ x: Math.random(), y: rand(0.35, 0.8), r: rand(0.35, 0.6), s: rand(0.004, 0.009) * (n % 2 ? 1 : -1) }))
      : [];
    // seagulls crossing the sky in fair weather
    const gulls: Gull[] =
      !rain && !night
        ? Array.from({ length: 6 }, () => ({ x: rand(-0.2, 1), y: rand(0.06, 0.26), s: rand(4, 8), v: rand(0.012, 0.024), p: rand(0, 6.28) }))
        : [];
    // soft clouds drifting slowly across the sky, so the still sky never looks frozen
    const clouds: Cloud[] =
      !night && !rain
        ? Array.from({ length: 4 }, () => ({
            x: rand(-0.1, 1.1),
            y: rand(0.02, 0.16),
            r: rand(0.05, 0.09),
            v: rand(0.003, 0.007),
            puffs: Array.from({ length: 5 }, () => ({ dx: rand(-1.4, 1.4), dy: rand(-0.35, 0.25), r: rand(0.55, 1) })),
          }))
        : [];
    const cloudTint = scene === "golden" ? "255,228,204" : scene === "cloudy" || scene === "after" ? "232,236,242" : "255,255,252";
    let shoot: { x: number; y: number; age: number } | null = null;
    let nextShoot = performance.now() + rand(3000, 9000);
    const rockets: Rocket[] = [];
    const sparks: Spark[] = [];
    let partySeen = partyRef.current;
    let flash = 0;
    let nextFlash = performance.now() + rand(6000, 14000);

    let raf = 0;
    let last = 0;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 32) return;
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      const t = now / 1000;
      ctx.clearRect(0, 0, w, h);

      // clouds: a few overlapping soft puffs per cloud
      for (const c of clouds) {
        c.x += c.v * dt;
        if (c.x > 1.25) {
          c.x = -0.25;
          c.y = rand(0.02, 0.16);
        }
        for (const f of c.puffs) {
          const r = c.r * f.r * w;
          const cx = (c.x + f.dx * c.r) * w;
          const cy = c.y * h + f.dy * c.r * w;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
          g.addColorStop(0, `rgba(${cloudTint},0.16)`);
          g.addColorStop(1, `rgba(${cloudTint},0)`);
          ctx.fillStyle = g;
          ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        }
      }

      // mist banks drifting low over the water
      for (const f of fog) {
        f.x += f.s * dt;
        if (f.x > 1.4) f.x = -0.4;
        if (f.x < -0.4) f.x = 1.4;
        const cx = f.x * w;
        const cy = f.y * h;
        const r = f.r * w;
        const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        const a = rain ? 0.16 : scene === "cloudy" ? 0.14 : 0.11;
        g.addColorStop(0, `rgba(235,240,245,${a})`);
        g.addColorStop(1, "rgba(235,240,245,0)");
        ctx.fillStyle = g;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.scale(1, 0.32);
        ctx.translate(-cx, -cy);
        ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
        ctx.restore();
      }

      // soft sun shafts from the upper corner
      if (rays) {
        ctx.save();
        ctx.globalCompositeOperation = "screen";
        const warm = scene === "golden" ? "255,190,120" : "255,236,200";
        for (let n = 0; n < 4; n++) {
          const sway = Math.sin(t * 0.15 + n * 1.7) * 0.03;
          const x0 = w * (0.12 + n * 0.11 + sway);
          const g = ctx.createLinearGradient(x0, 0, x0 + w * 0.35, h);
          const a = (0.05 + 0.025 * Math.sin(t * 0.3 + n)) * (scene === "after" ? 0.8 : 1);
          g.addColorStop(0, `rgba(${warm},${a})`);
          g.addColorStop(1, `rgba(${warm},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(x0, 0);
          ctx.lineTo(x0 + w * 0.05, 0);
          ctx.lineTo(x0 + w * 0.42, h);
          ctx.lineTo(x0 + w * 0.26, h);
          ctx.closePath();
          ctx.fill();
        }
        ctx.restore();
      }

      // stars twinkling above the hills, fireflies over the gardens
      for (const s of stars) {
        const a = 0.35 + 0.65 * Math.max(0, Math.sin(t * s.s + s.p));
        ctx.fillStyle = `rgba(255,250,235,${a * 0.85})`;
        ctx.beginPath();
        ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const f of flies) {
        const x = (f.x + Math.sin(t * f.s + f.p) * 0.02) * w;
        const y = (f.y + Math.cos(t * f.s * 1.3 + f.p) * 0.015) * h;
        const a = Math.max(0, Math.sin(t * 1.4 + f.p));
        const g = ctx.createRadialGradient(x, y, 0, x, y, f.r * 5);
        g.addColorStop(0, `rgba(255,232,140,${a * 0.9})`);
        g.addColorStop(1, "rgba(255,232,140,0)");
        ctx.fillStyle = g;
        ctx.fillRect(x - f.r * 5, y - f.r * 5, f.r * 10, f.r * 10);
      }

      // a shooting star now and then
      if (night) {
        if (!shoot && now > nextShoot) shoot = { x: rand(0.15, 0.8), y: rand(0.02, 0.12), age: 0 };
        if (shoot) {
          shoot.age += dt;
          const k = shoot.age / 0.9;
          const x = (shoot.x + k * 0.22) * w;
          const y = (shoot.y + k * 0.09) * h;
          const g = ctx.createLinearGradient(x, y, x - w * 0.08, y - h * 0.033);
          g.addColorStop(0, `rgba(255,252,240,${0.9 * (1 - k)})`);
          g.addColorStop(1, "rgba(255,252,240,0)");
          ctx.strokeStyle = g;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - w * 0.08, y - h * 0.033);
          ctx.stroke();
          if (k >= 1) {
            shoot = null;
            nextShoot = now + rand(6000, 15000);
          }
        }
      }

      // gulls: two curved strokes that flap
      ctx.lineCap = "round";
      for (const b of gulls) {
        b.x += b.v * dt;
        if (b.x > 1.15) {
          b.x = -0.15;
          b.y = rand(0.06, 0.26);
        }
        const x = b.x * w;
        const y = (b.y + Math.sin(t * 0.7 + b.p) * 0.01) * h;
        const f = Math.sin(t * 6 + b.p) * 0.6 + 0.4;
        ctx.strokeStyle = scene === "golden" ? "rgba(60,40,30,0.55)" : "rgba(40,48,52,0.5)";
        ctx.lineWidth = 1.3;
        ctx.beginPath();
        ctx.moveTo(x - b.s, y - b.s * 0.2 * f);
        ctx.quadraticCurveTo(x - b.s * 0.45, y - b.s * 0.55 * f, x, y);
        ctx.quadraticCurveTo(x + b.s * 0.45, y - b.s * 0.55 * f, x + b.s, y - b.s * 0.2 * f);
        ctx.stroke();
      }

      // fireworks (easter egg): rockets rise, then burst into falling sparks
      if (partyRef.current !== partySeen) {
        partySeen = partyRef.current;
        for (let n = 0; n < 7; n++)
          rockets.push({ x: rand(0.2, 0.8), y: 0.75, vy: rand(0.55, 0.75), top: rand(0.12, 0.32), hue: rand(0, 360), at: now + n * rand(280, 520) });
      }
      for (let n = rockets.length - 1; n >= 0; n--) {
        const r = rockets[n];
        if (now < r.at) continue;
        r.y -= r.vy * dt;
        ctx.fillStyle = `hsla(${r.hue},90%,80%,0.9)`;
        ctx.fillRect(r.x * w - 1, r.y * h, 2, 6);
        if (r.y <= r.top) {
          rockets.splice(n, 1);
          for (let k = 0; k < 70; k++) {
            const a = (k / 70) * Math.PI * 2;
            const sp = rand(0.5, 1) * 0.34;
            sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * sp * (h / w), vy: Math.sin(a) * sp, age: 0, life: rand(1.1, 1.8), hue: r.hue + rand(-20, 20) });
          }
          flash = Math.max(flash, 0.25);
        }
      }
      if (sparks.length) {
        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        for (let n = sparks.length - 1; n >= 0; n--) {
          const p = sparks[n];
          p.age += dt;
          if (p.age > p.life) {
            sparks.splice(n, 1);
            continue;
          }
          p.vy += 0.12 * dt;
          p.vx *= 0.985;
          p.vy *= 0.985;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const a = 1 - p.age / p.life;
          ctx.fillStyle = `hsla(${p.hue},95%,${60 + a * 25}%,${a})`;
          ctx.beginPath();
          ctx.arc(p.x * w, p.y * h, 2, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
      if (!rain && flash > 0) {
        ctx.fillStyle = `rgba(255,240,220,${flash * 0.18})`;
        ctx.fillRect(0, 0, w, h);
        flash = Math.max(0, flash - dt * 1.5);
      }

      // dust catching the light
      for (const m of motes) {
        m.y -= m.s * dt;
        m.x += Math.sin(t * 0.5 + m.p) * 0.0006;
        if (m.y < 0.25) m.y = 1;
        const a = 0.25 + 0.25 * Math.sin(t * 0.8 + m.p);
        ctx.fillStyle = `rgba(255,244,214,${a})`;
        ctx.beginPath();
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }

      if (rain) {
        // three depths: far drops are short, faint and slow
        ctx.lineCap = "round";
        for (const d of drops) {
          const speed = 0.9 + d.z * 1.4;
          d.y += speed * dt;
          d.x += 0.12 * speed * dt;
          if (d.y > 1.05) {
            if (d.z > 0.55 && Math.random() < 0.5) splashes.push({ x: d.x * w, y: rand(0.5, 1) * h, age: 0 });
            d.y = rand(-0.2, 0);
            d.x = rand(-0.1, 1.1);
          }
          const len = d.len * (0.5 + d.z);
          const x = d.x * w;
          const y = d.y * h;
          ctx.strokeStyle = `rgba(220,232,245,${0.12 + d.z * 0.35})`;
          ctx.lineWidth = 0.6 + d.z * 0.9;
          ctx.beginPath();
          ctx.moveTo(x, y);
          ctx.lineTo(x - len * 0.12, y - len);
          ctx.stroke();
        }
        // small rings where drops hit the ground and the sea
        for (let n = splashes.length - 1; n >= 0; n--) {
          const s = splashes[n];
          s.age += dt;
          if (s.age > 0.45) {
            splashes.splice(n, 1);
            continue;
          }
          const k = s.age / 0.45;
          ctx.strokeStyle = `rgba(230,240,250,${0.45 * (1 - k)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.ellipse(s.x, s.y, 2 + k * 7, 0.8 + k * 2.2, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
        if (splashes.length > 160) splashes.splice(0, splashes.length - 160);

        // lightning: a double flicker, then a long wait
        if (now > nextFlash) {
          flash = 1;
          nextFlash = now + rand(9000, 20000);
        }
        if (flash > 0) {
          const f = flash > 0.7 ? flash : flash * (0.6 + 0.4 * Math.sin(now * 0.08));
          ctx.fillStyle = `rgba(225,232,255,${f * 0.32})`;
          ctx.fillRect(0, 0, w, h);
          flash = Math.max(0, flash - dt * 2.2);
        }
      }
    };
    raf = requestAnimationFrame(frame);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      ctx.clearRect(0, 0, w, h);
    };
  }, [scene, running]);

  return <canvas ref={ref} className="w-atmo" data-on={running} aria-hidden />;
}
