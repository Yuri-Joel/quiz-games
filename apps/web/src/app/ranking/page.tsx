import type { Metadata } from "next";
import { messages } from "@/messages/pt-AO";
import { DailyLeaderboard } from "./DailyLeaderboard";
import styles from "./ranking.module.css";

export const metadata: Metadata = { title: messages.nav.ranking };

export default function RankingPage() {
  return (
    <div className="page">
      <h1 className={styles.title}>{messages.ranking.title}</h1>
      <DailyLeaderboard />
    </div>
  );
}
