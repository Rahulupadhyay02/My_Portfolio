import Link from "next/link";
import { about, education, experience, profile, projects, skills, type Project } from "@/content/profile";
import { moreWork } from "@/content/site";
import type { GitHubSummary } from "@/lib/pageModel";

/**
 * The page itself is drawn as characters, so this is the same content as real
 * HTML for screen readers, search engines and anyone without JavaScript.
 */
export function SeoHome({ gh }: { gh: GitHubSummary | null }) {
  return (
    <div className="sr-only">
      <h1>{profile.name}: AI/ML engineer and software developer</h1>
      <p>{profile.intro}</p>
      {about.map((a) => (
        <p key={a}>{a}</p>
      ))}
      <p>{profile.availability}.</p>
      <nav aria-label="Résumés and profiles">
        <ul>
          {profile.resumes.map((r) => (
            <li key={r.href}>
              <a href={r.href} download tabIndex={-1}>
                {r.label} (PDF)
              </a>
            </li>
          ))}
          <li>
            <a href={profile.github} tabIndex={-1}>GitHub</a>
          </li>
          <li>
            <a href={profile.linkedin} tabIndex={-1}>LinkedIn</a>
          </li>
          <li>
            <a href={`mailto:${profile.email}`} tabIndex={-1}>{profile.email}</a>
          </li>
        </ul>
      </nav>
      <h2>Skills</h2>
      {skills.map((g) => (
        <section key={g.folder}>
          <h3>{g.name}</h3>
          <ul>
            {g.items.map((i) => (
              <li key={i.label}>{i.label}</li>
            ))}
          </ul>
        </section>
      ))}
      <h2>Projects</h2>
      <ul>
        {projects.map((p) => (
          <li key={p.id}>
            <Link href={`/project/${p.id}`} tabIndex={-1}>{p.name}</Link>: {p.summary}
          </li>
        ))}
      </ul>
      <h3>Also built</h3>
      <ul>
        {moreWork.map((w) => (
          <li key={w.name}>
            <a href={w.href} tabIndex={-1}>{w.name}</a> ({w.type}; {w.stack})
          </li>
        ))}
      </ul>
      <h2>Experience and education</h2>
      <p>
        {experience.role}, {experience.org}, {experience.place} ({experience.period}).
      </p>
      <ul>
        {experience.points.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <p>
        {education.degree}, {education.school} ({education.period}). CGPA {education.cgpa} / {education.cgpaScale}. Class XII {education.classXII}, Class X {education.classX}.
      </p>
      {gh && (
        <>
          <h2>GitHub</h2>
          <p>
            {gh.user}: {gh.publicRepos} public repositories.
          </p>
          <ul>
            {gh.repos.slice(0, 6).map((r) => (
              <li key={r.name}>
                <a href={r.url} tabIndex={-1}>{r.name}</a>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

export function SeoProject({ p }: { p: Project }) {
  return (
    <div className="sr-only">
      <h1>
        {p.name}: {p.kind}
      </h1>
      <p>{p.summary}</p>
      <h2>The problem</h2>
      <p>{p.problem}</p>
      <h2>How it works</h2>
      <ul>
        {p.approach.map((a) => (
          <li key={a}>{a}</li>
        ))}
      </ul>
      <h2>Technical notes</h2>
      <dl>
        {p.notes.map((n) => (
          <div key={n.term}>
            <dt>{n.term}</dt>
            <dd>{n.detail}</dd>
          </div>
        ))}
      </dl>
      <h2>Result</h2>
      <p>{p.outcome}</p>
      {p.metrics && (
        <ul>
          {p.metrics.map((m) => (
            <li key={m.label}>
              {m.value}: {m.label}
            </li>
          ))}
        </ul>
      )}
      <p>Stack: {p.stack.join(", ")}.</p>
      <ul>
        {p.links.map((l) => (
          <li key={l.href}>
            <a href={l.href} tabIndex={-1}>{l.label}</a>
          </li>
        ))}
      </ul>
      {p.linkNote && <p>{p.linkNote}</p>}
      <Link href="/" tabIndex={-1}>All projects</Link>
    </div>
  );
}
