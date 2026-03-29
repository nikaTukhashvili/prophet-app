import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "[pro]phet — Predict. Compete. Brag.",
  description: "Private prediction market for friends",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-surface-0 font-body text-ink antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
