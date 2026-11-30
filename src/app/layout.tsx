import { themeInitScript } from "@/lib/theme-script";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { profile } from "@/content/profile";
import Shell from "@/components/Shell";
import "./globals.css";

// Self-hosted (SIL Open Font License) so builds never depend on Google Fonts.
const hanken = localFont({
  variable: "--font-hanken",
  src: [{ path: "../fonts/hanken-grotesk-latin-wght-normal.woff2", weight: "100 900", style: "normal" }],
  display: "swap",
});

const jetbrains = localFont({
  variable: "--font-jetbrains",
  src: [{ path: "../fonts/jetbrains-mono-latin-wght-normal.woff2", weight: "100 800", style: "normal" }],
  display: "swap",
});

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
const title = `${profile.name}: AI/ML Engineer | Software Developer`;
const description =
  "AI/ML and full-stack engineer. Computer vision forensics, explainable hiring AI, LLM risk engines and RAG — built end to end. CS undergrad at BML Munjal University, open to internships and placements.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: title, template: `%s | ${profile.name}` },
  description,
  authors: [{ name: profile.name, url: profile.github }],
  keywords: [
    "AI engineer",
    "machine learning engineer",
    "computer vision",
    "LLM",
    "RAG",
    "full-stack developer",
    "internship",
    profile.name,
  ],
  openGraph: {
    type: "website",
    title,
    description,
    siteName: profile.name,
    url: "/",
  },
  twitter: { card: "summary_large_image", title, description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#282828",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${hanken.variable} ${jetbrains.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  );
}
