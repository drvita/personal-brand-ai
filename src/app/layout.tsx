import type { Metadata } from "next";
import { IBM_Plex_Mono, Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const ibmPlexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://chavagalindo.site",
  ),
  alternates: {
    canonical: "/",
  },
  title: "Salvador González — Senior AI Engineer & Systems Architect",
  description:
    "Production AI systems, LLM agents, RAG pipelines, and Edge computer vision. 20+ years shipping software with verifiable public Apache 2.0 repositories.",
  openGraph: {
    url: "/",
    title: "Salvador González — Senior AI Engineer",
    description:
      "Interactive CV and verifiable portfolio of 6 public AI engineering systems.",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${ibmPlexMono.variable}`}>
      <body className="min-h-screen bg-[#F5F5F7] text-[#1D1D1F] antialiased">
        {children}
      </body>
    </html>
  );
}
