import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moody Growth Studio — AI Content & Video Engine for @mjarosz.img",
  description:
    "Multi-agent social planning, Google Trends research, storyboarding, and cost-optimized Veo/Omni video studio built for Moody Teleprompter.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen antialiased selection:bg-[#2F5BFF]/40 selection:text-white">
        {children}
      </body>
    </html>
  );
}
