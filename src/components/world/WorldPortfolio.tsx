"use client";

import { startTransition, useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { LANGS } from "@/i18n/dict";
import { useApp } from "@/i18n/provider";
import { profile } from "@/data/portfolio";
import { WORLD_ASPECT, hotspots, landmark, type DistrictId, interiors } from "@/data/world";
import { AboutPanel, ContactPanel, HomePanel, JourneyPanel, SkillsPanel, WorkPanel } from "./Panels";
import ExperienceSwitch from "@/components/ExperienceSwitch";
import { Ambience } from "./Ambience";
import { Hud } from "./Hud";
import type { RoomId } from "./Rooms";
import WorldLife, { EnvPanel, sceneFor, timeFromClock, type Scene, type Sky, type TimeMode } from "./Life";
import { SeaMotion } from "./SeaMotion";
import { DevOverlay, Playground } from "./Playground";
import { Atmosphere } from "./Atmosphere";
import { Interiors } from "./Interiors";
import { MusicPanel } from "./MusicPanel";
import { Guide } from "./Guide";
import "./world.css";

const DESKTOP = "(min-width: 1024px)";
const subscribeDesktop = (cb: () => void) => {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

// Overview framing: slightly zoomed so the island clears the info panel.
const HOME_VIEW = { x: 50, y: 50, zoom: 1 } as const;
// Intro starts higher and tighter on the tower, then settles back to HOME_VIEW.
const INTRO_VIEW = { x: 40, y: 38, zoom: 1.22 } as const;
const INTRO_MS = 3000;

type Box = { w: number; h: number };

// Camera in pixels: put the focus point (percent of the render) at the middle
// of the free area right of the panel, then clamp so the sea never runs out.
function camera(box: Box, fx: number, fy: number, zoom: number, par = { x: 0, y: 0 }, rtl = false) {
  const stageW = Math.max(box.w, box.h * WORLD_ASPECT);
  const stageH = stageW / WORLD_ASPECT;
  const panel = Math.min(420, box.w * 0.34) + 28;
  const px = (fx / 100 - 0.5) * stageW;
  const py = (fy / 100 - 0.5) * stageH;
  const limX = (zoom * stageW - box.w) / 2;
  const limY = (zoom * stageH - box.h) / 2;
  // a few px of pointer parallax on top of the clamped position gives depth without exposing the sea edge
  const tx = Math.max(-limX, Math.min(limX, (rtl ? -panel : panel) / 2 - zoom * px)) - par.x * 7;
  const ty = Math.max(-limY, Math.min(limY, -zoom * py)) - par.y * 4;
  return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${zoom})`;
}

const SIZES = "(min-width: 1024px) max(100vw, 178vh), 150vw";
const WIDTHS = [640, 960, 1344, 1920, 2688];
const srcSet = (scene: Scene, ext: string) => WIDTHS.map((w) => `/world/scene-${scene}-${w}.${ext} ${w}w`).join(", ");

/** One light setup (still image). Movement is added on top by SeaMotion. */
function SceneLayer({ scene, on, alt, first }: { scene: Scene; on: boolean; alt: string; first: boolean }) {
  return (
    <div className="w-scene" data-on={on}>
      <picture>
        <source type="image/avif" srcSet={srcSet(scene, "avif")} sizes={SIZES} />
        <source type="image/webp" srcSet={srcSet(scene, "webp")} sizes={SIZES} />
        {/* Responsive AVIF/WebP from tools/optimize_world.py. */}
        <img
          src={`/world/scene-${scene}-1344.webp`}
          alt={on ? alt : ""}
          aria-hidden={!on}
          width={1600}
          height={900}
          fetchPriority={first ? "high" : "auto"}
          decoding="async"
          draggable={false}
        />
      </picture>
    </div>
  );
}

const REDUCED = "(prefers-reduced-motion: reduce)";
const subscribeReduced = (cb: () => void) => {
  const m = window.matchMedia(REDUCED);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

export default function WorldPortfolio() {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  const [active, setActive] = useState<DistrictId>("home");
  const [box, setBox] = useState<Box | null>(null);
  const [timePick, setTimePick] = useState<TimeMode | "auto">("auto");
  const [room, setRoom] = useState<RoomId | null>(null);
  const [clockTime, setClockTime] = useState<TimeMode>("day");
  const [sky, setSky] = useState<Sky>("clear");
  const [intro, setIntro] = useState<"pre" | "play" | "done">("pre");
  const [par, setPar] = useState({ x: 0, y: 0 });
  const [party, setParty] = useState(0);
  const [dev, setDev] = useState(false);
  const taps = useRef<number[]>([]);
  const canvasRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );

  // Warm up three.js (the guide's renderer) while the page is idle, so the first
  // section a visitor opens does not pay for loading and running the library.
  useEffect(() => {
    if (intro !== "done") return;
    const warm = () => void import("three");
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(warm, { timeout: 4000 });
      return () => window.cancelIdleCallback(id);
    }
    const id = setTimeout(warm, 1500);
    return () => clearTimeout(id);
  }, [intro]);

  // Focus rings only for keyboard users: Chrome also matches :focus-visible after
  // some mouse clicks and taps, so track which input was used last ourselves.
  useEffect(() => {
    const root = document.documentElement;
    // only write on a change: any write to <html> makes the browser restyle the whole page
    const mark = (v: string) => root.dataset.input !== v && root.setAttribute("data-input", v);
    const pointer = () => mark("pointer");
    // start as "pointer" while the page loads: the first write restyles the whole page,
    // and doing it here keeps that cost out of the visitor's first tap
    mark("pointer");
    const key = (e: KeyboardEvent) => {
      if (["Tab", "Enter", " ", "ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Escape"].includes(e.key)) mark("key");
    };
    window.addEventListener("pointerdown", pointer, true);
    window.addEventListener("keydown", key, true);
    return () => {
      window.removeEventListener("pointerdown", pointer, true);
      window.removeEventListener("keydown", key, true);
      root.removeAttribute("data-input");
    };
  }, []);

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setBox({ w: e.contentRect.width, h: e.contentRect.height }));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Auto mode follows the visitor's local clock; checked again every few minutes.
  useEffect(() => {
    const tick = () => setClockTime(timeFromClock());
    tick();
    const id = window.setInterval(tick, 5 * 60 * 1000);
    return () => window.clearInterval(id);
  }, []);
  const time: TimeMode = timePick === "auto" ? clockTime : timePick;
  const scene = sceneFor(time, sky);
  const reduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED).matches,
    () => true,
  );
  // Motion frames start after the first paint and never on data-saver connections.
  const [idle, setIdle] = useState(false);
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;
    const id = window.setTimeout(() => setIdle(true), 1800);
    return () => window.clearTimeout(id);
  }, []);
  const animate = idle && !reduced;
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    const on = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", on);
    return () => document.removeEventListener("visibilitychange", on);
  }, []);
  // On phones the island scrolls away above the panels: stop its motion while it is off screen.
  const [away, setAway] = useState(false);
  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setAway(!e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  // Load a light setup only when it is first needed, then keep it for instant switching.
  const [seen, setSeen] = useState<Scene[]>(() => [scene]);
  if (!seen.includes(scene)) setSeen([...seen, scene]);

  // Opening reveal: plays once per session, never on reduced motion or data saver.
  useEffect(() => {
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const skip =
      window.matchMedia(REDUCED).matches ||
      conn?.saveData ||
      !window.matchMedia(DESKTOP).matches ||
      sessionStorage.getItem("w-intro") === "1";
    let t2 = 0;
    const raf = requestAnimationFrame(() => {
      if (skip) {
        setIntro("done");
        return;
      }
      requestAnimationFrame(() => {
        sessionStorage.setItem("w-intro", "1");
        setIntro("play");
        t2 = window.setTimeout(() => setIntro("done"), INTRO_MS);
      });
    });
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(t2);
    };
  }, []);
  const skipIntro = useCallback(() => setIntro("done"), []);

  // Pointer parallax: desktop mouse only, quantised so the camera is not re-targeted on every pixel.
  useEffect(() => {
    if (!isDesktop || reduced || intro !== "done") return;
    let raf = 0;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const x = Math.round(((e.clientX / window.innerWidth) * 2 - 1) * 4) / 4;
        const y = Math.round(((e.clientY / window.innerHeight) * 2 - 1) * 4) / 4;
        setPar((p) => (p.x === x && p.y === y ? p : { x, y }));
      });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => {
      window.removeEventListener("pointermove", onMove);
      cancelAnimationFrame(raf);
    };
  }, [isDesktop, reduced, intro]);

  const go = useCallback((id: DistrictId) => {
    // a transition lets the browser paint the press first; the panel follows a frame later
    startTransition(() => setActive(id));
    if (window.matchMedia(DESKTOP).matches) {
      panelRef.current?.scrollTo({ top: 0 });
    } else {
      document.getElementById(`w-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || e.defaultPrevented) return;
      const el = e.target instanceof Element ? e.target : null;
      if (el && el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "Escape") {
        startTransition(() => setActive("home"));
        return;
      }
      if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
      if (el && el.closest("[role=tab], [role=tablist]")) return;
      const ids: DistrictId[] = ["home", ...hotspots.map((h) => h.id)];
      setActive((cur) => {
        const i = ids.indexOf(cur);
        const step = (e.key === "ArrowRight") !== (lang === "ar") ? 1 : -1;
        return ids[(i + step + ids.length) % ids.length];
      });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lang]);

  // Easter egg: typing the owner's name anywhere starts fireworks.
  useEffect(() => {
    let typed = "";
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input, textarea, [contenteditable]")) return;
      if (e.key.length !== 1) return;
      typed = (typed + e.key.toLowerCase()).slice(-6);
      if (typed === "zainul") setParty((n) => n + 1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  // ...and so do three quick taps on the tower.
  const tapTower = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((x) => now - x < 1500), now];
    if (taps.current.length >= 3) {
      taps.current = [];
      setParty((n) => n + 1);
    }
  };

  // Every way of switching (click, keys, Escape) opens the new panel at its top.
  useEffect(() => {
    if (window.matchMedia(DESKTOP).matches) panelRef.current?.scrollTo({ top: 0 });
  }, [active]);

  const focus = hotspots.find((h) => h.id === active);
  const inside = (interiors as readonly string[]).includes(active);
  const view = focus ?? HOME_VIEW;
  const moving = isDesktop && box;
  const introView = intro !== "done";
  const aim = introView && intro === "pre" ? INTRO_VIEW : view;
  const zoom = introView && intro === "pre" ? INTRO_VIEW.zoom : focus ? focus.zoom * (inside ? 1.7 : 1) : HOME_VIEW.zoom;
  const stageStyle = moving
    ? ({
        transform: camera(box, aim.x, aim.y, zoom, intro === "done" && !focus ? par : undefined, lang === "ar"),
        "--inv": 1 / zoom,
      } as React.CSSProperties)
    : undefined;

  const navIds = ["about", "skills", "work", "journey", "contact"] as const;

  return (
    <div className="world" data-intro={intro} data-focus={active !== "home"} data-inside={inside} data-dev={dev} data-away={away}>
      <header className="w-header">
        <button className="w-brand" onClick={() => go("home")} aria-label={t.world.overview}>
          {profile.handle}
        </button>

        <nav className="w-nav" aria-label={t.world.map}>
          {navIds.map((id) => (
            <button key={id} className="w-navbtn" aria-current={active === id} onClick={() => go(id)}>
              {t.nav[id]}
            </button>
          ))}
          <a className="w-navbtn" href={profile.cv} target="_blank" rel="noopener noreferrer">
            {t.nav.resume}
          </a>
        </nav>

        <div className="w-tools">
          <ExperienceSwitch variant="inline" />
          <div className="w-switch" role="group" aria-label={t.world.a11y.language}>
            {LANGS.map((l) => (
              <button key={l.code} aria-pressed={l.code === lang} aria-label={l.name} onClick={() => setLang(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
          <button className="w-theme" onClick={toggleTheme} aria-label={t.world.a11y.theme}>
            {theme === "dark" ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
          </button>
        </div>
      </header>

      <main className="w-main">
        <div className="w-canvas" ref={canvasRef}>
          <Interiors active={active} load={animate} />
          <div className="w-stage" style={stageStyle}>
            {[...seen].map((sc) => (
              <SceneLayer key={sc} scene={sc} on={sc === scene} alt={t.world.map} first={sc === seen[0]} />
            ))}

            <SeaMotion scene={scene} running={animate && !hidden && !away && !inside} />
            <WorldLife time={time} sky={sky} />

            <button className="w-pin" style={{ left: `${landmark.x}%`, top: `${landmark.y}%` }} onClick={tapTower} tabIndex={-1} aria-hidden>
              {profile.handle}
            </button>

            {dev && <DevOverlay />}

            {hotspots.map((h) => (
              <button
                key={h.id}
                className="w-hot"
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                aria-pressed={active === h.id}
                aria-label={`${t.nav[h.id]}: ${t.world.cs.tips[h.id]}`}
                onClick={() => go(h.id)}
              >
                <span className="w-hot__pill">
                  <span className="w-hot__dot" />
                  <span className="w-hot__label">{t.nav[h.id]}</span>
                </span>
                <span className="w-hot__tip" aria-hidden>
                  {t.world.cs.tips[h.id]}
                </span>
              </button>
            ))}
          </div>

          <Atmosphere scene={scene} running={animate && !hidden && !away && !inside} party={party} />
          {party > 0 && (
            <p className="w-toast" key={party} role="status">
              {t.world.party}
            </p>
          )}
          {active !== "home" && <Guide section={active} still={reduced || hidden || away} />}
          <MusicPanel />
          <Playground
            onGo={go}
            active={active}
            scene={scene}
            party={party}
            dev={dev}
            setDev={setDev}
            launchParty={() => setParty((n) => n + 1)}
            reduced={reduced}
            onRoom={setRoom}
          />
          <Ambience scene={scene} time={time} sky={sky} room={room} />
          <Hud />
          <EnvPanel time={time} autoOn={timePick === "auto"} sky={sky} setTime={setTimePick} setSky={setSky} />

          {active === "home" && intro === "done" && <p className="w-hint">{t.world.explore}</p>}
          {intro !== "done" && (
            <div className="w-intro" inert={intro !== "play"}>
              <p>{t.world.intro}</p>
              <button onClick={skipIntro}>{t.world.skip}</button>
            </div>
          )}
        </div>

        <div className="w-sections" ref={panelRef} data-view={active === "home" ? "home" : "focus"}>
          {active !== "home" && (
            <button className="w-close" onClick={() => go("home")} aria-label={t.world.close}>
              ×
            </button>
          )}
          <section className="w-section" id="w-home" data-active={active === "home"}>
            <HomePanel go={go} />
          </section>
          <section className="w-section" id="w-about" data-active={active === "about"}>
            <AboutPanel />
          </section>
          <section className="w-section" id="w-skills" data-active={active === "skills"}>
            <SkillsPanel />
          </section>
          <section className="w-section" id="w-work" data-active={active === "work"}>
            <WorkPanel />
          </section>
          <section className="w-section" id="w-journey" data-active={active === "journey"}>
            <JourneyPanel />
          </section>
          <section className="w-section" id="w-contact" data-active={active === "contact"}>
            <ContactPanel />
          </section>
        </div>
      </main>
    </div>
  );
}
