import { messages } from "@/messages/pt-AO";
import styles from "./site.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.footerInner}>
        <span>
          {messages.brand.name}, {messages.brand.signature}
        </span>
        <span>Luanda</span>
      </div>
    </footer>
  );
}
