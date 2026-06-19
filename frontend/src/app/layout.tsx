import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Queue Cure '26 - Clinic Queue Intelligence Platform",
  description: "Digitizing outpatient clinic queues with live Socket.IO syncing, priority sorting, and self-learning ETAs.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
