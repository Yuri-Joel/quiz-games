import type { Metadata, Viewport } from "next";
import { Archivo, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SessionProvider } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import "@/styles/globals.css";

const sans = Archivo({
  subsets: ["latin"],
  weight: ["400", "500", "600", "800"],
  variable: "--font-sans",
});

const mono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: {
    default: `${messages.brand.name}, desafios de JavaScript`,
    template: `%s | ${messages.brand.name}`,
  },
  description: messages.home.intro,
};

export const viewport: Viewport = {
  themeColor: "#050a14",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-AO" className={`${sans.variable} ${mono.variable}`}>
      <body>
        <SessionProvider>
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </SessionProvider>
      </body>
    </html>
  );
}
