"use client";

import type { AnswerValue, PublicQuestion, QueueStatus, RoomState } from "@kamba/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Countdown } from "@/components/Countdown";
import { QueueNotice } from "@/components/QueueNotice";
import { QuestionView } from "@/components/question/QuestionView";
import { Arena } from "@/game/arena/Arena";
import { useSession } from "@/lib/session";
import { emit, listen } from "@/lib/socket";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import { InvitePanel } from "./InvitePanel";
import styles from "./room.module.css";

const t = messages.room;

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const { user, loading } = useSession();
  const [state, setState] = useState<RoomState | null>(null);
  const [queue, setQueue] = useState<QueueStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<PublicQuestion | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const tabHidden = useRef(0);

  useEffect(() => {
    if (!loading && !user) router.replace("/jogar");
  }, [loading, user, router]);

  useEffect(() => {
    if (!user) return;
    const offs = [
      listen("room:state", (next) => {
        if (next.code !== code) return;
        setQueue(null);
        setState(next);
        setClockOffsetMs(next.serverNow - Date.now());
        if (next.question) setLastQuestion(next.question);
      }),
      listen("queue:update", (status) => {
        if (status.code === code || status.code === null) setQueue(status);
      }),
      listen("queue:admitted", (admitted) => {
        if (admitted.code !== code) router.push(`/sala/${admitted.code}`);
      }),
    ];
    void emit("room:join", { code }).then((ack) => {
      if (!ack.ok) setError(messages.online.errorFor(ack.error));
      else if ("queue" in ack) setQueue(ack.queue);
    });
    return () => offs.forEach((off) => off());
  }, [user, code, router]);

  const playing = state?.status === "playing";
  useEffect(() => {
    if (!playing) return;
    tabHidden.current = 0;
    const onVisibility = () => {
      if (document.visibilityState === "hidden") tabHidden.current += 1;
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [playing, state?.round]);

  const variantId = state?.question?.variantId;
  const answer = useCallback(
    async (value: AnswerValue) => {
      if (!variantId) return;
      setSubmitting(true);
      await emit("answer:submit", { variantId, value, tabHiddenCount: tabHidden.current });
      setSubmitting(false);
    },
    [variantId],
  );

  function leave() {
    void emit("room:leave", {});
    router.push("/online");
  }

  if (!user) return null;

  if (error) {
    return (
      <div className={styles.message}>
        <p className={styles.error}>{error}</p>
        <Link href="/online" className={controls.secondary}>
          ← {messages.online.title}
        </Link>
      </div>
    );
  }

  if (queue && !state) return <QueueNotice status={queue} onLeave={leave} />;
  if (!state) return <p className={controls.eyebrow}>{messages.online.connecting}</p>;

  const lobby = state.status === "waiting" || state.status === "starting";
  const me = state.players.find((p) => p.id === user.id);
  const shownQuestion = state.question ?? (state.status === "reveal" ? lastQuestion : null);

  return (
    <div className={styles.room}>
      <header className={styles.bar}>
        <div>
          <p className={controls.eyebrow}>
            {"// "}
            {state.isPrivate ? t.privateRoom : t.publicRoom} · {messages.levels[state.level].name}
          </p>
          <p className={styles.code}>
            <span className="visually-hidden">{t.code}</span>
            {state.code}
          </p>
        </div>
        {state.round > 0 && !lobby && (
          <p className={styles.round}>{t.round(state.round, state.totalRounds)}</p>
        )}
        <button type="button" className={controls.secondary} onClick={leave}>
          {t.leave}
        </button>
      </header>

      <Arena state={state} meId={user.id} />

      {lobby && (
        <div className={styles.lobby}>
          <p className={styles.waiting}>
            {state.status === "starting"
              ? t.starting
              : t.waiting(state.players.length, state.minPlayers)}
          </p>
          {me?.isHost && state.isPrivate && state.status === "waiting" && (
            <button
              type="button"
              className={controls.primary}
              disabled={state.players.length < state.minPlayers}
              onClick={() => void emit("room:start", {})}
            >
              {t.start}
            </button>
          )}
          <InvitePanel code={state.code} />
        </div>
      )}

      {shownQuestion && (state.status === "playing" || state.status === "reveal") && (
        <QuestionView
          key={shownQuestion.variantId}
          question={shownQuestion}
          watermark={user.handle}
          reveal={state.reveal}
          submitting={submitting}
          onAnswer={(value) => void answer(value)}
          aside={
            state.status === "playing" && state.deadline && !state.reveal ? (
              <Countdown
                deadline={state.deadline}
                clockOffsetMs={clockOffsetMs}
                onExpire={() => {}}
              />
            ) : state.reveal ? (
              <span className={styles.points}>+{state.reveal.points}</span>
            ) : null
          }
        >
          {state.status === "reveal" && <p className={styles.waiting}>{t.nextRound}</p>}
        </QuestionView>
      )}

      {state.status === "finished" && (
        <div className={styles.lobby}>
          <h2 className={styles.finished}>{t.finished}</h2>
          <p className={styles.waiting}>{t.rematch}</p>
          <InvitePanel code={state.code} />
        </div>
      )}
    </div>
  );
}
