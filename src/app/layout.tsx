import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { Geist_Mono } from "next/font/google";
import { TooltipProvider } from "@/components/ui/tooltip";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Startup Scout AI — Discover Startups Hiring Developers",
  description:
    "Find early-stage startups actively hiring frontend developers. Real-time data from GitHub, Hacker News, DEV.to, RemoteOK, and Product Hunt.",
  keywords: [
    "startup jobs",
    "hiring developers",
    "frontend developer jobs",
    "remote developer jobs India",
    "startup scout",
    "early stage startups",
  ],
  openGraph: {
    title: "Startup Scout AI",
    description: "Discover early-stage startups actively hiring developers",
    type: "website",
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
      className={`${inter.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col noise">
        <div className="mesh-bg" aria-hidden="true" />
        <TooltipProvider>
          {children}
        </TooltipProvider>
      </body>
    </html>
  );
}
