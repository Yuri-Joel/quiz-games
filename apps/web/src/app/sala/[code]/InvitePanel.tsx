"use client";

import { useState } from "react";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./room.module.css";

const t = messages.room;

export function InvitePanel({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  const url = `${window.location.origin}/sala/${code}`;
  const text = t.inviteText(code, url);

  return (
    <section className={styles.invite}>
      <h2 className={styles.inviteTitle}>{t.invite}</h2>
      <code className={styles.link}>{url}</code>
      <div className={styles.inviteActions}>
        <a
          className={controls.primary}
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noreferrer"
        >
          {t.shareWhatsApp}
        </a>
        <button
          type="button"
          className={controls.secondary}
          onClick={() => void navigator.clipboard.writeText(url).then(() => setCopied(true))}
        >
          {copied ? t.copied : t.copyLink}
        </button>
      </div>
    </section>
  );
}
