import { Suspense } from "react";
import FilePage from "@/components/FilePage";
import { SeoHome } from "@/components/Seo";
import { getGitHubData } from "@/lib/github";
import { profile } from "@/content/profile";
import type { GitHubSummary } from "@/lib/pageModel";

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: profile.name,
  jobTitle: "AI/ML Engineer",
  email: `mailto:${profile.email}`,
  url: process.env.NEXT_PUBLIC_SITE_URL,
  sameAs: [profile.github, profile.linkedin],
  alumniOf: { "@type": "CollegeOrUniversity", name: "BML Munjal University" },
};

async function HomeFile() {
  const data = await getGitHubData();
  const gh: GitHubSummary = { user: profile.githubUser, publicRepos: data.publicRepos, source: data.source, repos: data.repos.slice(0, 10) };
  return (
    <>
      <SeoHome gh={gh} />
      <FilePage kind="home" gh={gh} />
    </>
  );
}

export default function Home() {
  return (
    <>
      <Suspense fallback={<FilePage kind="home" gh={null} />}>
        <HomeFile />
      </Suspense>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
