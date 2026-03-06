import type { Metadata } from "next";
import { inter, courierPrime } from "@/lib/fonts";
import "./globals.css";

export const metadata: Metadata = {
  title: "FaxApp - Send a Fax Online",
  description: "Upload a document, pay, and send a fax. No signup required.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${inter.variable} ${courierPrime.variable}`}>
      <body className="min-h-screen bg-cream antialiased">
        <main className="mx-auto max-w-[640px] px-4 py-12">
          {children}
        </main>
      </body>
    </html>
  );
}
