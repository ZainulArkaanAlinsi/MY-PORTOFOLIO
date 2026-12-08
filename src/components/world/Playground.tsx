"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Blocks, Bug, Code2, Cpu, FlaskConical, GraduationCap, Grid3x3, Monitor, Server, ShieldAlert, Terminal, Trophy, X } from "lucide-react";
import { certifications, experience, featuredProjects, profile, skillGroups } from "@/data/portfolio";
import { hotspots, landmark, type DistrictId } from "@/data/world";
import { useApp } from "@/i18n/provider";
import { RoomView, type RoomId } from "./Rooms";

// The developer side of the island: a secret terminal, developer mode, a
// find-the-bug mini game, a staged cyber incident and achievements. All of it
// is local and fictional: no command is executed, nothing leaves the browser.

type AchId = "explorer" | "hunter" | "debugger" | "defender" | "secret";
const ACH: AchId[] = ["explorer", "hunter", "debugger", "defender", "secret"];
const ACH_KEY = "w-ach";

function loadAch(): AchId[] {
  try {
    const v = JSON.parse(localStorage.getItem(ACH_KEY) ?? "[]");
    return Array.isArray(v) ? v.filter((x): x is AchId => ACH.includes(x)) : [];
  } catch {
    return [];
  }
}

/* ------------------------------------------------------------------ */
/* Terminal                                                            */
/* ------------------------------------------------------------------ */

type Line = { k: "cmd" | "out" | "err" | "acc" | "dim"; s: string };
type Action = "matrix" | "incident" | "game" | "dev" | "party" | `room:${RoomId}` | `portal:${RoomId}`;
const ROOM_IDS: RoomId[] = ["desk", "server", "rpl", "ai"];

const HELP: Line[] = [
  { k: "acc", s: "Available commands" },
  { k: "out", s: "  about       who I am" },
  { k: "out", s: "  skills      tech stack by area" },
  { k: "out", s: "  projects    featured projects + repos" },
  { k: "out", s: "  experience  internship and teaching" },
  { k: "out", s: "  contact     email, GitHub, LinkedIn, CV" },
  { k: "out", s: "  certs       certificates" },
  { k: "out", s: "  rooms       walk into a room (cd desk|server|lab|ai)" },
  { k: "out", s: "  portal      teleport to a random room" },
  { k: "out", s: "  ask         talk to the island assistant" },
  { k: "out", s: "  deploy      run a deploy in the server room" },
  { k: "out", s: "  matrix      code rain" },
  { k: "out", s: "  secret      ...?" },
  { k: "out", s: "  clear       clear the screen" },
  { k: "dim", s: "Tip: ↑ / ↓ for history, Esc to close." },
];

