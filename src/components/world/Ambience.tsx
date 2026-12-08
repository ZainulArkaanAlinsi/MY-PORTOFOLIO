"use client";

import { useEffect, useRef, useState } from "react";
import { Camera, Volume2, VolumeX } from "lucide-react";
import { useApp } from "@/i18n/provider";
import type { Scene, Sky, TimeMode } from "./Life";
import type { RoomId } from "./Rooms";

// Ambient sound, synthesised in the browser (no audio files): sea swell and
// surf, rain, crickets at night, birds by day, and a tone for each developer
// room. Off until the visitor turns it on; nothing plays without a click.

type Mix = { scene: Scene; sky: Sky; room: RoomId | null };

const SR = 44100;

function noiseBuffer(ctx: AudioContext, seconds: number) {
  const b = ctx.createBuffer(1, SR * seconds, SR);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return b;
}

function engine() {
  const ctx = new AudioContext({ sampleRate: SR });
  const master = ctx.createGain();
  master.gain.value = 0;
  master.connect(ctx.destination);
  const noise = noiseBuffer(ctx, 4);
  const click = noiseBuffer(ctx, 0.03);

  const src = () => {
    const s = ctx.createBufferSource();
    s.buffer = noise;
    s.loop = true;
    s.loopStart = Math.random();
    s.start(0, Math.random() * 3);
    return s;
  };
  const filter = (type: BiquadFilterType, f: number, q = 0.7) => {
    const n = ctx.createBiquadFilter();
    n.type = type;
    n.frequency.value = f;
    n.Q.value = q;
    return n;
  };
  const gain = (v = 0) => {
    const g = ctx.createGain();
    g.gain.value = v;
    return g;
  };
  const lfo = (hz: number, depth: number, target: AudioParam, type: OscillatorType = "sine") => {
    const o = ctx.createOscillator();
    o.type = type;
    o.frequency.value = hz;
    const g = gain(depth);
    o.connect(g).connect(target);
    o.start();
    return g;
  };
  const chain = (...nodes: AudioNode[]) => {
    for (let i = 0; i < nodes.length - 1; i++) nodes[i].connect(nodes[i + 1]);
    return nodes[nodes.length - 1];
  };

  // layers: each ends in a gain whose level the mix sets
  const sea = gain();
  const seaSwell = gain(0.6);
  chain(src(), filter("lowpass", 380), seaSwell, sea, master);
  lfo(0.085, 0.4, seaSwell.gain);
  const surf = gain(0.25);
  chain(src(), filter("bandpass", 900, 0.5), surf, sea);
  lfo(0.13, 0.25, surf.gain);

  const rain = gain();
  chain(src(), filter("highpass", 1100), filter("lowpass", 7500), rain, master);

  const crickets = gain();
  const chirp = gain(0.5);
  const pulse = gain(0.5);
  const tone = ctx.createOscillator();
  tone.frequency.value = 4300;
  tone.start();
  chain(tone, chirp, pulse, crickets, master);
  lfo(30, 0.5, chirp.gain, "square");
  lfo(0.75, 0.5, pulse.gain, "square");

  const birds = gain();
  birds.connect(master);

  const hum = gain();
  const humOsc = ctx.createOscillator();
  humOsc.type = "sawtooth";
  humOsc.frequency.value = 55;
  humOsc.start();
  chain(humOsc, filter("lowpass", 170), hum, master);
  chain(src(), filter("bandpass", 520, 0.4), hum);

  const roomTone = gain();
  chain(src(), filter("lowpass", 260), roomTone, master);

  const pad = gain();
  const padF = filter("lowpass", 900);
  pad.connect(master);
  padF.connect(pad);
  for (const f of [220, 277.18, 329.63, 440]) {
    const o = ctx.createOscillator();
    o.frequency.value = f;
    o.detune.value = (Math.random() - 0.5) * 12;
    const g = gain(0.25);
    o.connect(g).connect(padF);
    o.start();
  }
  lfo(0.2, 0.35, pad.gain);

  const keys = gain();
  keys.connect(master);

  let mix: Mix = { scene: "day", sky: "clear", room: null };
  const set = (g: GainNode, v: number) => g.gain.setTargetAtTime(v, ctx.currentTime, 0.8);
  const apply = () => {
    const { scene, sky, room } = mix;
    const inside = room ? 0.12 : 1;
    const night = scene === "night" || scene === "blue";
    set(sea, (night ? 0.16 : 0.22) * inside);
    set(rain, (sky === "rain" ? 0.13 : sky === "after" ? 0.015 : 0) * inside);
    set(crickets, night && !room ? 0.006 : 0);
    set(birds, !night && sky !== "rain" && !room ? 0.05 : 0);
    set(hum, room === "server" ? 0.05 : 0);
    set(roomTone, room === "desk" || room === "rpl" ? 0.06 : 0);
    set(pad, room === "ai" ? 0.018 : 0);
    set(keys, room === "desk" ? 0.5 : 0);
  };

  // birds and typing are short events scheduled now and then
  const bird = () => {
    const t = ctx.currentTime;
    const n = 2 + Math.floor(Math.random() * 3);
    for (let i = 0; i < n; i++) {
      const o = ctx.createOscillator();
      const g = gain(0);
      const at = t + i * 0.14;
      const base = 2600 + Math.random() * 900;
      o.frequency.setValueAtTime(base, at);
      o.frequency.exponentialRampToValueAtTime(base * 1.45, at + 0.07);
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.5, at + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.1);
      o.connect(g).connect(birds);
      o.start(at);
      o.stop(at + 0.12);
    }
  };
  const type = () => {
    const t = ctx.currentTime;
    const n = 3 + Math.floor(Math.random() * 9);
    let at = t;
    for (let i = 0; i < n; i++) {
      at += 0.07 + Math.random() * 0.12;
      const s = ctx.createBufferSource();
      s.buffer = click;
      const g = gain(0);
      g.gain.setValueAtTime(0.25 + Math.random() * 0.2, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.025);
      s.connect(filter("highpass", 1800 + Math.random() * 1500)).connect(g).connect(keys);
      s.start(at);
    }
  };
  const timers = [
    window.setInterval(() => mix.room === null && Math.random() < 0.5 && bird(), 2600),
    window.setInterval(() => mix.room === "desk" && Math.random() < 0.7 && type(), 1400),
  ];

  return {
    ctx,
    setMix(m: Mix) {
      mix = m;
      apply();
    },
    fade(on: boolean) {
      master.gain.setTargetAtTime(on ? 1 : 0, ctx.currentTime, on ? 0.6 : 0.25);
    },
    close() {
      timers.forEach((id) => window.clearInterval(id));
      void ctx.close();
    },
  };
}

