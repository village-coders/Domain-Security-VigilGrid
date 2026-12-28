import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import "./globals.css";

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "AccessGuard — Domain Security & Geo-IP Login Defense",
  description:
    "Enterprise-grade domain security portal that detects unusual logins from unrecognized IP addresses, foreign locations, and impossible-travel patterns.",
  icons: {
    icon: [{ url: "/accessguard-icon.svg?v=3", type: "image/svg+xml" }],
    shortcut: [{ url: "/accessguard-icon.svg?v=3", type: "image/svg+xml" }],
    apple: [{ url: "/accessguard-icon.svg?v=3", type: "image/svg+xml" }],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={jetbrainsMono.variable}>
      <body className="min-h-screen bg-white text-[#0b0f17] antialiased selection:bg-emerald-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
