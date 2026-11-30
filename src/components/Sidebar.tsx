"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { about, education, experience, principles, profile, projects, research } from "@/content/profile";
import { projectStatus } from "@/content/site";
import { useEditor } from "./EditorContext";
import Win from "./Win";

const T = ({ children }: { children: React.ReactNode }) => <span className="t">{children}</span>;

function Copy({ text }: { text: string }) {
  const [s, setS] = useState<"idle" | "ok" | "no">("idle");
  return (
    <button
      type="button"
      className="copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setS("ok");
        } catch {
          setS("no");
        }
        setTimeout(() => setS("idle"), 2000);
      }}
    >
      <span aria-live="polite">{s === "ok" ? "copied" : s === "no" ? "select it instead" : "copy"}</span>
    </button>
  );
}

function ProfileSource() {
  return (
    <div className="src">
      <h1>
        <T>{"<h1>"}</T>
        <span className="tx">{profile.name}</span>
        <T>{"</h1>"}</T>
      </h1>
      <p>
        <T>{"<p>"}</T>
        {profile.intro}
        <T>{"</p>"}</T>
      </p>
      {about.map((a) => (
        <p key={a}>
          <T>{"<p>"}</T>
          {a}
          <T>{"</p>"}</T>
        </p>
      ))}
      <h2>
        <T>{"<h2>"}</T>Experience<T>{"</h2>"}</T>
      </h2>
      <p>
        {experience.role}, {experience.org}, {experience.place} <T>{`(${experience.period})`}</T>
      </p>
      <ul>
        {experience.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <h2>
        <T>{"<h2>"}</T>Education<T>{"</h2>"}</T>
      </h2>
      <p>
        {education.degree}, {education.school} <T>{`(${education.period})`}</T>
        <br />
        CGPA {education.cgpa} / {education.cgpaScale}. Class XII {education.classXII}, Class X {education.classX}.
      </p>
      <h2>
        <T>{"<h2>"}</T>Research<T>{"</h2>"}</T>
      </h2>
      <p>
        {research.summary}{" "}
        <a href={research.reference.href} target="_blank" rel="noopener noreferrer">
          {research.reference.label}
        </a>
      </p>
      <h2>
        <T>{"<h2>"}</T>How I work<T>{"</h2>"}</T>
      </h2>
      <ul>
        {principles.map((p) => (
          <li key={p.title}>
            <strong>{p.title}.</strong> {p.text}
          </li>
        ))}
      </ul>
    </div>
  );
}

function ContactSource() {
  return (
    <div className="src">
      <p>
        <T>{"<p>"}</T>
        {profile.availability}. Email is the fastest way to reach me.
        <T>{"</p>"}</T>
      </p>
      <address>
        <T>{"<a href=\"mailto:\">"}</T>
        <a href={`mailto:${profile.email}`}>{profile.email}</a>
        <T>{"</a>"}</T>
        <Copy text={profile.email} />
      </address>
      <p>
        <T>{"<a>"}</T>
        <a href={profile.github} target="_blank" rel="noopener noreferrer">
          GitHub: Rahulupadhyay02
        </a>
        <T>{"</a>"}</T>
        <br />
        <T>{"<a>"}</T>
        <a href={profile.linkedin} target="_blank" rel="noopener noreferrer">
          LinkedIn: rahul-upadhyay02
        </a>
        <T>{"</a>"}</T>
      </p>
      <h2>
        <T>{"<h2>"}</T>Résumés<T>{"</h2>"}</T>
      </h2>
      <ul>
        {profile.resumes.map((r) => (
          <li key={r.href}>
            <a href={r.href} download>
              {r.label}
            </a>{" "}
            <T>(PDF)</T>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function Sidebar() {
  const { infoOpen, infoTab, setInfoTab, closeInfo, previewId } = useEditor();
  const closeRef = useRef<HTMLButtonElement>(null);
  const [winW, setWinW] = useState(368);
  useEffect(() => {
    const fit = () => setWinW(Math.max(240, Math.min(368, window.innerWidth - 32)));
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, []);
  const project = projects.find((p) => p.id === previewId) ?? projects[0];

  useEffect(() => {
    if (!infoOpen) return;
    const on = (e: KeyboardEvent) => e.key === "Escape" && closeInfo();
    window.addEventListener("keydown", on);
    const t = setTimeout(() => closeRef.current?.focus(), 420);
    return () => {
      window.removeEventListener("keydown", on);
      clearTimeout(t);
    };
  }, [infoOpen, closeInfo]);

  return (
    <aside className="info" aria-label="Profile and contact" inert={!infoOpen}>
      <div className="bar" style={{ width: "100%" }}>
        <div className="tabs" role="tablist" aria-label="Sidebar">
          {(["profile", "contact"] as const).map((t) => (
            <button key={t} type="button" role="tab" id={`tab-${t}`} aria-selected={infoTab === t} aria-controls="info-panel" className="tab" onClick={() => setInfoTab(t)}>
              {t === "profile" ? "Profile" : "Contact"}
            </button>
          ))}
        </div>
        <div className="bar-buttons">
          <button ref={closeRef} type="button" className="bar-btn" aria-label="Close sidebar" onClick={closeInfo}>
            <X aria-hidden="true" />
          </button>
        </div>
      </div>

      <div className="info-top">
        <div className="info-scroll" id="info-panel" role="tabpanel" aria-labelledby={`tab-${infoTab}`}>
          <span className="info-mark" aria-hidden="true" style={{ bottom: -6 }}>
            {infoTab === "profile" ? "Profile" : "Contact"}
          </span>
          <div className="info-body">
            <div className="notice">
              <span aria-hidden="true">!</span>
              <span>
                {infoTab === "profile" ? "profile.html is read-only. " : "contact.html is read-only. "}
                <button type="button" onClick={() => setInfoTab(infoTab === "profile" ? "contact" : "profile")}>
                  {infoTab === "profile" ? "Open contact" : "Open profile"}
                </button>
              </span>
            </div>
            {infoTab === "profile" ? <ProfileSource /> : <ContactSource />}
          </div>
        </div>
      </div>

      <section className="info-preview" aria-label="Project preview">
        <div className="bar-mini">
          <span className="tab" style={{ color: "var(--color-sodium)" }}>
            preview-{project.id}.js
          </span>
        </div>
        <div className="info-preview-body">
          <Win projectId={project.id} width={winW} on decorative style={{ position: "relative" }} />
          <dl>
            <dt>{project.kind}</dt>
            <dd>
              <Link href={`/project/${project.id}`} onClick={closeInfo}>
                {project.name}
              </Link>
              <br />
              {project.teaser}
            </dd>
            <dt>Status</dt>
            <dd>{projectStatus(project)}</dd>
          </dl>
        </div>
      </section>
    </aside>
  );
}
