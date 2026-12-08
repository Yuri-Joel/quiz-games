"use client";

import type { AnswerValue, PublicQuestion, Reveal } from "@kamba/shared";
import { useMemo, useState, type ReactNode } from "react";
import { CodeView, type LineMark } from "@/game/code-view/CodeView";
import { messages } from "@/messages/pt-AO";
import { AnswerPanel } from "./AnswerPanel";
import styles from "./question.module.css";

interface QuestionViewProps {
  question: PublicQuestion;
  watermark: string;
  reveal: Reveal | null;
  submitting: boolean;
  onAnswer: (value: AnswerValue) => void;
  aside?: ReactNode;
  children?: ReactNode;
}

export function QuestionView({
  question,
  watermark,
  reveal,
  submitting,
  onAnswer,
  aside,
  children,
}: QuestionViewProps) {
  const [selectedLine, setSelectedLine] = useState<number | null>(null);
  const isFindBug = question.type === "find-bug";

  const marks = useMemo(() => {
    const result: Record<number, LineMark> = {};
    if (!isFindBug) return result;
    if (reveal && typeof reveal.answer === "number") {
      if (selectedLine !== null && selectedLine !== reveal.answer) result[selectedLine] = "wrong";
      result[reveal.answer] = "correct";
    } else if (selectedLine !== null) {
      result[selectedLine] = "selected";
    }
    return result;
  }, [isFindBug, reveal, selectedLine]);

  const canPickLine = isFindBug && !reveal && !submitting;

  return (
    <section className={styles.question}>
      <header className={styles.header}>
        <p className={styles.prompt}>{messages.questionPrompt[question.type]}</p>
        {aside}
      </header>
      <CodeView
        code={question.code}
        watermark={watermark}
        marks={marks}
        onLineTap={canPickLine ? setSelectedLine : undefined}
      />
      {reveal ? (
        <RevealPanel reveal={reveal} />
      ) : (
        <AnswerPanel
          question={question}
          selectedLine={selectedLine}
          disabled={submitting}
          onAnswer={onAnswer}
        />
      )}
      {children}
    </section>
  );
}

function formatAnswer(answer: AnswerValue): ReactNode {
  if (typeof answer === "number") return messages.question.selectedLine(answer);
  if (typeof answer === "boolean") return answer ? messages.question.true : messages.question.false;
  if (Array.isArray(answer)) return <code>{answer.join("  ")}</code>;
  return <code>{answer}</code>;
}

function RevealPanel({ reveal }: { reveal: Reveal }) {
  return (
    <div className={reveal.correct ? styles.revealCorrect : styles.revealWrong} role="status">
      <p className={styles.verdict}>
        {reveal.correct ? messages.question.correct : messages.question.wrong}
      </p>
      {!reveal.correct && (
        <p>
          {messages.question.answerWas} {formatAnswer(reveal.answer)}
        </p>
      )}
      <p className={styles.explanation}>{reveal.explanation}</p>
    </div>
  );
}
