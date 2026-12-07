"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Moon, Sun } from "lucide-react";
import { LANGS } from "@/i18n/dict";
import { useApp } from "@/i18n/provider";
import { profile } from "@/data/portfolio";
import { WORLD_ASPECT, hotspots, landmark, type DistrictId } from "@/data/world";
import { AboutPanel, ContactPanel, HomePanel, JourneyPanel, SkillsPanel, WorkPanel } from "./Panels";
import ExperienceSwitch from "@/components/ExperienceSwitch";
import WorldLife, { EnvPanel, timeFromClock, type Sky, type TimeMode } from "./Life";
import "./world.css";

const DESKTOP = "(min-width: 1024px)";
const subscribeDesktop = (cb: () => void) => {
  const m = window.matchMedia(DESKTOP);
  m.addEventListener("change", cb);
  return () => m.removeEventListener("change", cb);
};

// Overview framing: slightly zoomed so the island clears the info panel.
const HOME_VIEW = { x: 50, y: 47, zoom: 1 } as const;

type Box = { w: number; h: number };

// Camera in pixels: put the focus point (percent of the render) at the middle
// of the free area right of the panel, then clamp so the sea never runs out.
function camera(box: Box, fx: number, fy: number, zoom: number) {
  const stageW = Math.max(box.w, box.h * WORLD_ASPECT);
  const stageH = stageW / WORLD_ASPECT;
  const panel = Math.min(420, box.w * 0.34) + 28;
  const px = (fx / 100 - 0.5) * stageW;
  const py = (fy / 100 - 0.5) * stageH;
  const limX = (zoom * stageW - box.w) / 2;
  const limY = (zoom * stageH - box.h) / 2;
  const tx = Math.max(-limX, Math.min(limX, panel / 2 - zoom * px));
  const ty = Math.max(-limY, Math.min(limY, -zoom * py));
  return `translate(${tx.toFixed(1)}px, ${ty.toFixed(1)}px) scale(${zoom})`;
}

export default function WorldPortfolio() {
  const { t, lang, setLang, theme, toggleTheme } = useApp();
  const [active, setActive] = useState<DistrictId>("home");
  const [box, setBox] = useState<Box | null>(null);
  const [timePick, setTimePick] = useState<TimeMode | "auto">("auto");
  const [clockTime, setClockTime] = useState<TimeMode>("day");
  const [sky, setSky] = useState<Sky>("clear");
  const canvasRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const isDesktop = useSyncExternalStore(
    subscribeDesktop,
    () => window.matchMedia(DESKTOP).matches,
    () => false,
  );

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

  const go = useCallback((id: DistrictId) => {
    setActive(id);
    if (window.matchMedia(DESKTOP).matches) {
      panelRef.current?.scrollTo({ top: 0 });
    } else {
      document.getElementById(`w-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActive("home");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const focus = hotspots.find((h) => h.id === active);
  const view = focus ?? HOME_VIEW;
  const moving = isDesktop && box;
  const stageStyle = moving
    ? ({
        transform: camera(box, view.x, view.y, focus ? focus.zoom : HOME_VIEW.zoom),
        "--inv": 1 / (focus ? focus.zoom : HOME_VIEW.zoom),
      } as React.CSSProperties)
    : undefined;

  const navIds = ["about", "skills", "work", "journey", "contact"] as const;

  return (
    <div className="world">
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
          <div className="w-switch" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.code} aria-pressed={l.code === lang} aria-label={l.name} onClick={() => setLang(l.code)}>
                {l.label}
              </button>
            ))}
          </div>
          <button className="w-theme" onClick={toggleTheme} aria-label="Toggle dark mode">
            {theme === "dark" ? <Sun size={16} aria-hidden /> : <Moon size={16} aria-hidden />}
          </button>
        </div>
      </header>

      <main className="w-main">
        <div className="w-canvas" ref={canvasRef}>
          <div className="w-stage" style={stageStyle}>
            <picture>
              <source
                type="image/avif"
                srcSet="/world/island-640.avif 640w, /world/island-960.avif 960w, /world/island-1344.avif 1344w, /world/island-1920.avif 1920w, /world/island-2688.avif 2688w"
                sizes="(min-width: 1024px) max(180vw, 252vh), 150vw"
              />
              <source
                type="image/webp"
                srcSet="/world/island-640.webp 640w, /world/island-960.webp 960w, /world/island-1344.webp 1344w, /world/island-1920.webp 1920w, /world/island-2688.webp 2688w"
                sizes="(min-width: 1024px) max(180vw, 252vh), 150vw"
              />
              {/* Responsive AVIF/WebP prepared by tools/optimize_hero.py. */}
              <img
                src="/world/island-1344.webp"
                alt={t.world.map}
                width={1344}
                height={768}
                fetchPriority="high"
                decoding="async"
                draggable={false}
              />
            </picture>

            <WorldLife time={time} sky={sky} />

            <span className="w-pin" style={{ left: `${landmark.x}%`, top: `${landmark.y}%` }} aria-hidden>
              {profile.handle}
            </span>

            {hotspots.map((h) => (
              <button
                key={h.id}
                className="w-hot"
                style={{ left: `${h.x}%`, top: `${h.y}%` }}
                aria-pressed={active === h.id}
                aria-label={t.nav[h.id]}
                onClick={() => go(h.id)}
              >
                <span className="w-hot__pill">
                  <span className="w-hot__dot" />
                  <span className="w-hot__label">{t.nav[h.id]}</span>
                </span>
              </button>
            ))}
          </div>

          <EnvPanel time={time} autoOn={timePick === "auto"} sky={sky} setTime={setTimePick} setSky={setSky} />

          {active === "home" && <p className="w-hint">{t.world.explore}</p>}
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