type Engine = ReturnType<typeof engine>;

/** Saves the current island view as a PNG with a small caption. */
async function savePhoto(caption: string, file: string) {
  const img = document.querySelector<HTMLImageElement>('.w-scene[data-on="true"] img');
  if (!img) return false;
  const src = new Image();
  src.src = img.currentSrc || img.src;
  await src.decode();
  const w = src.naturalWidth;
  const h = src.naturalHeight;
  const cv = document.createElement("canvas");
  cv.width = w;
  cv.height = h;
  const c = cv.getContext("2d")!;
  c.drawImage(src, 0, 0, w, h);
  const band = Math.round(h * 0.11);
  const grad = c.createLinearGradient(0, h - band * 1.6, 0, h);
  grad.addColorStop(0, "rgba(0,0,0,0)");
  grad.addColorStop(1, "rgba(0,0,0,0.55)");
  c.fillStyle = grad;
  c.fillRect(0, h - band * 1.6, w, band * 1.6);
  const pad = Math.round(w * 0.025);
  c.fillStyle = "#fff";
  c.textBaseline = "alphabetic";
  c.font = `700 ${Math.round(h * 0.032)}px system-ui, sans-serif`;
  c.fillText("ZAINUL.DEV", pad, h - pad - Math.round(h * 0.03));
  c.font = `500 ${Math.round(h * 0.022)}px system-ui, sans-serif`;
  c.fillStyle = "rgba(255,255,255,0.85)";
  c.fillText(caption, pad, h - pad);
  const blob = await new Promise<Blob | null>((r) => cv.toBlob(r, "image/png"));
  if (!blob) return false;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = file;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
  return true;
}

export function Ambience({ scene, time, sky, room }: { scene: Scene; time: TimeMode; sky: Sky; room: RoomId | null }) {
  const { t } = useApp();
  const e = t.world.env;
  const [on, setOn] = useState(false);
  const [saved, setSaved] = useState(0);
  const eng = useRef<Engine | null>(null);

  useEffect(() => {
    eng.current?.setMix({ scene, sky, room });
  }, [scene, sky, room, on]);

  // pause with the tab; close on leave
  useEffect(() => {
    const vis = () => {
      const x = eng.current;
      if (!x) return;
      if (document.hidden) void x.ctx.suspend();
      else if (on) void x.ctx.resume();
    };
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, [on]);
  useEffect(() => () => eng.current?.close(), []);

  useEffect(() => {
    if (!saved) return;
    const id = window.setTimeout(() => setSaved(0), 2600);
    return () => window.clearTimeout(id);
  }, [saved]);

  const toggle = () => {
    // the AudioContext is created inside the click, as browsers require
    if (!eng.current) eng.current = engine();
    const x = eng.current;
    const next = !on;
    if (next) void x.ctx.resume();
    x.setMix({ scene, sky, room });
    x.fade(next);
    setOn(next);
  };
  const photo = async () => {
    const date = new Date();
    const caption = `${e.times[time]} · ${e.skies[sky]} · ${date.toLocaleDateString()}`;
    if (await savePhoto(caption, `zainul-island-${scene}-${date.toISOString().slice(0, 10)}.png`)) setSaved(Date.now());
  };

  return (
    <>
    <div className="w-fx">
      <button className="w-env__btn w-fx__btn" aria-pressed={on} onClick={toggle} title={e.soundHint}>
        {on ? <Volume2 size={16} aria-hidden /> : <VolumeX size={16} aria-hidden />}
        <span>{e.sound}</span>
      </button>
      <button className="w-env__btn w-fx__btn" onClick={photo} aria-label={e.photo} title={e.photo}>
        <Camera size={16} aria-hidden />
      </button>
    </div>
      {saved > 0 && (
        <p className="w-toast" key={saved} role="status">
          {e.photoDone}
        </p>
      )}
    </>
  );
}
