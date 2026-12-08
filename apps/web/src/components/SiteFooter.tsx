import { messages } from "@/messages/pt-AO";
import styles from "./site.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <div className={styles.footerBrand}>
          <span className={styles.brand}>
            KAMBA<span>/suez</span>
          </span>
          <p>{messages.brand.footer}</p>
        </div>
        <div className={styles.footerLinks}>
          <span className={styles.footerLabel}>{"// código"}</span>
          <a href={messages.home.repoUrl}>GitHub ↗</a>
          <a href={messages.home.contributingUrl}>Contribuir ↗</a>
          <a href="https://suezacademy.ao/">Suez Academy ↗</a>
        </div>
      </div>
      <div className={styles.footerBottom}>
        <span>© 2026 Kamba · Suez Inovações</span>
        <span>
          <span className={styles.dot} aria-hidden="true">
            ●
          </span>{" "}
          build passing · feito em Luanda
        </span>
      </div>
    </footer>
  );
}
