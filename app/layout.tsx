import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fogg Behavior Scorer",
  description: "Score product features against the Fogg Behavior Model (B = M·A ≥ k) and get AI-powered improvement suggestions.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </head>
      <body>{children}</body>
    </html>
  );
}
