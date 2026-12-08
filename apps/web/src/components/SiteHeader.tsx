"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSession } from "@/lib/session";
import { gameSound } from "@/lib/sound";
import { messages } from "@/messages/pt-AO";
import styles from "./site.module.css";

const LINKS = [
  { href: "/online", label: messages.nav.online },
  { href: "/diario", label: messages.nav.daily },
  { href: "/ranking", label: messages.nav.ranking },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, logout } = useSession();
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const id = setTimeout(() => setMuted(gameSound.isMuted()), 0);
    return () => clearTimeout(id);
  }, []);

  function toggleSound() {
    setMuted(gameSound.toggleMute());
  }

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/desenvolvedores" className={styles.brand}>
          KAMBA<span>/suez</span>
        </Link>
        <nav className={styles.nav} aria-label="Principal">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.navLink}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
            >
              ./{link.label}
            </Link>
          ))}
        </nav>
        <div className={styles.account}>
          <button
            type="button"
            className={styles.textButton}
            onClick={toggleSound}
            title={muted ? "Ligar música" : "Desligar música"}
            aria-label={muted ? "Ligar música" : "Desligar música"}
          >
            {muted ? "🔇 som" : "🔊 música"}
          </button>
          {user && (
            <>
              <span className={styles.handle}>{user.handle}</span>
              <button type="button" className={styles.textButton} onClick={() => void logout()}>
                {messages.nav.logout}
              </button>
            </>
          )}
          <Link href="/jogar" className={styles.cta}>
            {messages.nav.play} →
          </Link>
        </div>
      </div>
    </header>
  );
}
