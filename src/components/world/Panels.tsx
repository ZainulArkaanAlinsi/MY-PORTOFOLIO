"use client";

import { useEffect, useRef, useState } from "react";
import {
  Award,
  ArrowUpRight,
  Briefcase,
  Check,
  Code2,
  Copy,
  Database,
  Download,
  Layers,
  Mail,
  MapPin,
  Smartphone,
  Sparkles,
  Wrench,
} from "lucide-react";
import { SiGithub, SiLinkedin } from "./brand-icons";
import { SchoolStory } from "./SchoolStory";
import {
  certifications,
  education,
  experience,
  featuredProjects,
  profile,
  skillGroups,
  tools,
} from "@/data/portfolio";
import { useT } from "@/i18n/provider";
import type { DistrictId } from "@/data/world";

type Go = (id: DistrictId) => void;

const GROUP_ICON = [Code2, Database, Smartphone, Layers, Wrench] as const;

/** Section heading: icon badge + kicker + title. */
function Head({ icon: Icon, kicker, children }: { icon: typeof Code2; kicker: string; children: React.ReactNode }) {
  return (
    <header className="w-head">
      <span className="w-badge" aria-hidden>
        <Icon size={20} />
      </span>
      <div>
        <p className="w-kicker">{kicker}</p>
        <h2 className="w-h">{children}</h2>
      </div>
    </header>
  );
}

export function HomePanel({ go }: { go: Go }) {
  const t = useT();
  return (
    <>
      <div className="w-hero">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="w-avatar" src={profile.avatar} alt="" width={64} height={64} decoding="async" />
        <div>
          <p className="w-kicker">{t.hero.greeting}</p>
          <h1 className="w-h w-h--xl">{profile.shortName}</h1>
        </div>
      </div>
      <p className="w-lead">{t.hero.role}</p>
      <p className="w-p">{t.hero.subheadline}</p>
      <p className="w-status">{t.availability}</p>
      <dl className="w-facts">
        <dt>
          <MapPin size={14} aria-hidden /> {t.about.labels.based}
        </dt>
        <dd>{profile.location}</dd>
        <dt>
          <Sparkles size={14} aria-hidden /> {t.about.labels.focus}
        </dt>
        <dd>Next.js · Laravel · Flutter</dd>
      </dl>
      <div className="w-actions">
        <button className="w-btn" onClick={() => go("work")}>
          {t.hero.viewProjects} <ArrowUpRight size={16} aria-hidden />
        </button>
        <button className="w-btn w-btn--ghost" onClick={() => go("contact")}>
          {t.hero.contactMe}
        </button>
      </div>
    </>
  );
}

export function AboutPanel() {
  const t = useT();
  return (
    <>
      <Head icon={Sparkles} kicker={t.nav.about}>
        {t.about.headline}
      </Head>
      <blockquote className="w-quote">{t.about.standfirst}</blockquote>
      {t.about.body.map((p) => (
        <p className="w-p" key={p.slice(0, 24)}>
          {p}
        </p>
      ))}
      <dl className="w-cards">
        <div>
          <dt>{t.about.labels.role}</dt>
          <dd>{t.hero.role}</dd>
        </div>
        <div>
          <dt>{t.about.labels.experience}</dt>
          <dd>{t.about.experienceValue}</dd>
        </div>
        <div className="w-cards__wide">
          <dt>{t.journey.education}</dt>
          <dd>
            {education[0].school} · {education[0].period}
          </dd>
        </div>
      </dl>
    </>
  );
}

