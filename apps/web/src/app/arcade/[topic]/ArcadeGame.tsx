"use client";

import type { AnswerValue, Level, PublicQuestion, Reveal, Topic } from "@kamba/shared";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { QuestionView } from "@/components/question/QuestionView";
import { api } from "@/lib/api";
import { useSession } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "../arcade.module.css";

interface ArcadeGameProps {
  topic: Topic;
  level?: Level;
}

export function ArcadeGame({ topic, level }: ArcadeGameProps) {
  const { user } = useSession();
  const [question, setQuestion] = useState<PublicQuestion | null>(null);
  const [reveal, setReveal] = useState<Reveal | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [score, setScore] = useState({ right: 0, total: 0 });

  const loadNext = useCallback(
    async (previousTemplateId?: string) => {
      try {
        const next = await api.arcadeQuestion({ topic, level, previousTemplateId });
        setError(null);
        setReveal(null);
        setQuestion(next);
      } catch {
        setError(messages.errors.offline);
      }
    },
    [topic, level],
  );

  useEffect(() => {
    let cancelled = false;
    api
      .arcadeQuestion({ topic, level })
      .then((first) => !cancelled && setQuestion(first))
      .catch(() => !cancelled && setError(messages.errors.offline));
    return () => {
      cancelled = true;
    };
  }, [topic, level]);

  async function answer(value: AnswerValue) {
    if (!question) return;
    setSubmitting(true);
    try {
      const result = await api.arcadeAnswer(question.variantId, value);
      setReveal(result);
      setScore((s) => ({ right: s.right + (result.correct ? 1 : 0), total: s.total + 1 }));
    } catch {
      setError(messages.errors.generic);
    } finally {
      setSubmitting(false);
    }
  }

  const levelLabel = level ? messages.levels[level].name : messages.arcade.allLevels;

  return (
    <div className={styles.game}>
      <div className={styles.gameBar}>
        <Link href="/arcade" className={styles.back}>
          {messages.arcade.back}
        </Link>
        <span>
          {messages.topics[topic].name} / {levelLabel}
        </span>
        <span className={styles.score}>{messages.arcade.score(score.right, score.total)}</span>
      </div>

      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      {question && (
        <QuestionView
          key={question.variantId}
          question={question}
          watermark={user?.username ?? messages.brand.name}
          reveal={reveal}
          submitting={submitting}
          onAnswer={answer}
          aside={<span className={styles.levelTag}>{messages.levels[question.level].name}</span>}
        >
          {reveal && (
            <div>
              <button
                type="button"
                className={controls.primary}
                onClick={() => void loadNext(question.templateId)}
              >
                {messages.arcade.next}
              </button>
            </div>
          )}
        </QuestionView>
      )}
    </div>
  );
}
