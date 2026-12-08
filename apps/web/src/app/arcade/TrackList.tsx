"use client";

import type { Track } from "@kamba/shared";
import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { messages } from "@/messages/pt-AO";
import styles from "./arcade.module.css";

export function TrackList() {
  const [tracks, setTracks] = useState<Track[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    api
      .tracks()
      .then(setTracks)
      .catch(() => setError(true));
  }, []);

  if (error) return <p className={styles.error}>{messages.errors.offline}</p>;
  if (!tracks) return null;

  return (
    <ul className={styles.tracks}>
      {tracks
        .filter((track) => track.levels.length > 0)
        .map((track) => {
          const topic = messages.topics[track.topic];
          const total = track.levels.reduce((sum, entry) => sum + entry.count, 0);
          return (
            <li key={track.topic} className={styles.track}>
              <div>
                <h2 className={styles.trackName}>{topic.name}</h2>
                <p className={styles.trackHint}>{topic.hint}</p>
              </div>
              <div className={styles.levels}>
                <Link href={`/arcade/${track.topic}`} className={styles.level}>
                  {messages.arcade.allLevels}
                  <span>{messages.arcade.questionsCount(total)}</span>
                </Link>
                {track.levels.map((entry) => (
                  <Link
                    key={entry.level}
                    href={`/arcade/${track.topic}?nivel=${entry.level}`}
                    className={styles.level}
                  >
                    {messages.levels[entry.level].name}
                    <span>{messages.arcade.questionsCount(entry.count)}</span>
                  </Link>
                ))}
              </div>
            </li>
          );
        })}
    </ul>
  );
}