function run(raw: string): { lines: Line[]; action?: Action; clear?: boolean } {
  const cmd = raw.trim().toLowerCase();
  switch (cmd) {
    case "":
      return { lines: [] };
    case "help":
    case "?":
      return { lines: HELP };
    case "about":
    case "whoami":
      return {
        lines: [
          { k: "acc", s: profile.name },
          { k: "out", s: `${profile.title} · ${profile.location}` },
          { k: "out", s: profile.bio },
          { k: "dim", s: profile.availability },
        ],
      };
    case "skills":
      return {
        lines: skillGroups.flatMap((g) => [
          { k: "acc", s: g.label } as Line,
          { k: "out", s: "  " + g.items.map((i) => i.name).join(" · ") } as Line,
        ]),
      };
    case "projects":
    case "ls":
      return {
        lines: featuredProjects.flatMap((p, i) => [
          { k: "acc", s: `${String(i + 1).padStart(2, "0")}  ${p.name} (${p.year})` } as Line,
          { k: "out", s: `    ${p.stack.join(", ")}` } as Line,
          { k: "dim", s: `    ${p.github}` } as Line,
        ]),
      };
    case "experience":
      return {
        lines: experience.slice(0, 2).flatMap((e) => [
          { k: "acc", s: `${e.role} @ ${e.company}` } as Line,
          { k: "dim", s: `  ${e.period}` } as Line,
        ]),
      };
    case "certs":
      return { lines: certifications.map((c) => ({ k: "out", s: `${c.year}  ${c.title} · ${c.issuer}` }) as Line) };
    case "contact":
      return {
        lines: [
          { k: "out", s: `email     ${profile.email}` },
          { k: "out", s: `github    ${profile.social.github}` },
          { k: "out", s: `linkedin  ${profile.social.linkedin}` },
          { k: "out", s: `cv        ${profile.cv}` },
        ],
      };
    case "rooms":
      return {
        lines: [
          { k: "acc", s: "Rooms on the island:" },
          { k: "out", s: "  cd desk     developer workspace" },
          { k: "out", s: "  cd server   server room" },
          { k: "out", s: "  cd lab      RPL lab (school)" },
          { k: "out", s: "  cd ai       AI zone" },
        ],
      };
    case "cd desk":
    case "cd workspace":
      return { lines: [{ k: "dim", s: "Walking to the workspace..." }], action: "room:desk" };
    case "cd server":
    case "deploy":
      return { lines: [{ k: "dim", s: "Entering the server room..." }], action: "room:server" };
    case "cd lab":
    case "cd rpl":
      return { lines: [{ k: "dim", s: "Entering the RPL lab..." }], action: "room:rpl" };
    case "cd ai":
    case "ask":
    case "ai":
      return { lines: [{ k: "dim", s: "Waking up the AI zone..." }], action: "room:ai" };
    case "portal": {
      const r = ROOM_IDS[Math.floor(Math.random() * ROOM_IDS.length)];
      return { lines: [{ k: "acc", s: "Opening a portal..." }], action: `portal:${r}` };
    }
    case "clear":
    case "cls":
      return { lines: [], clear: true };
    case "matrix":
      return { lines: [{ k: "acc", s: "Wake up, visitor..." }], action: "matrix" };
    case "secret":
      return {
        lines: [
          { k: "acc", s: "Secrets unlocked:" },
          { k: "out", s: "  party      fireworks over the island" },
          { k: "out", s: "  incident   cyber incident (simulation)" },
          { k: "out", s: "  game       find the bug" },
          { k: "out", s: "  devmode    developer overlay on/off" },
        ],
      };
    case "party":
      return { lines: [{ k: "acc", s: "🎆" }], action: "party" };
    case "incident":
      return { lines: [{ k: "err", s: "Starting simulation..." }], action: "incident" };
    case "game":
      return { lines: [{ k: "acc", s: "Loading Find the Bug..." }], action: "game" };
    case "devmode":
      return { lines: [{ k: "acc", s: "Developer mode toggled." }], action: "dev" };
    case "sudo":
    case "rm -rf /":
    case "sudo rm -rf /":
      return { lines: [{ k: "err", s: "Nice try. This terminal only reads the portfolio." }] };
    default:
      return { lines: [{ k: "err", s: `command not found: ${raw.trim().slice(0, 40)}. Type help.` }] };
  }
}

