import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import FilePage from "@/components/FilePage";
import { SeoProject } from "@/components/Seo";
import { projects } from "@/content/profile";

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({ params }: PageProps<"/project/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const p = projects.find((x) => x.id === slug);
  if (!p) return {};
  return { title: `${p.name}: ${p.kind}`, description: p.summary, alternates: { canonical: `/project/${p.id}` } };
}

export default function ProjectPage({ params }: PageProps<"/project/[slug]">) {
  return (
    <Suspense fallback={null}>
      <ProjectContent params={params} />
    </Suspense>
  );
}

async function ProjectContent({ params }: { params: PageProps<"/project/[slug]">["params"] }) {
  const { slug } = await params;
  const p = projects.find((x) => x.id === slug);
  if (!p) notFound();
  return (
    <>
      <SeoProject p={p} />
      <FilePage kind="project" projectId={p.id} />
    </>
  );
}
