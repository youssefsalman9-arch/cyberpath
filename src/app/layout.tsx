import type { Metadata } from "next";
import "./globals.css";

const siteUrl = "https://cyberpath-v2-bo0sht9o5-youssefsalman9-arch.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "CyberPath | Learn. Practice. Grow.",
    template: "%s | CyberPath"
  },
  description: "CyberPath منصة تعليمية عربية لتعلم الأمن السيبراني والشبكات وLinux من خلال مسارات ودروس وتدريبات آمنة.",
  applicationName: "CyberPath",
  icons: { icon: "/cyberpath-mark.svg", shortcut: "/cyberpath-mark.svg" },
  openGraph: {
    type: "website",
    siteName: "CyberPath",
    title: "CyberPath | Learn. Practice. Grow.",
    description: "ابدأ رحلتك في الأمن السيبراني والشبكات مع CyberPath.",
    url: siteUrl,
    images: [{ url: "/cyberpath-mark.svg", width: 128, height: 128, alt: "CyberPath logo" }]
  },
  twitter: {
    card: "summary",
    title: "CyberPath | Learn. Practice. Grow.",
    description: "منصة تعليمية للأمن السيبراني والشبكات."
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="ar" dir="rtl"><body>{children}</body></html>;
}
