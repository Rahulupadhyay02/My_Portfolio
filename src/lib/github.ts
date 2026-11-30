import { cacheLife } from "next/cache";
import { profile } from "@/content/profile";

export type Repo = {
  name: string;
  description: string | null;
  language: string | null;
  stars: number;
  url: string;
  homepage: string | null;
  pushedAt: string;
};

export type ContributionDay = { date: string; count: number };

export type GitHubData = {
  source: "live" | "snapshot";
  fetchedAt: string;
  publicRepos: number;
  repos: Repo[];
  /** Only available when GITHUB_TOKEN is set (GraphQL needs auth). */
  contributions: { total: number; weeks: ContributionDay[][] } | null;
};

/**
 * Real data captured from the public GitHub API on 30 Nov 2026.
 * Used only if the live request fails (rate limit, offline build).
 */
const snapshot: GitHubData = {
  source: "snapshot",
  fetchedAt: "2026-11-30T00:00:00Z",
  publicRepos: 12,
  contributions: null,
  repos: [
    { name: "Hire-SENSE", description: "Hire smarter with AI-powered candidate intelligence", language: "JavaScript", stars: 0, url: "https://github.com/Rahulupadhyay02/Hire-SENSE", homepage: "https://hire-sense-rho.vercel.app", pushedAt: "2026-10-12T21:29:15Z" },
    { name: "Insurance-Claim-Management-System", description: null, language: "Java", stars: 0, url: "https://github.com/Rahulupadhyay02/Insurance-Claim-Management-System", homepage: null, pushedAt: "2026-09-26T19:35:44Z" },
    { name: "crewai-startup-evaluator", description: null, language: "Python", stars: 0, url: "https://github.com/Rahulupadhyay02/crewai-startup-evaluator", homepage: null, pushedAt: "2026-08-07T18:49:38Z" },
    { name: "IT_infra_MON", description: null, language: "TypeScript", stars: 0, url: "https://github.com/Rahulupadhyay02/IT_infra_MON", homepage: "https://it-dashv1.vercel.app", pushedAt: "2026-04-16T19:17:22Z" },
    { name: "Top-1-Highly-Cited-Papers", description: null, language: "Jupyter Notebook", stars: 0, url: "https://github.com/Rahulupadhyay02/Top-1-Highly-Cited-Papers", homepage: null, pushedAt: "2026-04-12T18:23:36Z" },
    { name: "Fine-Tunning---Multi-Style-AI-Writer-based-", description: null, language: "TypeScript", stars: 0, url: "https://github.com/Rahulupadhyay02/Fine-Tunning---Multi-Style-AI-Writer-based-", homepage: null, pushedAt: "2026-04-05T15:31:02Z" },
    { name: "RAG-Web-Dashboard-Documents-Q-A", description: null, language: "TypeScript", stars: 0, url: "https://github.com/Rahulupadhyay02/RAG-Web-Dashboard-Documents-Q-A", homepage: null, pushedAt: "2026-04-05T15:14:49Z" },
    { name: "Education-vs-Employment-Trends-in-India", description: null, language: "Jupyter Notebook", stars: 0, url: "https://github.com/Rahulupadhyay02/Education-vs-Employment-Trends-in-India", homepage: null, pushedAt: "2025-11-14T00:17:22Z" },
    { name: "MonitoringAgentGUI", description: "A Windows monitoring and automation tool with WinForms UI.", language: "C#", stars: 0, url: "https://github.com/Rahulupadhyay02/MonitoringAgentGUI", homepage: null, pushedAt: "2025-07-23T13:07:57Z" },
    { name: "Where-is-my-Samaan", description: null, language: "Java", stars: 0, url: "https://github.com/Rahulupadhyay02/Where-is-my-Samaan", homepage: null, pushedAt: "2025-05-08T06:29:03Z" },
    { name: "Mad_assignment", description: null, language: null, stars: 0, url: "https://github.com/Rahulupadhyay02/Mad_assignment", homepage: null, pushedAt: "2025-04-17T04:04:39Z" },
  ],
};

type ApiRepo = {
  name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  html_url: string;
  homepage: string | null;
  pushed_at: string;
  fork: boolean;
};

const headers = (): HeadersInit => {
  const h: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "User-Agent": "portfolio-site",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
};

async function fetchContributions(user: string): Promise<GitHubData["contributions"]> {
  if (!process.env.GITHUB_TOKEN) return null;
  const query = `query($login:String!){user(login:$login){contributionsCollection{contributionCalendar{totalContributions weeks{contributionDays{date contributionCount}}}}}}`;
  const res = await fetch("https://api.github.com/graphql", {
    method: "POST",
    headers: { ...headers(), "Content-Type": "application/json" },
    body: JSON.stringify({ query, variables: { login: user } }),
  });
  if (!res.ok) return null;
  const json = await res.json();
  const cal = json?.data?.user?.contributionsCollection?.contributionCalendar;
  if (!cal) return null;
  return {
    total: cal.totalContributions,
    weeks: cal.weeks.map((w: { contributionDays: { date: string; contributionCount: number }[] }) =>
      w.contributionDays.map((d) => ({ date: d.date, count: d.contributionCount })),
    ),
  };
}

export async function getGitHubData(): Promise<GitHubData> {
  "use cache";
  cacheLife("hours");

  const user = profile.githubUser;
  try {
    const [userRes, reposRes] = await Promise.all([
      fetch(`https://api.github.com/users/${user}`, { headers: headers() }),
      fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`, { headers: headers() }),
    ]);
    if (!userRes.ok || !reposRes.ok) throw new Error(`GitHub API ${userRes.status}/${reposRes.status}`);
    const u = await userRes.json();
    const r: ApiRepo[] = await reposRes.json();
    const contributions = await fetchContributions(user).catch(() => null);

    return {
      source: "live",
      fetchedAt: new Date().toISOString(),
      publicRepos: u.public_repos,
      contributions,
      repos: r
        .filter((x) => !x.fork)
        .map((x) => ({
          name: x.name,
          description: x.description,
          language: x.language,
          stars: x.stargazers_count,
          url: x.html_url,
          homepage: x.homepage || null,
          pushedAt: x.pushed_at,
        }))
        .sort((a, b) => b.pushedAt.localeCompare(a.pushedAt)),
    };
  } catch {
    return snapshot;
  }
}
