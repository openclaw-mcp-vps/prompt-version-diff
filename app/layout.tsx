import type { Metadata } from "next";
import Link from "next/link";
import { JetBrains_Mono, Space_Grotesk } from "next/font/google";

import "@/app/globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"]
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500", "700"]
});

export const metadata: Metadata = {
  metadataBase: new URL("https://prompt-version-diff.app"),
  title: {
    default: "Prompt Version Diff | Version control and diff for AI prompts",
    template: "%s | Prompt Version Diff"
  },
  description:
    "Git-style versioning for AI prompts with visual diffs, performance tracking, and A/B testing against live LLM APIs.",
  keywords: [
    "prompt version control",
    "prompt engineering",
    "AI prompt diff",
    "A/B testing prompts",
    "LLM prompt management"
  ],
  openGraph: {
    title: "Prompt Version Diff",
    description:
      "Version control and diff for AI prompts. Ship better prompts with confidence.",
    type: "website",
    url: "https://prompt-version-diff.app"
  },
  twitter: {
    card: "summary_large_image",
    title: "Prompt Version Diff",
    description:
      "Git-like prompt versioning, visual diffs, and LLM A/B tests for AI teams."
  },
  robots: {
    index: true,
    follow: true
  }
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${spaceGrotesk.variable} ${jetbrainsMono.variable} antialiased`}>
        <header className="border-b border-[#30363d]/80 bg-[#0d1117]/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
            <Link href="/" className="text-lg font-semibold tracking-tight text-[#f0f6fc]">
              Prompt Version Diff
            </Link>
            <nav className="flex items-center gap-3 text-sm text-[#8b949e]">
              <Link href="/dashboard" className="rounded-md px-3 py-1.5 hover:bg-[#1f2937] hover:text-[#f0f6fc]">
                Dashboard
              </Link>
            </nav>
          </div>
        </header>
        {children}
      </body>
    </html>
  );
}
