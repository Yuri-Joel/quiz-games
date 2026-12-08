import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Mono, Instrument_Sans } from "next/font/google";
import type { ReactNode } from "react";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SessionProvider } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import "@/styles/globals.css";

const display = Bricolage_Grotesque({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--font-display",
});

const text = Instrument_Sans({
  subsets: ["latin"],
  weight: ["400", "600"],
  variable: "--font-text",
});

const code = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
});

export const metadata: Metadata = {
  title: {
    default: `${messages.brand.name}, desafios de JavaScript`,
    template: `%s | ${messages.brand.name}`,
  },
  description: messages.home.intro,
};

export const viewport: Viewport = {
  themeColor: "#071A33",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="pt-AO" className={`${display.variable} ${text.variable} ${code.variable}`}>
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
