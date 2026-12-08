"use client";

import type { QueueStatus } from "@kamba/shared";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./queue.module.css";

const t = messages.queue;

export function QueueNotice({ status, onLeave }: { status: QueueStatus; onLeave: () => void }) {
  return (
    <div className={styles.queue} role="status" aria-live="polite">
      <p className={controls.eyebrow}>{"// fila"}</p>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.position}>{t.position(status.position)}</p>
      <p className={styles.eta}>{t.eta(status.estimatedMinutes)}</p>
      <p className={styles.reason}>{t.reasons[status.reason]}</p>
      <div className={styles.bar} aria-hidden="true">
        <span />
      </div>
      <button type="button" className={controls.secondary} onClick={onLeave}>
        {t.leave}
      </button>
    </div>
  );
}
