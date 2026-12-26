import { SITE_URL } from "@/lib/site-url";
import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import { Bagel_Fat_One, Lexend } from "next/font/google";
import "./globals.css";
import { ServiceWorkerRegister } from "@/components/ServiceWorkerRegister";
import { SpeechNotice } from "@/components/SpeechNotice";
import { AppFooter } from "@/components/AppFooter";
import { ConnectionNotice } from "@/components/ConnectionNotice";
import { StudentNavigation } from "@/components/StudentNavigation";
import { ClickSound } from "@/components/ClickSound";
import { BackgroundMusic } from "@/components/BackgroundMusic";
import { GoogleAnalytics } from "@/components/analytics/GoogleAnalytics";

// Lexend was drawn to make reading easier, so it carries every question and answer.
const lexend = Lexend({ variable: "--font-lexend", subsets: ["latin"] });
// Big moments only: page titles and the wordmark.
const bagel = Bagel_Fat_One({ variable: "--font-bagel", subsets: ["latin"], weight: "400" });

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: "SunSharp — Stay sharp all summer!",
  description:
    "A fun summer learning app for Florida K–5 students. Practice math, reading, and science, build a world of rewards!",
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
  // src/app/opengraph-image.tsx and twitter-image.tsx.
  openGraph: {
    type: "website",
    siteName: "SunSharp",
    url: SITE_URL,
    title: "SunSharp — Stay sharp all summer!",
    description:
      "A fun summer learning app for Florida K–5 students. Practice math, reading, and science, build a world of rewards!",
  },
  twitter: {
    card: "summary_large_image",
    title: "SunSharp — Stay sharp all summer!",
    description:
      "A fun summer learning app for Florida K–5 students. Practice math, reading, and science, build a world of rewards!",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  // Let content flow under the notch/home indicator; we add safe-area padding in CSS.
  viewportFit: "cover",
  themeColor: "#ffc91f",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${lexend.variable} ${bagel.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        <a href="#main-content" className="skip-link">Skip to content</a>
        <StudentNavigation />
        <SpeechNotice />
        <ConnectionNotice />
        <div id="main-content" tabIndex={-1} className="site-content">{children}</div>
        <AppFooter />
        <ClickSound />
        <BackgroundMusic />
        <ServiceWorkerRegister />
        <Suspense fallback={null}>
          <GoogleAnalytics />
        </Suspense>
      </body>
    </html>
  );
}
