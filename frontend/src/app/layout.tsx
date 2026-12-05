import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Moody Studio — Content & Video Engine for @mjarosz.img",
  description:
    "Apple HIG-crafted content strategy, Google Trends research, storyboarding, and Veo/Omni video studio for Moody Teleprompter.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased selection:bg-[#007AFF]/25">
        {children}
      </body>
    </html>
  );
}
