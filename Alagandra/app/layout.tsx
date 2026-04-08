import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Alagandra - Role-Based Web App",
  description: "A fast, secure, role-based application built with Next.js",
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
