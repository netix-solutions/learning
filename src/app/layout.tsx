import { SITE_URL } from "@/lib/site-url";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Lexend } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { SpeechNotice } from "@/components/SpeechNotice";
import { AppFooter } from "@/components/AppFooter";
import { ConnectionNotice } from "@/components/ConnectionNotice";
import { TapSparks } from "@/components/app/TapSparks";
import { ScreenMotion } from "@/components/app/ScreenMotion";
import { StudentNavigation } from "@/components/StudentNavigation";
import { ClickSound } from "@/components/ClickSound";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { NativeApp } from "@/components/native/NativeApp";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

// Lexend was drawn to make reading easier, so it carries everything, titles included.
const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "SunSharp — A little practice. A big adventure.",
  description:
    "Playful math, reading and science practice for K–5 kids, with read-aloud help, reward worlds to build, and clear progress for parents.",
  applicationName: "SunSharp",
  appleWebApp: {
    capable: true,
    title: "SunSharp",
    statusBarStyle: "default",
  },
  // favicon.ico is auto-linked from src/app/favicon.ico (covers legacy + every
  // browser tab). These add crisp hi-res icons for modern browsers and iOS.
  icons: {
    icon: [
      { url: "/icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    apple: "/apple-touch-icon.png",
  },
  // og:image / twitter:image are injected automatically from
  // src/app/opengraph-image.jpg and twitter-image.jpg.
  openGraph: {
    type: "website",
    siteName: "SunSharp",
    url: SITE_URL,
    title: "SunSharp — A little practice. A big adventure.",
    description:
      "Playful math, reading and science practice for K–5 kids, with read-aloud help, reward worlds to build, and clear progress for parents.",
  },
  twitter: {
    card: "summary_large_image",
    title: "SunSharp — A little practice. A big adventure.",
    description:
      "Playful math, reading and science practice for K–5 kids, with read-aloud help, reward worlds to build, and clear progress for parents.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Let content flow under the notch/home indicator; we add safe-area padding in CSS.
  viewportFit: "cover",
  themeColor: "#5cd3ff",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <StudentNavigation />
        <SpeechNotice />
        <ConnectionNotice />
        <div id="main-content" tabIndex={-1} className="site-content">{children}</div>
        <ScreenMotion />
        <TapSparks />
        <AppFooter />
        <ClickSound />
        <BackgroundMusic />
        <NativeApp />
        <ServiceWorkerRegister />
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
      </body>
    </html>
  );
}
