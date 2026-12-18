import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://cyberpath-v2-bo0sht9o5-youssefsalman9-arch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CyberPath | Learn. Practice. Grow.",
    template: "%s | CyberPath"
  },
  description: "CyberPath is a practical learning platform for cybersecurity, networking, and Linux, with guided paths, lessons, and safe hands-on exercises.",
  applicationName: "CyberPath",
  icons: { icon: "/cyberpath-mark.svg", shortcut: "/cyberpath-mark.svg" },
  openGraph: {
    type: "website",
    siteName: "CyberPath",
    title: "CyberPath | Learn. Practice. Grow.",
    description: "Start your journey in cybersecurity and networking with CyberPath.",
    url: siteUrl,
    images: [{ url: "/cyberpath-mark.svg", width: 128, height: 128, alt: "CyberPath logo" }]
  },
  twitter: {
    card: "summary",
    title: "CyberPath | Learn. Practice. Grow.",
    description: "A learning platform for cybersecurity and networking."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" dir="ltr"><body>{children}</body></html>;
}
