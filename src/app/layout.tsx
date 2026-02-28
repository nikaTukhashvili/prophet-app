import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";

// Skip static prerender so Docker build works without DATABASE_URL; all pages use Prisma at runtime.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "[pro]phet – Predict. Compete. Brag.",
  description: "Private prediction market for friends",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen bg-slate-900 text-slate-100 antialiased">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
