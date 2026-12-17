import type { Metadata, Viewport } from "next";
import "@/components/sites/jeton/jeton.css";
import "@/components/sites/jeton/states.css";

export const metadata: Metadata = {
  title: "Jeton | One app for all needs",
  description: "Single account for all your payments. Add, send and exchange money across Europe with Jeton.",
};

export const viewport: Viewport = {
  themeColor: "#f73b20",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/sites/jeton/fonts/SequelSans-DisplayMedium.woff2" as="font" type="font/woff2" crossOrigin="" />
        <link rel="preload" href="/sites/jeton/fonts/SequelSans-DisplayBook.woff2" as="font" type="font/woff2" crossOrigin="" />
      </head>
      <body>{children}</body>
    </html>
  );
}
