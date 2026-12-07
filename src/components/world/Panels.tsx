"use client";

import { useState } from "react";
import { ArrowUpRight, Download } from "lucide-react";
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

export function HomePanel({ go }: { go: Go }) {
  const t = useT();
  return (
    <>
      <p className="w-kicker">{t.hero.greeting}</p>
      <h1 className="w-h w-h--xl">{profile.shortName}</h1>
      <p className="w-lead">{t.hero.role}</p>
      <p className="w-p">{t.hero.subheadline}</p>
      <p className="w-status">{t.availability}</p>
      <dl className="w-facts">
        <dt>{t.about.labels.based}</dt>
        <dd>{profile.location}</dd>
        <dt>{t.about.labels.focus}</dt>
        <dd>Next.js · Laravel · Flutter</dd>
      </dl>
      <div className="w-actions">
        <button className="w-btn" onClick={() => go("work")}>
          {t.hero.viewProjects}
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
      <p className="w-kicker">{t.nav.about}</p>
      <h2 className="w-h">{t.about.headline}</h2>
      <p className="w-lead">{t.about.standfirst}</p>
      {t.about.body.map((p) => (
        <p className="w-p" key={p.slice(0, 24)}>
          {p}
        </p>
      ))}
      <dl className="w-facts">
        <dt>{t.about.labels.role}</dt>
        <dd>{t.hero.role}</dd>
        <dt>{t.about.labels.experience}</dt>
        <dd>{t.about.experienceValue}</dd>
        <dt>{t.journey.education}</dt>
        <dd>
          {education[0].school} · {education[0].period}
        </dd>
      </dl>
    </>
  );
}

export function SkillsPanel() {
  const t = useT();
  return (
    <>
      <p className="w-kicker">{t.skills.kicker}</p>
      <h2 className="w-h">
        {t.skills.headingPre} {t.skills.headingEm}
      </h2>
      {skillGroups.map((g, i) => (
        <div className="w-group" key={g.label}>
          <h3>{t.skills.categories[i] ?? g.label}</h3>
          <div className="w-row">
            {g.items.map((s) => (
              <span className="w-chip" key={s.name}>
                {s.name}
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="w-group">
        <h3>{t.world.tools}</h3>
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

export function WorkPanel() {
  const t = useT();
  const [open, setOpen] = useState<number | null>(null);

  if (open !== null) {
    const p = featuredProjects[open];
    return (
      <>
        <button className="w-back" onClick={() => setOpen(null)}>
          ← {t.world.back}
        </button>
        {p.image && (
          // Pre-sized WebP covers in /public/covers; no optimiser needed.
          // eslint-disable-next-line @next/next/no-img-element
          <img className="w-cover" src={p.image} alt="" width={1000} height={500} loading="lazy" decoding="async" />
        )}
        <p className="w-kicker">
          {t.work.categories[open] ?? p.category} · {p.year}
        </p>
        <h2 className="w-h">{p.name}</h2>
        <p className="w-p">{t.work.summaries[open] ?? p.summary}</p>
        <p className="w-impact">
          <strong>{t.work.impact}</strong>
          {t.work.impacts[open] ?? p.impact}
        </p>
        <div className="w-row">
          {p.stack.map((s) => (
            <span className="w-chip" key={s}>
              {s}
            </span>
          ))}
        </div>
        <div className="w-actions">
          <a className="w-btn" href={p.github} target="_blank" rel="noopener noreferrer">
            {t.world.repo} <ArrowUpRight size={16} aria-hidden />
          </a>
          {p.demo && (
            <a className="w-btn w-btn--ghost" href={p.demo} target="_blank" rel="noopener noreferrer">
              {t.work.liveDemo}
            </a>
          )}
        </div>
      </>
    );
  }

  return (
    <>
      <p className="w-kicker">{t.work.kicker}</p>
      <h2 className="w-h">
        {t.work.headingPre} {t.work.headingEm}
      </h2>
      <ul className="w-list">
        {featuredProjects.map((p, i) => (
          <li key={p.name}>
            <button className="w-proj" onClick={() => setOpen(i)}>
              <strong>{p.name}</strong>
              <span>{t.work.categories[i] ?? p.category}</span>
              <em>{p.year}</em>
            </button>
          </li>
        ))}
      </ul>
    </>
  );
}

export function JourneyPanel() {
  const t = useT();
  const [tab, setTab] = useState<"exp" | "edu" | "cert">("exp");
  const tabs = [
    ["exp", t.world.experience],
    ["edu", t.journey.education],
    ["cert", t.journey.certifications],
  ] as const;

  return (
    <>
      <p className="w-kicker">{t.journey.kicker}</p>
      <h2 className="w-h">
        {t.journey.headingPre} {t.journey.headingEm}
      </h2>
      <div className="w-tabs" role="tablist">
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

      {tab === "exp" && (
        <ol className="w-timeline">
          {experience.map((e, i) => (
            <li key={e.company}>
              <small>{e.period}</small>
              <strong>{t.exp[i]?.role ?? e.role}</strong>
              <small>{e.company}</small>
              <p>{t.exp[i]?.description ?? e.description}</p>
            </li>
          ))}
        </ol>
      )}

      {tab === "edu" && (
        <ol className="w-timeline">
          {education.map((e) => (
            <li key={e.school}>
              <small>{e.period}</small>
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
        <div>
          {certifications.map((c, i) => {
            const body = (
              <>
                <strong>{c.title}</strong>
                <span>
                  {c.issuer} · {c.year} · {t.journey.grades[i] ?? c.grade}
                </span>
              </>
            );
            return c.link ? (
              <a className="w-cert" key={c.title} href={c.link} target="_blank" rel="noopener noreferrer">
                {body}
              </a>
            ) : (
              <div className="w-cert" key={c.title}>
                {body}
              </div>
            );
          })}
        </div>
      )}
    </>
  );
}

export function ContactPanel() {
  const t = useT();
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked: the mailto link below still works */
    }
  };

  return (
    <>
      <p className="w-kicker">{t.contact.kicker}</p>
      <h2 className="w-h">
        {t.contact.headingPre} {t.contact.headingEm}
      </h2>
      <p className="w-status">{t.contact.available}</p>
      <p className="w-p">{t.contact.paragraph}</p>
      <div className="w-contact">
        <button onClick={copy}>
          <span>
            <small>Email</small>
            <br />
            {profile.email}
          </span>
          <small aria-live="polite">{copied ? t.contact.copied : t.contact.copy}</small>
        </button>
        <a href={profile.social.github} target="_blank" rel="noopener noreferrer">
          <span>GitHub</span>
          <ArrowUpRight size={16} aria-hidden />
        </a>
        <a href={profile.social.linkedin} target="_blank" rel="noopener noreferrer">
          <span>LinkedIn</span>
          <ArrowUpRight size={16} aria-hidden />
        </a>
        <a href={profile.cv} download>
          <span>{t.hero.downloadResume}</span>
          <Download size={16} aria-hidden />
        </a>
      </div>
    </>
  );
}
