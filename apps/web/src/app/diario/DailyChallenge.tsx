"use client";

import type { AnswerValue, DailyReveal, DailyStart, DailyStatus } from "@kamba/shared";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { QuestionView } from "@/components/question/QuestionView";
import { ApiError, api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import { Countdown } from "./Countdown";
import { ShareResult } from "./ShareResult";
import styles from "./daily.module.css";

const t = messages.daily;

interface Round extends DailyStart {
  clockOffsetMs: number;
}

export function DailyChallenge() {
  const { user, loading: sessionLoading } = useSession();
  const [status, setStatus] = useState<DailyStatus | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [reveal, setReveal] = useState<DailyReveal | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const tabHidden = useRef(0);

  useEffect(() => {
    if (sessionLoading) return;
    api
      .daily()
      .then(setStatus)
      .catch(() => setError(messages.errors.offline));
  }, [sessionLoading, user]);

  useEffect(() => {
    if (!round || reveal) return;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") tabHidden.current += 1;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [round, reveal]);

  async function start() {
    setError(null);
    try {
      const started = await api.dailyStart();
      setRound({ ...started, clockOffsetMs: started.serverNow - Date.now() });
    } catch (err) {
      setError(
        err instanceof ApiError && err.status === 409
          ? messages.errors.alreadyPlayed
          : messages.errors.generic,
      );
    }
  }

  const answer = useCallback(
    async (value: AnswerValue) => {
      if (!round || submitting) return;
      setSubmitting(true);
      try {
        setReveal(await api.dailyAnswer(round.question.variantId, value, tabHidden.current));
      } catch (err) {
        setError(
          err instanceof ApiError && err.status === 409
            ? messages.errors.alreadyPlayed
            : messages.errors.generic,
        );
      } finally {
        setSubmitting(false);
      }
    },
    [round, submitting],
  );

  // An empty answer at the deadline records the attempt as wrong, so the
  // result screen appears without waiting for the player.
  const expire = useCallback(() => void answer(""), [answer]);

  if (error && !round) {
    return (
      <p className={styles.error} role="alert">
        {error}
      </p>
    );
  }
  if (!status) return null;

  if (round) {
    return (
      <div className={styles.game}>
        <QuestionView
          question={round.question}
          watermark={user?.username ?? ""}
          reveal={reveal}
          submitting={submitting}
          onAnswer={answer}
          aside={
            !reveal && (
              <Countdown
                deadline={round.deadline}
                clockOffsetMs={round.clockOffsetMs}
                onExpire={expire}
              />
            )
          }
        />
        {error && (
          <p className={styles.error} role="alert">
            {error}
          </p>
        )}
        {reveal && (
          <ShareResult
            date={status.date}
            correct={reveal.correct}
            points={reveal.points}
            elapsedMs={reveal.elapsedMs}
            rank={reveal.rank}
            players={reveal.players}
          />
        )}
      </div>
    );
  }

  return (
    <div className={styles.lobby}>
      <h1 className={styles.title}>{t.title}</h1>
      <dl className={styles.today}>
        <div>
          <dt>{t.levelOfDay}</dt>
          <dd>{messages.levels[status.level].name}</dd>
        </div>
        <div>
          <dt>{t.topicOfDay}</dt>
          <dd>{messages.topics[status.topic].name}</dd>
        </div>
      </dl>

      {status.played && status.result ? (
        <ShareResult date={status.date} {...status.result} />
      ) : (
        <>
          <p className={styles.intro}>{t.intro(status.timeLimitSec)}</p>
          <p className={styles.muted}>{t.tabWarning}</p>
          {user ? (
            <button type="button" className={controls.primary} onClick={() => void start()}>
              {t.start}
            </button>
          ) : (
            <Link href="/entrar?next=/diario" className={controls.primary}>
              {t.loginToPlay}
            </Link>
          )}
        </>
      )}
    </div>
  );
}
