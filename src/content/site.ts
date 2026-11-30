/**
 * Copy for the ASCII page, derived from `profile.ts` so facts live in one place.
 * Lines are broken by hand because they are set as large type, one line at a time.
 */
import { education, experience, otherWork, profile, projects, research, type Project } from "./profile";

export const home = {
  tab: "rahul-kumar.js",
  title: ["AI/ML engineer &", "software developer"],
  subtitle: ["Rahul", "Kumar"],
  intro: ["I build AI systems", "that show their work:", "computer vision, LLM", "apps and the software", "around them."],
  introButton: "→ View profile",
  skillsHeading: "Skills",
  projectsHeading: "Projects",
  experienceHeading: "Résumé",
  githubHeading: "GitHub",
  contactTop: ["Open to internships", "and placements in", "AI/ML and software", "engineering."],
  contactBottom: ["Studying Computer Science", "at BML Munjal University,", "class of 2027."],
  contactButton: "→ Get in touch",
};

const shortType: Record<string, string> = {
  hiresense: "AI hiring platform",
  foodguard: "Image forensics model",
  claims: "Claims risk platform",
  edurag: "RAG course assistant",
  stylewriter: "LoRA fine-tuning",
  itmon: "Dashboard + Windows agent",
};

export function projectStatus(p: Project): string {
  const live = p.links.find((l) => /live/i.test(l.label));
  if (live) return "Live demo + code";
  if (p.links.length) return "Code on GitHub";
  return "Code not public yet";
}

export function projectRow(p: Project) {
  return {
    id: p.id,
    name: p.name,
    type: shortType[p.id] ?? p.kind,
    stack: p.stack.slice(0, 3).join(", "),
    status: projectStatus(p),
  };
}

export const projectRows = projects.map(projectRow);

/** Smaller pieces of work that link straight to their repositories. */
export const moreWork = [
  ...otherWork.map((w) => ({ name: w.name, type: w.name === "WhereIsMySamaan" ? "Android app" : /Education/.test(w.name) ? "Data analysis + ML" : "Multi-agent workflow", stack: w.stack, href: w.href })),
  { name: "Top 1% Highly Cited Papers", type: "Research analytics", stack: "Scopus data, 1947–2024", href: research.repo },
];

export const experienceRows = [
  { role: experience.role.replace(", infrastructure management and automation", ""), org: `${experience.org}, ${experience.place}`, period: experience.period, detail: "Monitoring dashboard + C# Windows agent" },
  { role: education.degree.replace("B.Tech in ", "B.Tech, "), org: education.school, period: education.period, detail: `CGPA ${education.cgpa} / ${education.cgpaScale}` },
  { role: "School", org: "Class XII and Class X", period: "—", detail: `${education.classXII} and ${education.classX}` },
];

export const nextProject = (id: string) => {
  const i = projects.findIndex((p) => p.id === id);
  return projects[(i + 1) % projects.length];
};

export const siteTitle = `${profile.name}: AI/ML Engineer | Software Developer`;
