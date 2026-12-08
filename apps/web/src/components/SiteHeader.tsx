"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import styles from "./site.module.css";

const LINKS = [
  { href: "/arcade", label: messages.nav.arcade },
  { href: "/diario", label: messages.nav.daily },
  { href: "/ranking", label: messages.nav.ranking },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { user, loading, logout } = useSession();

  return (
    <header className={styles.header}>
      <div className={styles.headerInner}>
        <Link href="/desenvolvedores" className={styles.brand}>
          <span className={styles.brandName}>{messages.brand.name}</span>
          <span className={styles.brandSection}>Suez / {messages.brand.section}</span>
        </Link>
        <nav className={styles.nav} aria-label="Principal">
          {LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={styles.navLink}
              aria-current={pathname.startsWith(link.href) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className={styles.account}>
          {loading ? null : user ? (
            <>
              <span className={styles.username}>{user.username}</span>
              <button type="button" className={styles.textButton} onClick={() => void logout()}>
                {messages.nav.logout}
              </button>
            </>
          ) : (
            <Link href="/entrar" className={styles.navLink}>
              {messages.nav.login}
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
