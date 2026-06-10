import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "../globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "AI Story Episode Generator",
    template: "%s · AI Story Episode Generator",
  },
  description:
    "Automatically serialized fiction-daily episodes with continuity from Payload CMS, MongoDB, and local or hosted AI.",
};

export default function SiteLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-gradient-to-b from-stone-50 via-white to-stone-100 text-stone-900 dark:from-stone-950 dark:via-stone-950 dark:to-black dark:text-stone-100">
        {children}
      </body>
    </html>
  );
}
