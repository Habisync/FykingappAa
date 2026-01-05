import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { BottomNavigation } from "@/components/bottom-navigation";
import { Toaster } from "@/components/ui/toaster";
import { ClientAuthProvider } from "@/components/client-auth-provider";
import { ThemeProvider } from "@/components/theme-switcher";
import { ErrorBoundary } from "@/components/error-boundary";
import { Suspense } from "react";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  preload: true,
});

export const metadata: Metadata = {
  metadataBase: new URL("https://omnimirror.app"),
  title: {
    default: "OmniMirror - AI-Powered Social Discovery",
    template: "%s | OmniMirror",
  },
  description:
    "Enterprise-grade location-based social discovery and messaging platform with AI-powered matching, real-time communication, and quantum-enhanced user experiences.",
  keywords: [
    "social discovery",
    "AI matching",
    "real-time messaging",
    "networking",
    "events",
    "location-based",
  ],
  authors: [{ name: "OmniMirror Team" }],
  creator: "OmniMirror",
  publisher: "OmniMirror Inc.",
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
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://omnimirror.app",
    siteName: "OmniMirror",
    title: "OmniMirror - AI-Powered Social Discovery",
    description:
      "Connect with like-minded people through AI-powered matching and real-time communication.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "OmniMirror Social Discovery Platform",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OmniMirror - AI-Powered Social Discovery",
    description:
      "Connect with like-minded people through AI-powered matching and real-time communication.",
    images: ["/twitter-image.png"],
    creator: "@omnimirror",
  },
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.svg", type: "image/svg+xml" },
    ],
    apple: [
      { url: "/apple-touch-icon.png", sizes: "180x180" },
    ],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "OmniMirror",
  },
  formatDetection: {
    telephone: false,
  },
  category: "social",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0f" },
  ],
  colorScheme: "dark light",
};

function LoadingFallback() {
  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="animate-pulse flex flex-col items-center gap-4">
        <div className="w-16 h-16 rounded-full bg-primary/20" />
        <div className="h-4 w-32 rounded bg-muted" />
      </div>
    </div>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//cdn.jsdelivr.net" />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
        <meta name="theme-color" content="#0a0a0f" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
      </head>
      <body
        className={`${inter.className} font-sans antialiased min-h-screen bg-background text-foreground`}
      >
        <ErrorBoundary>
          <ThemeProvider>
            <ClientAuthProvider>
              <Suspense fallback={<LoadingFallback />}>
                <main className="min-h-screen pb-24 lg:pb-0">
                  {children}
                </main>
              </Suspense>
              <BottomNavigation />
              <Toaster />
            </ClientAuthProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
