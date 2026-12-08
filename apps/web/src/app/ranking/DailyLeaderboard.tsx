"use client";

import type { LeaderboardEntry } from "@kamba/shared";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import styles from "./ranking.module.css";

const t = messages.ranking;

export function DailyLeaderboard() {
  const { user } = useSession();
  const [board, setBoard] = useState<{ date: string; entries: LeaderboardEntry[] } | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .leaderboard()
      .then(setBoard)
      .catch(() => setError(true));
  }, []);

  if (error) return <p className={styles.error}>{messages.errors.offline}</p>;
  if (!board) return null;

  const [year, month, day] = board.date.split("-");

  return (
    <>
      <p className={styles.date}>{t.date(`${day}/${month}/${year}`)}</p>
      {board.entries.length === 0 ? (
        <p className={styles.empty}>{t.empty}</p>
      ) : (
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{t.position}</th>
              <th scope="col">{t.player}</th>
              <th scope="col" className={styles.number}>
                {t.points}
              </th>
            </tr>
          </thead>
          <tbody>
            {board.entries.map((entry) => (
              <tr
                key={entry.username}
                className={entry.username === user?.username ? styles.me : undefined}
              >
                <td className={styles.rank}>{entry.rank}</td>
                <td>
                  <span className={styles.name}>{entry.displayName}</span>
                  <span className={styles.username}>{entry.username}</span>
                </td>
                <td className={styles.number}>{entry.points}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
