import type { Metadata, Viewport } from "next";
import { Bodoni_Moda, IBM_Plex_Mono, Inter } from "next/font/google";
import { SITE_URL, personalInfo, experiences, education } from "@/lib/data";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import { JournalRuntime } from "@/components/JournalRuntime";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const bodoni = Bodoni_Moda({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-bodoni",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "Daffa Albari — AI Engineer",
  description:
    "A field notebook from an AI engineer who ships systems people actually use — LLM frameworks, RAG, knowledge graphs, and the boring infrastructure that keeps it all running.",
  keywords: [
    "AI Engineer",
    "LLM Specialist",
    "Machine Learning",
    "RAG",
    "LLM Agents",
    "Knowledge Graph",
    "Kubernetes",
    "Python",
    "TensorFlow",
  ],
  authors: [{ name: "Daffa Albari", url: SITE_URL }],
  creator: "Daffa Albari",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: "Daffa Albari",
    title: "Daffa Albari — AI Engineer",
    description:
      "A field notebook from an AI engineer who ships systems people actually use.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "Daffa Albari — AI Engineer",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Daffa Albari — AI Engineer",
    description:
      "A field notebook from an AI engineer who ships systems people actually use.",
    images: ["/og-image.png"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#FFFFFF" },
    { media: "(prefers-color-scheme: dark)", color: "#0B0E1A" },
  ],
};

// Runs before paint so the first frame already has the right paper state.
const themeScript = `
  (function() {
    try {
      var stored = localStorage.getItem('theme');
      var theme = stored || (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      document.documentElement.setAttribute('data-theme', theme);
      document.documentElement.classList.add('js');
    } catch (e) {
      document.documentElement.setAttribute('data-theme', 'light');
    }
  })();
`;

const currentJob = experiences.find((exp) => exp.type === "current");

const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: personalInfo.name,
  jobTitle: personalInfo.title,
  description: personalInfo.bio,
  url: SITE_URL,
  image: `${SITE_URL}/images/profile/daffa_portrait.jpg`,
  email: `mailto:${personalInfo.email}`,
  sameAs: [personalInfo.linkedin, personalInfo.github],
  ...(currentJob && {
    worksFor: {
      "@type": "Organization",
      name: currentJob.company,
    },
  }),
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: education.institution,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${inter.variable} ${bodoni.variable} ${plexMono.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(personJsonLd) }}
        />
      </head>
      <body className="antialiased">
        <a href="#main-content" className="skip-link">
          Skip to the page
        </a>
        <Navigation />
        <JournalRuntime />
        <div id="main-content">{children}</div>
        <Footer />
      </body>
    </html>
  );
}