function TerminalDialog({ onClose, onAction }: { onClose: () => void; onAction: (a: Action) => void }) {
  const { t } = useApp();
  const [shown, setShown] = useState<Line[]>([]);
  // a short boot sequence so the terminal wakes up instead of just appearing
  const queue = useRef<Line[]>([
    { k: "dim", s: "booting zainul.dev shell..." },
    { k: "dim", s: "mounting /projects /skills /journey  [ok]" },
    { k: "acc", s: "zainul.dev terminal v2.0" },
    { k: "out", s: "Type help to see what you can do, or rooms to walk around." },
  ]);
  const [busy, setBusy] = useState(true);
  const [text, setText] = useState("");
  const history = useRef<string[]>([]);
  const cursor = useRef(-1);
  const input = useRef<HTMLInputElement>(null);
  const screen = useRef<HTMLDivElement>(null);

  useEffect(() => {
    input.current?.focus();
  }, []);

  // reveal queued output one line at a time, like a real terminal
  useEffect(() => {
    if (!busy) return;
    const id = window.setInterval(() => {
      const next = queue.current.shift();
      if (!next) {
        setBusy(false);
        return;
      }
      setShown((s) => [...s, next].slice(-200));
    }, 28);
    return () => window.clearInterval(id);
  }, [busy]);

  useEffect(() => {
    screen.current?.scrollTo({ top: screen.current.scrollHeight });
  }, [shown]);

  const submit = () => {
    const raw = text;
    setText("");
    cursor.current = -1;
    if (raw.trim()) history.current = [raw, ...history.current].slice(0, 30);
    const r = run(raw);
    if (r.clear) {
      queue.current = [];
      setShown([]);
      return;
    }
    setShown((s) => [...s, { k: "cmd", s: raw }]);
    queue.current.push(...r.lines);
    setBusy(true);
    if (r.action) window.setTimeout(() => onAction(r.action!), 350);
  };

  return (
    <div className="w-term" role="dialog" aria-modal="true" aria-label={t.world.lab.terminal} onClick={() => input.current?.focus()}>
      <div className="w-term__bar">
        <span className="w-term__dots" aria-hidden>
          <i />
          <i />
          <i />
        </span>
        <span>visitor@zainul.dev: ~</span>
        <button onClick={onClose} aria-label={t.world.lab.close}>
          <X size={14} aria-hidden />
        </button>
      </div>
      <div className="w-term__screen" ref={screen} aria-live="polite">
        {shown.map((l, i) => (
          <p key={i} className={`w-term__l w-term__l--${l.k}`}>
            {l.k === "cmd" && <span className="w-term__ps">❯ </span>}
            {l.s}
          </p>
        ))}
        <form
          className="w-term__in"
          onSubmit={(e) => {
            e.preventDefault();
            submit();
          }}
        >
          <span className="w-term__ps" aria-hidden>
            ❯
          </span>
          <input
            ref={input}
            className={busy ? "is-busy" : undefined}
            value={text}
            onChange={(e) => setText(e.target.value)}
            aria-label={t.world.lab.terminal}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            enterKeyHint="send"
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.stopPropagation();
                onClose();
              } else if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                e.preventDefault();
                const h = history.current;
                if (!h.length) return;
                cursor.current = Math.max(-1, Math.min(h.length - 1, cursor.current + (e.key === "ArrowUp" ? 1 : -1)));
                setText(cursor.current < 0 ? "" : h[cursor.current]);
              }
            }}
          />
        </form>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Find the Bug                                                        */
/* ------------------------------------------------------------------ */

const ROUNDS: { lang: string; lines: string[]; bug: number }[] = [
  {
    lang: "JavaScript",
    lines: ["function sum(arr) {", "  let total = 0;", "  for (let i = 0; i <= arr.length; i++) {", "    total += arr[i];", "  }", "  return total;", "}"],
    bug: 2,
  },
  {
    lang: "PHP · Laravel",
    lines: ["public function show(int $id)", "{", "    $user = User::find($id);", "    if ($user = null) {", "        abort(404);", "    }", "    return view('profile', compact('user'));", "}"],
    bug: 3,
  },
  {
    lang: "Dart · Flutter",
    lines: ["Future<void> load() async {", "  final url = Uri.parse(api);", "  final res = http.get(url);", "  if (res.statusCode == 200) {", "    items = jsonDecode(res.body);", "  }", "}"],
    bug: 2,
  },
  {
    lang: "SQL",
    lines: ["// login check", "const sql =", "  \"SELECT * FROM users WHERE email = '\" + email + \"'\";", "const user = await db.query(sql);", "return user ?? null;"],
    bug: 2,
  },
];

