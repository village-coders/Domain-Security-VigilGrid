import type { Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";
import { getSession } from "@/lib/auth";
import { AiChatWidget } from "@/components/site/AiChatWidget";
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
    icon: [{ url: "/accessguard-icon.svg", type: "image/svg+xml" }],
    apple: [{ url: "/accessguard-icon.svg", type: "image/svg+xml" }],
  },
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  let chatUser: { name: string; email: string } | null = null;
  try {
    const session = await getSession();
    if (session) {
      chatUser = { name: session.name, email: session.email };
    }
  } catch {
    // Ignore cookie access during static generation
  }

  return (
    <html lang="en" className={jetbrainsMono.variable}>
      <body className="min-h-screen bg-white text-[#0b0f17] antialiased selection:bg-emerald-600 selection:text-white">
        {children}
        <AiChatWidget user={chatUser} />
      </body>
    </html>
  );
}
