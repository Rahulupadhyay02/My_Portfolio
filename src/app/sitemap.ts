import type { MetadataRoute } from "next";
import { projects } from "@/content/profile";

export default function sitemap(): MetadataRoute.Sitemap {
  const site = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  return [
    { url: site, changeFrequency: "monthly", priority: 1 },
    ...projects.map((p) => ({ url: `${site}/project/${p.id}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