function BugGame({ onWin }: { onWin: () => void }) {
  const { t } = useApp();
  const g = t.world.lab.play;
  const [round, setRound] = useState(-1);
  const [picked, setPicked] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const r = ROUNDS[round];
  const found = r ? picked.includes(r.bug) : false;

  const pick = (i: number) => {
    if (found || picked.includes(i)) return;
    setPicked((p) => [...p, i]);
    if (i === r.bug && picked.length === 0) setScore((s) => s + 1);
  };
  const next = () => {
    if (round + 1 >= ROUNDS.length) {
      setRound(ROUNDS.length);
      if (score >= 3) onWin();
      return;
    }
    setRound(round + 1);
    setPicked([]);
  };

  if (round < 0)
    return (
      <div className="w-game">
        <p className="w-p">{g.intro}</p>
        <button className="w-btn" onClick={() => setRound(0)}>
          {g.start}
        </button>
      </div>
    );
  if (round >= ROUNDS.length)
    return (
      <div className="w-game w-game--end">
        <p className="w-game__big">{g.done}</p>
        <p className="w-p">
          {g.score}: {score} / {ROUNDS.length}
        </p>
        <button
          className="w-btn"
          onClick={() => {
            setScore(0);
            setPicked([]);
            setRound(0);
          }}
        >
          {g.again}
        </button>
      </div>
    );
  return (
    <div className="w-game">
      <p className="w-game__meta">
        {round + 1} / {ROUNDS.length} · {r.lang}
      </p>
      <p className="w-game__hint">{found ? g.right : picked.length ? g.wrong : g.tap}</p>
      <ol className="w-code">
        {r.lines.map((l, i) => {
          const state = picked.includes(i) ? (i === r.bug ? "ok" : "no") : undefined;
          return (
            <li key={i}>
              <button data-state={state} onClick={() => pick(i)} disabled={found}>
                <span aria-hidden>{i + 1}</span>
                <code>{l}</code>
              </button>
            </li>
          );
        })}
      </ol>
      {found && (
        <>
          <p className="w-game__why">{g.explain[round]}</p>
          <button className="w-btn" onClick={next}>
            {g.next}
          </button>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Guess the Stack: example snippets, answers tied to real projects    */
/* ------------------------------------------------------------------ */

const STACK: { answer: string; options: string[]; lines: string[] }[] = [
  {
    answer: "Flutter",
    options: ["Laravel", "Flutter", "Next.js", "MySQL"],
    lines: ["class Greeting extends StatelessWidget {", "  @override", "  Widget build(BuildContext context) {", "    return const Padding(padding: EdgeInsets.all(16), child: Text('Hi'));", "  }", "}"],
  },
  {
    answer: "Laravel",
    options: ["Next.js", "Firebase", "Laravel", "Flutter"],
    lines: ["Route::get('/rooms', function () {", "    return Room::where('available', true)", "        ->orderBy('price')", "        ->get();", "});"],
  },
  {
    answer: "Next.js",
    options: ["Next.js", "Laravel", "MySQL", "Firebase"],
    lines: ["export default async function Page() {", "  const res = await fetch(url, { next: { revalidate: 3600 } });", "  const repos = await res.json();", "  return <RepoList repos={repos} />;", "}"],
  },
  {
    answer: "Firebase",
    options: ["MySQL", "Flutter", "Laravel", "Firebase"],
    lines: ['import { addDoc, collection, serverTimestamp } from "firebase/firestore";', "", 'await addDoc(collection(db, "attendance"), {', "  uid: user.uid,", "  at: serverTimestamp(),", "});"],
  },
  {
    answer: "MySQL",
    options: ["Firebase", "MySQL", "Next.js", "Flutter"],
    lines: ["SELECT r.name, COUNT(*) AS bookings", "FROM bookings b", "JOIN rooms r ON r.id = b.room_id", "GROUP BY r.name", "ORDER BY bookings DESC;"],
  },
];

function StackGame() {
  const { t } = useApp();
  const g = t.world.lab.play;
  const s = t.world.lab.stack;
  const [round, setRound] = useState(-1);
  const [pick, setPick] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const r = STACK[round];
  const choose = (o: string) => {
    if (pick) return;
    setPick(o);
    if (o === r.answer) setScore((n) => n + 1);
  };
  const next = () => {
    setPick(null);
    setRound(round + 1);
  };
  const restart = () => {
    setScore(0);
    setPick(null);
    setRound(0);
  };

  if (round < 0)
    return (
      <div className="w-game">
        <p className="w-p">{s.intro}</p>
        <button className="w-btn" onClick={() => setRound(0)}>
          {g.start}
        </button>
      </div>
    );
  if (round >= STACK.length)
    return (
      <div className="w-game w-game--end">
        <p className="w-game__big">{g.done}</p>
        <p className="w-p">
          {score} / {STACK.length}
        </p>
        <button className="w-btn" onClick={restart}>
          {g.again}
        </button>
      </div>
    );
  const used = featuredProjects.filter((p) => p.stack.includes(r.answer)).map((p) => p.name);
  return (
    <div className="w-game">
      <p className="w-game__meta">
        {round + 1} / {STACK.length} · {s.q}
      </p>
      <pre className="w-snippet">
        <code>{r.lines.join("\n")}</code>
      </pre>
      <div className="w-choices">
        {r.options.map((o) => (
          <button key={o} onClick={() => choose(o)} disabled={!!pick} data-state={pick ? (o === r.answer ? "ok" : o === pick ? "no" : undefined) : undefined}>
            {o}
          </button>
        ))}
      </div>
      {pick && (
        <>
          <p className="w-game__why">
            <strong>{pick === r.answer ? s.right : `${s.wrong} ${r.answer}.`}</strong> {s.used}: {used.join(", ")}.
          </p>
          <button className="w-btn" onClick={next}>
            {g.next}
          </button>
        </>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Cyber incident (simulation)                                         */
/* ------------------------------------------------------------------ */

const LOG = [
  "[SIMULATION] no real system is involved",
  "ids     spike: 1,204 req/s from 3 sources (fictional)",
  "waf     blocked payload: ' OR 1=1 --",
  "auth    rotating session keys",
  "fw      rate limit: 60 req/min per client",
  "db      read replicas only, writes paused",
  "monitor traffic back to baseline",
];

function Incident({ onDone, onSecured, reduced }: { onDone: (completed: boolean) => void; onSecured: (s: boolean) => void; reduced: boolean }) {
  const { t } = useApp();
  const [step, setStep] = useState(0);
  const total = LOG.length + 2;

  useEffect(() => {
    if (step >= total) {
      const id = window.setTimeout(() => onDone(true), 1600);
      return () => window.clearTimeout(id);
    }
    const id = window.setTimeout(() => setStep((s) => s + 1), step === 0 ? 900 : reduced ? 450 : 750);
    return () => window.clearTimeout(id);
  }, [step, total, reduced, onDone]);

  const secured = step >= total - 1;
  useEffect(() => {
    onSecured(secured);
  }, [secured, onSecured]);
  return (
    <div className="w-inc" data-secured={secured} role="alertdialog" aria-label="Cyber incident simulation">
      <p className="w-inc__sim">SIMULATION</p>
      <div className="w-inc__box">
        <p className="w-inc__title">
          <ShieldAlert size={18} aria-hidden /> {secured ? "SYSTEM SECURED" : "CYBER INCIDENT · SYSTEM UNDER ATTACK"}
        </p>
        <ul className="w-inc__log">
          {LOG.slice(0, Math.max(0, step - 0)).map((l, i) => (
            <li key={i} className={i === 0 ? "w-inc__dim" : undefined}>
              {l}
            </li>
          ))}
        </ul>
        {step >= 3 && <div className="w-inc__shield" aria-hidden />}
      </div>
      <button className="w-inc__skip" onClick={() => onDone(false)}>
        {t.world.lab.skip}
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Code rain                                                           */
/* ------------------------------------------------------------------ */

function CodeRain({ onDone }: { onDone: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    const ctx = c?.getContext("2d");
    if (!c || !ctx) return;
    const w = (c.width = c.clientWidth);
    const h = (c.height = c.clientHeight);
    const size = 16;
    const cols = Math.ceil(w / size);
    const y = Array.from({ length: cols }, () => Math.random() * -40);
    const glyphs = "01{}[]<>/=;:$#&*+アカサタナハマヤラワ";
    let raf = 0;
    let last = 0;
    const end = performance.now() + 6000;
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (now - last < 45) return;
      last = now;
      ctx.fillStyle = "rgba(4, 12, 8, 0.18)";
      ctx.fillRect(0, 0, w, h);
      ctx.font = `${size}px monospace`;
      for (let i = 0; i < cols; i++) {
        ctx.fillStyle = Math.random() < 0.06 ? "#e8fff0" : "#3ddc84";
        ctx.fillText(glyphs[(Math.random() * glyphs.length) | 0], i * size, y[i] * size);
        if (y[i] * size > h && Math.random() > 0.97) y[i] = 0;
        y[i]++;
      }
      if (now > end) {
        cancelAnimationFrame(raf);
        onDone();
      }
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [onDone]);
  return <canvas ref={ref} className="w-rain" onClick={onDone} aria-hidden />;
}

/* ------------------------------------------------------------------ */
/* Developer mode overlay (inside the camera layer: static, no loops)   */
/* ------------------------------------------------------------------ */

export function DevOverlay() {
  return (
    <div className="w-dev" aria-hidden>
      <svg viewBox="0 0 100 100" preserveAspectRatio="none">
        {hotspots.map((h) => (
          <line key={h.id} x1={landmark.x} y1={landmark.y + 6} x2={h.x} y2={h.y} />
        ))}
      </svg>
      {hotspots.map((h) => (
        <span key={h.id} className="w-dev__box" style={{ left: `${h.x}%`, top: `${h.y}%` }}>
          <small>
            {"<"}
            {h.id} x={h.x} y={h.y} z={h.zoom}
            {" />"}
          </small>
        </span>
      ))}
    </div>
  );
}

function DevHud({ active, scene }: { active: DistrictId; scene: string }) {
  const [fps, setFps] = useState(0);
  const [vp, setVp] = useState("");
  useEffect(() => {
    let raf = 0;
    let frames = 0;
    let t0 = performance.now();
    const tick = (now: number) => {
      frames++;
      if (now - t0 >= 500) {
        setFps(Math.round((frames * 1000) / (now - t0)));
        setVp(`${innerWidth}×${innerHeight} @${Math.round(devicePixelRatio * 100) / 100}x`);
        frames = 0;
        t0 = now;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);
  return (
    <dl className="w-hud" aria-hidden>
      <dt>fps</dt>
      <dd>{fps}</dd>
      <dt>view</dt>
      <dd>{active}</dd>
      <dt>scene</dt>
      <dd>{scene}</dd>
      <dt>viewport</dt>
      <dd>{vp}</dd>
      <dt>render</dt>
      <dd>photo + WebGL sea + 2D canvas</dd>
      <dt>stack</dt>
      <dd>Next.js 16 · React 19 · three</dd>
    </dl>
  );
}

/* ------------------------------------------------------------------ */
/* Hub                                                                 */
/* ------------------------------------------------------------------ */

type Props = {
  onGo: (id: DistrictId) => void;
  active: DistrictId;
  scene: string;
  party: number;
  dev: boolean;
  setDev: (fn: (d: boolean) => boolean) => void;
  launchParty: () => void;
  reduced: boolean;
  onRoom?: (room: RoomId | null) => void;
};

export function Playground({ onGo, active, scene, party, dev, setDev, launchParty, reduced, onRoom }: Props) {
  const { t } = useApp();
  const l = t.world.lab;
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"menu" | "game" | "stack" | "ach">("menu");
  const [term, setTerm] = useState(false);
  const [incident, setIncident] = useState(false);
  const [rain, setRain] = useState(false);
  const [room, setRoom] = useState<RoomId | null>(null);
  const [secured, setSecured] = useState(false);
  const [deploying, setDeploying] = useState(false);
  const [portal, setPortal] = useState(0);
  const coolUntil = useRef(0);
  const busy = incident || rain || deploying;
  const [got, setGot] = useState<AchId[]>([]);
  const [toast, setToast] = useState<{ id: number; text: string } | null>(null);
  const visited = useRef(new Set<string>());
  const gotRef = useRef<AchId[]>([]);
  const box = useRef<HTMLDivElement>(null);
  const sheet = useRef<HTMLDivElement>(null);
  // Overlays render at the .world root: the scene viewport uses size containment,
  // which would otherwise trap position: fixed inside it.
  const [root, setRoot] = useState<Element | null>(null);
  const [at, setAt] = useState({ top: 0, right: 0 });
  useEffect(() => {
    setRoot(box.current?.closest(".world") ?? null);
  }, []);

  useEffect(() => {
    onRoom?.(room);
  }, [room, onRoom]);

  useEffect(() => {
    if (!portal) return;
    const id = window.setTimeout(() => setPortal(0), 1500);
    return () => window.clearTimeout(id);
  }, [portal]);

  useEffect(() => {
    gotRef.current = loadAch();
    setGot(gotRef.current);
  }, []);

  const unlock = useCallback(
    (id: AchId) => {
      if (gotRef.current.includes(id)) return;
      const next = [...gotRef.current, id];
      gotRef.current = next;
      setGot(next);
      try {
        localStorage.setItem(ACH_KEY, JSON.stringify(next));
      } catch {
        /* private mode: achievements last for this visit */
      }
      setToast({ id: Date.now(), text: `🏆 ${l.unlocked}: ${l.ach[id].name}` });
    },
    [l],
  );

  // World Explorer: every building opened at least once
  useEffect(() => {
    if (active === "home") return;
    visited.current.add(active);
    if (visited.current.size >= hotspots.length) unlock("explorer");
  }, [active, unlock]);

  useEffect(() => {
    if (party > 0) unlock("secret");
  }, [party, unlock]);

  useEffect(() => {
    if (!toast) return;
    const id = window.setTimeout(() => setToast(null), 4200);
    return () => window.clearTimeout(id);
  }, [toast]);

  const openTerm = useCallback(() => {
    setOpen(false);
    setTerm(true);
    unlock("hunter");
  }, [unlock]);

  // ` opens the terminal from anywhere (outside text fields)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "`" || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target instanceof Element && e.target.closest("input, textarea, [contenteditable]")) return;
      e.preventDefault();
      openTerm();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [openTerm]);

  // close the hub on outside tap / Escape
  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      const n = e.target as Node;
      if (!box.current?.contains(n) && !sheet.current?.contains(n)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  // world events never overlap, and a short cooldown follows each one
  const canStart = () => {
    if (busy || performance.now() < coolUntil.current) {
      setToast({ id: Date.now(), text: l.rooms.busy });
      return false;
    }
    return true;
  };
  const cool = () => {
    coolUntil.current = performance.now() + 4000;
  };
  const startIncident = () => {
    if (!canStart()) return;
    setOpen(false);
    setTerm(false);
    setSecured(false);
    setRoom("server"); // the camera walks into the server room
    setIncident(true);
  };
  const endIncident = useCallback(
    (completed: boolean) => {
      setIncident(false);
      setSecured(false);
      cool();
      if (completed) unlock("defender");
    },
    [unlock],
  );
  const endRain = useCallback(() => {
    setRain(false);
    cool();
  }, []);
  const onDeploy = useCallback((running: boolean) => {
    setDeploying(running);
    if (!running) cool();
  }, []);
  const enterRoom = (r: RoomId) => {
    setOpen(false);
    setTerm(false);
    setRoom(r);
  };

  const onAction = (a: Action) => {
    if (a.startsWith("room:")) enterRoom(a.slice(5) as RoomId);
    else if (a.startsWith("portal:")) {
      setTerm(false);
      setPortal(Date.now());
      window.setTimeout(() => enterRoom(a.slice(7) as RoomId), reduced ? 0 : 650);
    }
    else if (a === "matrix") {
      if (!canStart()) return;
      setTerm(false);
      if (!reduced) setRain(true);
    } else if (a === "incident") startIncident();
    else if (a === "game") {
      setTerm(false);
      setView("game");
      setOpen(true);
    } else if (a === "dev") setDev((d) => !d);
    else if (a === "party") {
      if (!canStart()) return;
      cool();
      setTerm(false);
      launchParty();
    }
  };

  return (
    <>
      <div className="w-lab" ref={box}>
        <button
          className="w-env__btn w-lab__btn"
          aria-expanded={open}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            setAt({ top: r.bottom + 8, right: innerWidth - r.right });
            setView("menu");
            setOpen((o) => !o);
          }}
        >
          <FlaskConical size={16} aria-hidden /> {l.open}
          {got.length > 0 && <em>{got.length}</em>}
        </button>
      </div>

      {open &&
        root &&
        createPortal(
          <div className="w-env__panel w-lab__panel" ref={sheet} role="group" aria-label={l.title} style={{ top: at.top, right: at.right }}>
            {view === "menu" && (
              <>
                <p className="w-env__label">{l.rooms.title}</p>
                <div className="w-lab__rooms">
                  {(
                    [
                      ["desk", Monitor],
                      ["server", Server],
                      ["rpl", GraduationCap],
                      ["ai", Cpu],
                    ] as const
                  ).map(([id, I]) => (
                    <button key={id} onClick={() => enterRoom(id)}>
                      <span style={{ backgroundImage: `url(/world/room-${id}-960.webp)` }} aria-hidden />
                      <I size={14} aria-hidden /> {l.rooms.names[id]}
                    </button>
                  ))}
                </div>
                <p className="w-env__label">{l.title}</p>
                <div className="w-lab__grid">
                  <button onClick={openTerm}>
                    <Terminal size={18} aria-hidden />
                    <strong>{l.terminal}</strong>
                    <small>{l.terminalHint}</small>
                  </button>
                  <button aria-pressed={dev} onClick={() => setDev((d) => !d)}>
                    <Grid3x3 size={18} aria-hidden />
                    <strong>{l.devmode}</strong>
                    <small>{dev ? "ON" : "OFF"}</small>
                  </button>
                  <button onClick={() => setView("game")}>
                    <Bug size={18} aria-hidden />
                    <strong>{l.game}</strong>
                    <small>4 × Code</small>
                  </button>
                  <button onClick={() => setView("stack")}>
                    <Blocks size={18} aria-hidden />
                    <strong>{l.stack.name}</strong>
                    <small>{l.stack.hint}</small>
                  </button>
                  <button className="w-lab__wide" onClick={startIncident}>
                    <ShieldAlert size={18} aria-hidden />
                    <strong>{l.incident}</strong>
                    <small>SIMULATION</small>
                  </button>
                  <button className="w-lab__wide" onClick={() => setView("ach")}>
                    <Trophy size={18} aria-hidden />
                    <strong>{l.achievements}</strong>
                    <small>
                      {got.length} / {ACH.length}
                    </small>
                  </button>
                </div>
                <p className="w-env__note">{l.note}</p>
              </>
            )}
            {view !== "menu" && (
              <button className="w-back" onClick={() => setView("menu")}>
                <span className="w-arr" aria-hidden>←</span> {l.title}
              </button>
            )}
            {view === "game" && (
              <>
                <p className="w-env__label">
                  <Code2 size={14} aria-hidden /> {l.game}
                </p>
                <BugGame onWin={() => unlock("debugger")} />
              </>
            )}
            {view === "stack" && (
              <>
                <p className="w-env__label">
                  <Blocks size={14} aria-hidden /> {l.stack.name}
                </p>
                <StackGame />
              </>
            )}
            {view === "ach" && (
              <ul className="w-ach">
                {ACH.map((id) => (
                  <li key={id} data-got={got.includes(id)}>
                    <Trophy size={18} aria-hidden />
                    <span>
                      <strong>{l.ach[id].name}</strong>
                      <small>{got.includes(id) ? l.ach[id].desc : `${l.locked} · ${l.ach[id].desc}`}</small>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>,
          root,
        )}

      {dev && <DevHud active={active} scene={scene} />}
      {toast && (
        <p className="w-toast w-toast--ach" key={toast.id} role="status">
          {toast.text}
        </p>
      )}
      {root &&
        createPortal(
          <>
            {room && (
              <RoomView
                room={room}
                setRoom={setRoom}
                onClose={() => setRoom(null)}
                mode={incident ? (secured ? "secured" : "alarm") : "idle"}
                reduced={reduced}
                onGo={(id) => {
                  setRoom(null);
                  onGo(id);
                }}
                onTerminal={openTerm}
                onIncident={startIncident}
                eventBusy={busy}
                setEvent={onDeploy}
              >
                {incident && <Incident onDone={endIncident} onSecured={setSecured} reduced={reduced} />}
              </RoomView>
            )}
            {term && <TerminalDialog onClose={() => setTerm(false)} onAction={onAction} />}
            {rain && <CodeRain onDone={endRain} />}
            {portal > 0 && <div className="w-portal" key={portal} aria-hidden />}
          </>,
          root,
        )}
    </>
  );
}
