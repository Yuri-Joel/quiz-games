import type { Metadata } from "next";
import { messages } from "@/messages/pt-AO";
import { TrackList } from "./TrackList";
import styles from "./arcade.module.css";

export const metadata: Metadata = { title: messages.arcade.title };

export default function ArcadePage() {
  return (
    <div className="page">
      <h1 className={styles.title}>{messages.arcade.title}</h1>
      <p className={styles.intro}>{messages.arcade.intro}</p>
      <TrackList />
    </div>
  );
}
