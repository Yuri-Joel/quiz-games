"use client";

import {
  ROOM_EMOJIS,
  type AnswerValue,
  type PublicQuestion,
  type QueueStatus,
  type RoomEmoji,
  type RoomState,
} from "@kamba/shared";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Countdown } from "@/components/Countdown";
import { QueueNotice } from "@/components/QueueNotice";
import { QuestionView } from "@/components/question/QuestionView";
import { Arena } from "@/game/arena/Arena";
import { useSession } from "@/lib/session";
import { emit, listen } from "@/lib/socket";
import { gameSound } from "@/lib/sound";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import { InvitePanel } from "./InvitePanel";
import styles from "./room.module.css";

const t = messages.room;

function formatRam(mb: number): string {
  if (mb >= 1024) {
    const gb = mb / 1024;
    return Number.isInteger(gb) ? `${gb} GB` : `${gb.toFixed(1)} GB`;
  }
  return `${mb} MB`;
}

export function RoomClient({ code }: { code: string }) {
  const router = useRouter();
  const { user, loading } = useSession();
  const [state, setState] = useState<RoomState | null>(null);
  const [queue, setQueue] = useState<QueueStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastQuestion, setLastQuestion] = useState<PublicQuestion | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [clockOffsetMs, setClockOffsetMs] = useState(0);
  const [reactions, setReactions] = useState<Record<string, { emoji: RoomEmoji; at: number }>>({});
  const [secondsLeft, setSecondsLeft] = useState(99);
  const [dismissedVariantId, setDismissedVariantId] = useState<string | null>(null);
  const tabHidden = useRef(0);
  const lastAlertRound = useRef<number | null>(null);
  const lastRevealRound = useRef<number | null>(null);
  const countedWinMatch = useRef<string | null>(null);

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
      listen("room:reaction", (reaction) => {
        gameSound.playSfx("emoji");
        setReactions((prev) => ({
          ...prev,
          [reaction.playerId]: { emoji: reaction.emoji, at: reaction.at },
        }));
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

  useEffect(() => {
    return () => gameSound.stopMusic();
  }, []);

  useEffect(() => {
    if (state?.status !== "playing" || !state.deadline) return;
    const update = () => {
      const left = Math.max(0, Math.ceil((state.deadline! - (Date.now() + clockOffsetMs)) / 1000));
      setSecondsLeft(left);
    };
    const init = setTimeout(update, 0);
    const timer = setInterval(update, 250);
    return () => {
      clearTimeout(init);
      clearInterval(timer);
    };
  }, [state?.status, state?.deadline, clockOffsetMs]);

  const lobby = state?.status === "waiting" || state?.status === "starting";
  const me = state?.players.find((p) => p.id === user?.id);
  const isAlert =
    state?.status === "playing" &&
    (secondsLeft <= 5 || (me !== undefined && me.memoryMb <= me.maxMemoryMb * 0.25));

  useEffect(() => {
    if (!state) return;
    if (state.status === "waiting" || state.status === "starting") gameSound.playMusic("lobby");
    else if (state.status === "finished") gameSound.playMusic("victory");
    else if (isAlert) gameSound.playMusic("alert");
    else gameSound.playMusic("cards");
  }, [state, isAlert]);

  useEffect(() => {
    if (!isAlert || !state) return;
    if (lastAlertRound.current === state.round) return;
    lastAlertRound.current = state.round;
    gameSound.playSfx("alert");
    if (typeof navigator !== "undefined" && "vibrate" in navigator) {
      navigator.vibrate([90, 40, 90]);
    }
  }, [isAlert, state]);

  useEffect(() => {
    if (!state?.reveal || !state.round) return;
    if (lastRevealRound.current === state.round) return;
    lastRevealRound.current = state.round;
    gameSound.playSfx(state.reveal.correct ? "correct" : "wrong");
  }, [state?.reveal, state?.round]);

  useEffect(() => {
    if (!state || state.status !== "finished" || !user) return;
    const key = `${state.code}:${state.players.map((p) => p.score).join(",")}`;
    if (countedWinMatch.current === key) return;
    countedWinMatch.current = key;
    const rankedList = [...state.players].sort((a, b) => {
      if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
      if (b.score !== a.score) return b.score - a.score;
      return b.memoryMb - a.memoryMb;
    });
    if (rankedList[0]?.id === user.id && typeof window !== "undefined") {
      const nextWins = (Number(localStorage.getItem("kamba_wins") ?? "0") || 0) + 1;
      localStorage.setItem("kamba_wins", String(nextWins));
    }
  }, [state, user]);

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

  const shownQuestion = state.question ?? (state.status === "reveal" ? lastQuestion : null);
  const ranked = [...state.players].sort((a, b) => {
    if (a.eliminated !== b.eliminated) return a.eliminated ? 1 : -1;
    if (b.score !== a.score) return b.score - a.score;
    return b.memoryMb - a.memoryMb;
  });
  const leader = ranked[0];
  const lastPlace = ranked.length > 1 ? ranked[ranked.length - 1] : null;
  const myRank = ranked.findIndex((p) => p.id === user.id) + 1;
  const activeVariantId = shownQuestion?.variantId ?? String(state.round);
  const showResultModal = Boolean(state.reveal) && dismissedVariantId !== activeVariantId;
  const wins =
    typeof window !== "undefined" ? Number(localStorage.getItem("kamba_wins") ?? "0") || 0 : 0;

  return (
    <div className={`${styles.room} ${isAlert ? styles.alertMode : ""}`}>
      <header className={styles.bar}>
        <div>
          <p className={controls.eyebrow}>
            {"// "}
            {state.isPrivate ? t.privateRoom : t.publicRoom} · {messages.levels[state.level].name} ·{" "}
            {formatRam(state.memoryMb)}
          </p>
          <p className={styles.code}>
            <span className="visually-hidden">{t.code}</span>
            {state.code}
          </p>
        </div>
        {state.round > 0 && !lobby && (
          <p className={styles.round}>{t.round(state.round, state.totalRounds)}</p>
        )}
        <div className={styles.standingsHud}>
          {leader && (
            <span className={styles.leaderBadge}>
              🥇 {t.leader}: <strong>{leader.handle}</strong> ({formatRam(leader.memoryMb)})
            </span>
          )}
          {lastPlace && (
            <span className={styles.lastBadge}>
              💀 {t.last}: <strong>{lastPlace.handle}</strong> ({formatRam(lastPlace.memoryMb)})
            </span>
          )}
        </div>
        <div className={styles.emojiBar} role="group" aria-label={t.reactLabel}>
          {ROOM_EMOJIS.map((emoji) => (
            <button
              key={emoji}
              type="button"
              className={styles.emojiButton}
              title={t.emojis[emoji].label}
              aria-label={t.emojis[emoji].label}
              onClick={() => void emit("room:react", { emoji })}
            >
              {t.emojis[emoji].icon}
            </button>
          ))}
        </div>
        <button type="button" className={controls.secondary} onClick={leave}>
          {t.leave}
        </button>
      </header>

      <Arena state={state} meId={user.id} reactions={reactions} />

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

      {showResultModal && state.reveal && (
        <div
          className={styles.modalBackdrop}
          role="dialog"
          aria-modal="true"
          onClick={() => setDismissedVariantId(activeVariantId)}
        >
          <div
            className={state.reveal.correct ? styles.modalWin : styles.modalLoss}
            onClick={(e) => e.stopPropagation()}
          >
            <p className={styles.modalTag}>
              {state.reveal.correct ? "ATAQUE BEM-SUCEDIDO" : "FALHA DE MEMÓRIA"}
            </p>
            <h2 className={styles.modalTitle}>
              {state.reveal.correct ? "FANTÁSTICO, DEV! ⚡" : "ERROU! 💥"}
            </h2>
            <p className={styles.modalText}>
              {state.reveal.correct
                ? `+${state.reveal.points} pts · Atacaste a RAM do adversário!`
                : `-${me?.lastDamage || 256} MB eliminados da tua memória RAM!`}
            </p>
            <button
              type="button"
              className={controls.primary}
              onClick={() => setDismissedVariantId(activeVariantId)}
            >
              Continuar
            </button>
          </div>
        </div>
      )}

      {state.status === "finished" && (
        <div className={styles.lobby}>
          <h2 className={styles.finished}>{t.finished}</h2>
          <div className={styles.coupon}>
            <p className={styles.couponBadge}>🎟️ CUPÃO DE ESTÁGIO · SUEZ INOVAÇÕES</p>
            <p className={styles.couponCode}>SUEZ-{state.code}-{me?.score ?? 0}</p>
            <p className={styles.couponMeta}>
              Lugar: <strong>{myRank}.º</strong> · Vitórias acumuladas: <strong>{wins}</strong>
            </p>
            <p className={styles.couponHint}>
              Quanto mais vitórias conseguires, mais chances tens de ganhar um estágio na Suez
              Inovações!
            </p>
          </div>
          <p className={styles.waiting}>{t.rematch}</p>
          <InvitePanel code={state.code} />
        </div>
      )}
    </div>
  );
}
