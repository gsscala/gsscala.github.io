import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Instrument_Serif } from "next/font/google";
import { HUMAN_INPUT_PACKAGES } from "@/data/humanInput";
import { EDUCATION, EXPERIENCE, SITE, SKILLS } from "@/data/profile";
import "./globals.css";

const instrumentSerif = Instrument_Serif({
  variable: "--font-serif",
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
});

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#08080a",
};

export const metadata: Metadata = {
  title: `${SITE.name} | ${SITE.handle}`,
  description: SITE.intro,
  metadataBase: new URL(`https://${SITE.domain}`),
  alternates: {
    canonical: "/",
  },
  robots: {
    index: true,
    follow: true,
  },
  openGraph: {
    title: `${SITE.name} | ${SITE.handle}`,
    description: SITE.intro,
    url: `https://${SITE.domain}/`,
    siteName: SITE.domain,
    type: "website",
  },
  twitter: {
    card: "summary",
    title: `${SITE.name} | ${SITE.handle}`,
    description: SITE.intro,
  },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Person",
      "@id": `https://${SITE.domain}/#person`,
      name: SITE.name,
      alternateName: SITE.handle,
      url: `https://${SITE.domain}/`,
      email: `mailto:${SITE.email}`,
      jobTitle: SITE.role,
      description: SITE.intro,
      image: `https://${SITE.domain}/photo.jpg`,
      sameAs: [SITE.github, SITE.linkedin],
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: EDUCATION.school,
      },
      worksFor: {
        "@type": "Organization",
        name: EXPERIENCE[0].company,
      },
      knowsAbout: SKILLS.flatMap((s) => s.items.split(", ")),
    },
    ...HUMAN_INPUT_PACKAGES.map((pkg) => ({
      "@type": "SoftwareSourceCode",
      "@id": `https://${SITE.domain}/#project-${pkg.name}`,
      name: pkg.name,
      description: pkg.summary,
      url: pkg.website,
      codeRepository: pkg.url,
      programmingLanguage: pkg.language.split(" / "),
      license: `${pkg.url}/blob/main/LICENSE`,
      author: { "@id": `https://${SITE.domain}/#person` },
    })),
    {
      "@type": "WebSite",
      "@id": `https://${SITE.domain}/#website`,
      url: `https://${SITE.domain}/`,
      name: SITE.name,
      description: SITE.intro,
      publisher: { "@id": `https://${SITE.domain}/#person` },
    },
  ],
};

// Default to dark ("obsidian") on first visit, respect explicit user choice.
const themeInitScript = `
(function() {
  try {
    var stored = localStorage.getItem('theme');
    if (stored === 'light') {
      document.documentElement.classList.remove('dark');
    } else {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {
    document.documentElement.classList.add('dark');
  }
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${instrumentSerif.variable} ${geistSans.variable} ${geistMono.variable} dark`}
    >
      <head>
        <link
          rel="alternate"
          type="text/plain"
          href="/llms.txt"
          title="Plain text profile for LLMs"
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