export function SkillsPanel() {
  const t = useT();
  return (
    <>
      <Head icon={Code2} kicker={t.skills.kicker}>
        {t.skills.headingPre} {t.skills.headingEm}
      </Head>
      <div className="w-skillgrid">
        {skillGroups.map((g, i) => {
          const Icon = GROUP_ICON[i % GROUP_ICON.length];
          return (
            <section className="w-skill" key={g.label} style={{ "--i": i } as React.CSSProperties}>
              <h3>
                <span className="w-skill__ico" aria-hidden>
                  <Icon size={16} />
                </span>
                {t.skills.categories[i] ?? g.label}
              </h3>
              <ul>
                {g.items.map((s) => {
                  const used = usedIn(s.name);
                  return (
                    <li key={s.name} title={used.length ? `${t.world.cs.usedIn}: ${used.map((p) => p.name).join(", ")}` : undefined}>
                      <span>{s.name}</span>
                      {/* a count only where it says something: one project reads weaker than none */}
                      {used.length > 1 && (
                        <small>
                          {used.length} {t.world.cs.projects}
                        </small>
                      )}
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
      </div>
      <div className="w-group">
        <h3 className="w-sub">{t.world.tools}</h3>
        <div className="w-row">
          {tools.map((n) => (
            <span className="w-chip w-chip--accent" key={n}>
              {n}
            </span>
          ))}
        </div>
      </div>
    </>
  );
}

/** Projects whose stack lists this technology: the proof behind a skill. */
function usedIn(skill: string) {
  const k = skill.toLowerCase().replace(/s$/, "");
  return featuredProjects.filter((p) => p.stack.some((s) => s.toLowerCase().replace(/s$/, "") === k));
}

function CaseStudy({ i, go }: { i: number; go: (i: number | null) => void }) {
  const t = useT();
  const p = featuredProjects[i];
  const n = featuredProjects.length;
  const next = (i + 1) % n;
  // Problem and features only where the project's README documents them.
  const cs = t.world.cs.cases[i];
  return (
    <article className="w-case" key={i}>
      <button className="w-back" onClick={() => go(null)}>
        <span className="w-arr" aria-hidden>←</span> {t.world.back}
      </button>
      {p.image && (
        // Pre-sized WebP covers in /public/covers; no optimiser needed.
        // The cover opens the project itself: the live demo, else the repo.
        <a href={p.demo ?? p.github} target="_blank" rel="noopener noreferrer" style={{ display: "block" }} aria-label={`${p.name}, ${p.demo ? t.work.liveDemo : t.world.repo}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="w-cover" src={p.image} alt={p.name} width={1000} height={500} decoding="async" />
        </a>
      )}
      <p className="w-kicker">
        {String(i + 1).padStart(2, "0")} / {String(n).padStart(2, "0")} · {p.year}
      </p>
      <h2 className="w-h">{p.name}</h2>
      <dl className="w-case__meta">
        <div>
          <dt>{t.world.cs.role}</dt>
          <dd>{t.work.categories[i] ?? p.category}</dd>
        </div>
      </dl>
      {cs?.problem && (
        <section className="w-case__sec">
          <h3 className="w-sub">{t.world.cs.problem}</h3>
          <p className="w-p">{cs.problem}</p>
        </section>
      )}
      <section className="w-case__sec">
        <h3 className="w-sub">{t.world.cs.overview}</h3>
        <p className="w-p">{t.work.summaries[i] ?? p.summary}</p>
      </section>
      {cs && (
        <section className="w-case__sec">
          <h3 className="w-sub">{t.world.cs.features}</h3>
          <ul className="w-case__list">
            {cs.features.map((f) => (
              <li key={f}>
                <Check size={14} aria-hidden />
                {f}
              </li>
            ))}
          </ul>
        </section>
      )}
      <section className="w-case__sec w-case__sec--out">
        <h3 className="w-sub">{t.world.cs.outcome}</h3>
        <p className="w-p">{t.work.impacts[i] ?? p.impact}</p>
      </section>
      <section className="w-case__sec">
        <h3 className="w-sub">{t.world.cs.built}</h3>
        <div className="w-row">
          {p.stack.map((s) => (
            <span className="w-chip" key={s}>
              {s}
            </span>
          ))}
        </div>
      </section>
      <div className="w-actions">
        <a className="w-btn" href={p.github} target="_blank" rel="noopener noreferrer">
          <SiGithub size={16} /> {t.world.repo} <ArrowUpRight size={16} aria-hidden />
        </a>
        {cs?.apk && (
          <a className="w-btn w-btn--ghost" href={cs.apk} rel="noopener noreferrer">
            <Download size={16} aria-hidden /> {t.world.cs.apk}
          </a>
        )}
        {p.demo && (
          <a className="w-btn w-btn--ghost" href={p.demo} target="_blank" rel="noopener noreferrer">
            {t.work.liveDemo} <ArrowUpRight size={16} aria-hidden />
          </a>
        )}
      </div>
      <nav className="w-case__nav" aria-label={t.work.kicker}>
        <button onClick={() => go((i - 1 + n) % n)}>
          <small>{t.world.cs.prev}</small>
          {featuredProjects[(i - 1 + n) % n].name}
        </button>
        <button onClick={() => go(next)}>
          <small>{t.world.cs.next}</small>
          {featuredProjects[next].name}
        </button>
      </nav>
    </article>
  );
}

export function WorkPanel() {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);
  const top = useRef<HTMLDivElement>(null);
  const show = (i: number | null) => {
    setOpen(i);
    // The panel scrolls; start each case study at its cover.
    top.current?.closest(".w-sections")?.scrollTo({ top: 0 });
  };

  if (open !== null) {
    return (
      <div ref={top}>
        <CaseStudy i={open} go={show} />
      </div>
    );
  }

  const [lead, ...rest] = featuredProjects;
  return (
    <div ref={top}>
      <Head icon={Layers} kicker={t.work.kicker}>
        {t.work.headingPre} {t.work.headingEm}
      </Head>
      <button className="w-feat" onClick={() => show(0)}>
        {lead.image && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={lead.image} alt="" width={1000} height={500} decoding="async" />
        )}
        <span className="w-feat__body">
          <span className="w-feat__tag">{t.world.cs.featured}</span>
          <strong>{lead.name}</strong>
          <span className="w-feat__cat">
            {t.work.categories[0] ?? lead.category} · {lead.year}
          </span>
          <span className="w-feat__stack">{lead.stack.join(" · ")}</span>
        </span>
        <ArrowUpRight className="w-feat__go" size={18} aria-hidden />
      </button>

      <h3 className="w-sub">{t.world.cs.more}</h3>
      <ul className="w-grid">
        {rest.map((p, k) => {
          const i = k + 1;
          return (
            <li key={p.name} style={{ "--i": k } as React.CSSProperties}>
              <button className="w-card" onClick={() => show(i)}>
                {p.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={p.image} alt="" width={400} height={200} loading="lazy" decoding="async" />
                ) : (
                  <span className="w-card__ph" aria-hidden>
                    <Layers size={20} />
                  </span>
                )}
                <span className="w-card__stack" aria-hidden>
                  {p.stack.slice(0, 3).map((s, j) => (
                    <em key={s} style={{ "--j": j } as React.CSSProperties}>
                      {s}
                    </em>
                  ))}
                </span>
                <strong>{p.name}</strong>
                <span>
                  {t.work.categories[i] ?? p.category} · {p.year}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <a className="w-archive" href={`${profile.social.github}?tab=repositories`} target="_blank" rel="noopener noreferrer">
        <SiGithub size={18} />
        {t.world.cs.archive}
        <ArrowUpRight size={14} aria-hidden />
      </a>
    </div>
  );
}

export function JourneyPanel() {
  const t = useT();
  const [tab, setTab] = useState<"school" | "exp" | "edu" | "cert">("school");
  const tabs = [
    ["school", t.world.school.tab],
    ["exp", t.world.experience],
    ["edu", t.journey.education],
    ["cert", t.journey.certifications],
  ] as const;

  return (
    <>
      <Head icon={Briefcase} kicker={t.journey.kicker}>
        {t.journey.headingPre} {t.journey.headingEm}
      </Head>
      <div className="w-tabs" role="tablist" aria-label={t.journey.kicker}>
        {tabs.map(([id, label]) => (
          <button
            key={id}
            role="tab"
            className="w-tab"
            aria-selected={tab === id}
            onClick={() => setTab(id)}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "school" && <SchoolStory />}

      {tab === "exp" && (
        <ol className="w-timeline">
          {experience.map((e, i) => (
            <li key={e.company} style={{ "--i": i } as React.CSSProperties}>
              <small className="w-when">{e.period}</small>
              <strong>{t.exp[i]?.role ?? e.role}</strong>
              <small>{e.company}</small>
              <p>{t.exp[i]?.description ?? e.description}</p>
              <div className="w-row">
                {e.tags.map((g) => (
                  <span className="w-chip" key={g}>
                    {g}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}

      {tab === "edu" && (
        <ol className="w-timeline">
          {education.map((e) => (
            <li key={e.school}>
              <small className="w-when">{e.period}</small>
              <strong>{e.school}</strong>
              <small>{t.edu.program}</small>
              <p>{t.edu.description}</p>
              <div className="w-row">
                {t.journey.eduFocus.map((f) => (
                  <span className="w-chip" key={f}>
                    {f}
                  </span>
                ))}
              </div>
            </li>
          ))}
        </ol>
      )}

      {tab === "cert" && (
        <>
          <ul className="w-gallery" aria-label={t.world.cs.gallery}>
            {certifications.map((c, i) =>
              c.image ? (
                <li key={c.title}>
                  <a href={c.link} target="_blank" rel="noopener noreferrer" aria-label={`${c.title}, ${t.world.cs.open}`}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.image} alt="" width={320} height={226} loading="lazy" decoding="async" />
                    <strong>{c.title}</strong>
                    <span>
                      {c.issuer} · {c.year}
                    </span>
                    <em>{t.journey.grades[i] ?? c.grade}</em>
                  </a>
                </li>
              ) : null,
            )}
          </ul>
          <div className="w-certs">
            {certifications.map((c, i) =>
              c.image ? null : (
                <a className="w-cert" key={c.title} href={c.link} target="_blank" rel="noopener noreferrer">
                  <span className="w-cert__ico" aria-hidden>
                    <Award size={18} />
                  </span>
                  <span className="w-cert__txt">
                    <strong>{c.title}</strong>
                    <span>
                      {c.issuer} · {c.year}
                    </span>
                  </span>
                  <em>{t.journey.grades[i] ?? c.grade}</em>
                </a>
              ),
            )}
          </div>
        </>
      )}
    </>
  );
}

export function ContactPanel() {
  const t = useT();
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(0);
  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto link below still works */
    }
  };

  return (
    <>
      <Head icon={Mail} kicker={t.contact.kicker}>
        {t.contact.headingPre} {t.contact.headingEm}
      </Head>
      <p className="w-status">{t.contact.available}</p>
      <p className="w-p">{t.contact.paragraph}</p>
      <button className="w-mail" onClick={copy}>
        <span className="w-mail__ico" aria-hidden>
          <Mail size={20} />
        </span>
        <span className="w-mail__txt">
          <small>Email</small>
          {profile.email}
        </span>
        <span className="w-mail__act" aria-live="polite">
          {copied ? <Check size={14} aria-hidden /> : <Copy size={14} aria-hidden />}
          {copied ? t.contact.copied : t.contact.copy}
        </span>
      </button>
      <div className="w-tiles">
        <a href={profile.social.github} target="_blank" rel="noopener noreferrer">
          <SiGithub size={22} />
          <span>GitHub</span>
          <ArrowUpRight size={14} aria-hidden />
        </a>
        <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer">
          <SiLinkedin size={22} />
          <span>LinkedIn</span>
          <ArrowUpRight size={14} aria-hidden />
        </a>
        <a className="w-tiles__wide" href={profile.cv} download>
          <Download size={22} aria-hidden />
          <span>{t.hero.downloadResume}</span>
          <ArrowUpRight size={14} aria-hidden />
        </a>
      </div>
    </>
  );
}
