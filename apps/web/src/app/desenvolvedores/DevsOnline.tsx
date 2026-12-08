"use client";

import type { LeaderboardEntry } from "@kamba/shared";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { messages } from "@/messages/pt-AO";
import styles from "./home.module.css";

const t = messages.home;

export function DevsOnline() {
  const [stats, setStats] = useState<{ players: number; rooms: number } | null>(null);
  const [top, setTop] = useState<LeaderboardEntry[] | null>(null);

  useEffect(() => {
    api
      .onlineStats()
      .then(setStats)
      .catch(() => setStats(null));
    api
      .leaderboard()
      .then((board) => setTop(board.entries.slice(0, 6)))
      .catch(() => setTop([]));
  }, []);

  return (
    <div className={styles.devs}>
      <div className={styles.devStats}>
        <p>
          <span className={styles.live} aria-hidden="true">
            ●
          </span>{" "}
          {t.devsOnline(stats?.players ?? 0)}
        </p>
        <p>{t.roomsOpen(stats?.rooms ?? 0)}</p>
      </div>
      {top && top.length === 0 && <p className={styles.blockText}>{t.devsEmpty}</p>}
      {top && top.length > 0 && (
        <ol className={styles.devList}>
          {top.map((entry) => (
            <li key={entry.userId} className={styles.dev}>
              <span className={styles.devRank}>#{entry.rank}</span>
              <span className={styles.devHandle}>{entry.handle}</span>
              <span className={styles.devPoints}>{entry.points} pts</span>
            </li>
          ))}
        </ol>
      )}
      <Link href="/ranking" className={styles.link}>
        {t.devsRankingLink}
      </Link>
    </div>
  );
}
