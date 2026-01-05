import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { BottomNavigation } from "../components/bottom-navigation";
import { Toaster } from "../components/ui/toaster";
import { ClientAuthProvider } from "../components/client-auth-provider";
import { ThemeProvider } from "../components/theme-switcher";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

export const metadata: Metadata = {
  title: {
    default: "OmniMirror - AI-Powered Social Discovery",
    template: "%s | OmniMirror",
  },
  description: "Discover meaningful connections with AI-powered matching and real-time chat",
  keywords: ["social", "dating", "ai", "chat", "matching", "connections"],
  authors: [{ name: "OmniMirror Team" }],
  creator: "OmniMirror",
  publisher: "OmniMirror",
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  metadataBase: new URL("https://omnimirror.com"),
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://omnimirror.com",
    title: "OmniMirror - AI-Powered Social Discovery",
    description: "Discover meaningful connections with AI-powered matching and real-time chat",
    siteName: "OmniMirror",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "OmniMirror - AI-Powered Social Discovery",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "OmniMirror - AI-Powered Social Discovery",
    description: "Discover meaningful connections with AI-powered matching and real-time chat",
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
  verification: {
    google: "your-google-verification-code",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning className={inter.variable}>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        <link rel="dns-prefetch" href="//cdn.jsdelivr.net" />
        <link rel="dns-prefetch" href="//fonts.googleapis.com" />
        <link rel="dns-prefetch" href="//fonts.gstatic.com" />
      </head>
      <body className={`${inter.className} font-sans antialiased`}>
        <ThemeProvider>
          <ClientAuthProvider>
            <div className="min-h-screen bg-background text-foreground pb-20">
              {children}
            </div>
            <BottomNavigation />
            <Toaster />
          </ClientAuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}