"use client";

import { LEVELS, type Level, type QueueStatus, type RoomAck } from "@kamba/shared";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { QueueNotice } from "@/components/QueueNotice";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { emit, listen } from "@/lib/socket";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./online.module.css";

const t = messages.online;

export function OnlineLobby() {
  const router = useRouter();
  const { user, loading } = useSession();
  const [level, setLevel] = useState<Level>("kamba");
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [queue, setQueue] = useState<QueueStatus | null>(null);
  const [stats, setStats] = useState<{ players: number; rooms: number } | null>(null);

  useEffect(() => {
    if (!loading && !user) router.replace("/jogar");
  }, [loading, user, router]);

  useEffect(() => {
    api
      .onlineStats()
      .then(setStats)
      .catch(() => setStats(null));
  }, []);

  useEffect(() => {
    if (!user) return;
    const offQueue = listen("queue:update", setQueue);
    const offAdmitted = listen("queue:admitted", ({ code }) => router.push(`/sala/${code}`));
    return () => {
      offQueue();
      offAdmitted();
    };
  }, [user, router]);

  async function run(request: () => Promise<RoomAck>) {
    setBusy(true);
    setError(null);
    const ack = await request();
    setBusy(false);
    if (!ack.ok) setError(t.errorFor(ack.error));
    else if ("code" in ack) router.push(`/sala/${ack.code}`);
    else setQueue(ack.queue);
  }

  if (!user) return null;

  if (queue) {
    return (
      <QueueNotice
        status={queue}
        onLeave={() => {
          void emit("queue:leave", {});
          setQueue(null);
        }}
      />
    );
  }

  return (
    <div className={styles.lobby}>
      <p className={controls.eyebrow}>
        {"// "}
        {stats ? t.stats(stats.players, stats.rooms) : t.connecting}
      </p>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.intro}>{t.intro}</p>

      <fieldset className={styles.levels}>
        <legend className={controls.label}>{t.level}</legend>
        {LEVELS.map((value) => (
          <label key={value} className={value === level ? styles.levelOn : styles.level}>
            <input
              type="radio"
              name="level"
              value={value}
              checked={value === level}
              onChange={() => setLevel(value)}
              className="visually-hidden"
            />
            {messages.levels[value].name}
          </label>
        ))}
      </fieldset>

      <div className={styles.choices}>
        <button
          type="button"
          className={styles.choiceMain}
          disabled={busy}
          onClick={() => void run(() => emit("room:quick-join", { level }))}
        >
          <span className={styles.choiceName}>{t.quickJoin}</span>
          <span className={styles.choiceHint}>{t.quickJoinHint}</span>
        </button>
        <button
          type="button"
          className={styles.choice}
          disabled={busy}
          onClick={() => void run(() => emit("room:create", { level }))}
        >
          <span className={styles.choiceName}>{t.createPrivate}</span>
          <span className={styles.choiceHint}>{t.createPrivateHint}</span>
        </button>
      </div>

      <form
        className={styles.codeForm}
        onSubmit={(event) => {
          event.preventDefault();
          void run(() => emit("room:join", { code }));
        }}
      >
        <label htmlFor="room-code" className={controls.label}>
          {t.joinWithCode}
        </label>
        <div className={styles.codeRow}>
          <input
            id="room-code"
            className={`${controls.input} ${styles.codeInput}`}
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder={t.codePlaceholder}
            maxLength={6}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
          />
          <button type="submit" className={controls.secondary} disabled={busy || code.length !== 6}>
            {t.join}
          </button>
        </div>
      </form>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
