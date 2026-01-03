import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Voice Booking Agent",
  description: "AI-powered voice agent for booking advisor consultations",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

