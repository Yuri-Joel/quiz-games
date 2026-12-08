"use client";

import Link from "next/link";
import { useState } from "react";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./daily.module.css";

interface ShareResultProps {
  date: string;
  correct: boolean;
  points: number;
  elapsedMs: number;
  rank: number | null;
  players: number;
}

const t = messages.daily;

function formatDate(isoDay: string): string {
  const [year, month, day] = isoDay.split("-");
  return `${day}/${month}/${year}`;
}

export function ShareResult({ date, correct, points, elapsedMs, rank, players }: ShareResultProps) {
  const [copied, setCopied] = useState(false);
  const rankText = rank ? t.rank(rank, players) : t.noRank;
  const text = t.shareText({
    date: formatDate(date),
    correct,
    time: t.time(elapsedMs),
    points,
    rank: rankText,
    url: `${window.location.origin}/diario`,
  });

  async function copy() {
    await navigator.clipboard.writeText(text);
    setCopied(true);
  }

  return (
    <section className={styles.result}>
      <h2 className={styles.resultTitle}>{t.resultTitle}</h2>
      <dl className={styles.stats}>
        <div>
          <dt>{messages.ranking.points}</dt>
          <dd>{points}</dd>
        </div>
        <div>
          <dt>{t.timeLabel}</dt>
          <dd>{correct ? t.time(elapsedMs) : "-"}</dd>
        </div>
        <div>
          <dt>{messages.ranking.position}</dt>
          <dd>{rankText}</dd>
        </div>
      </dl>
      <pre className={styles.shareText}>{text}</pre>
      <div className={styles.shareActions}>
        <a
          className={controls.primary}
          href={`https://wa.me/?text=${encodeURIComponent(text)}`}
          target="_blank"
          rel="noreferrer"
        >
          {t.share}
        </a>
        <button type="button" className={controls.secondary} onClick={() => void copy()}>
          {copied ? t.copied : t.copy}
        </button>
        <Link href="/ranking" className={styles.link}>
          {t.seeRanking}
        </Link>
      </div>
      <p className={styles.muted}>{t.comeBack}</p>
    </section>
  );
}
