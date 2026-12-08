"use client";

import type { AnswerValue, PublicQuestion } from "@kamba/shared";
import { useState } from "react";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./question.module.css";

interface AnswerPanelProps {
  question: PublicQuestion;
  selectedLine: number | null;
  disabled: boolean;
  onAnswer: (value: AnswerValue) => void;
}

const t = messages.question;

export function AnswerPanel({ question, selectedLine, disabled, onAnswer }: AnswerPanelProps) {
  switch (question.type) {
    case "output":
    case "complete-code":
      return (
        <div className={styles.options}>
          {question.options?.map((option) => (
            <button
              key={option}
              type="button"
              className={styles.option}
              disabled={disabled}
              onClick={() => onAnswer(option)}
            >
              <code>{option}</code>
            </button>
          ))}
        </div>
      );

    case "true-false":
      return (
        <div>
          <p className={styles.claim}>
            {t.claimLead} <code>{question.claim}</code>
          </p>
          <div className={styles.row}>
            <button
              type="button"
              className={controls.secondary}
              disabled={disabled}
              onClick={() => onAnswer(true)}
            >
              {t.true}
            </button>
            <button
              type="button"
              className={controls.secondary}
              disabled={disabled}
              onClick={() => onAnswer(false)}
            >
              {t.false}
            </button>
          </div>
        </div>
      );

    case "short-value":
      return <ShortValue disabled={disabled} onAnswer={onAnswer} />;

    case "find-bug":
      return (
        <div className={styles.row}>
          <span className={styles.muted}>
            {selectedLine ? t.selectedLine(selectedLine) : t.noLineSelected}
          </span>
          <button
            type="button"
            className={controls.primary}
            disabled={disabled || selectedLine === null}
            onClick={() => selectedLine !== null && onAnswer(selectedLine)}
          >
            {t.confirm}
          </button>
        </div>
      );

    case "order-execution":
      return <OrderPicker items={question.items ?? []} disabled={disabled} onAnswer={onAnswer} />;

    case "open-code":
      return null;
  }
}

function ShortValue({ disabled, onAnswer }: { disabled: boolean; onAnswer: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <form
      className={styles.row}
      onSubmit={(event) => {
        event.preventDefault();
        if (value.trim()) onAnswer(value);
      }}
    >
      <input
        className={`${controls.input} ${styles.mono}`}
        value={value}
        onChange={(event) => setValue(event.target.value)}
        placeholder={t.shortValuePlaceholder}
        autoComplete="off"
        autoCapitalize="off"
        spellCheck={false}
        maxLength={200}
        disabled={disabled}
        aria-label={messages.questionPrompt["short-value"]}
      />
      <button type="submit" className={controls.primary} disabled={disabled || !value.trim()}>
        {t.confirm}
      </button>
    </form>
  );
}

function OrderPicker({
  items,
  disabled,
  onAnswer,
}: {
  items: string[];
  disabled: boolean;
  onAnswer: (v: string[]) => void;
}) {
  const [order, setOrder] = useState<string[]>([]);
  const remaining = items.filter((item) => !order.includes(item));

  return (
    <div>
      <ol className={styles.sequence} aria-live="polite">
        {items.map((_, i) => (
          <li key={i} className={styles.slot}>
            <code>{order[i] ?? ""}</code>
          </li>
        ))}
      </ol>
      <div className={styles.row}>
        {remaining.map((item) => (
          <button
            key={item}
            type="button"
            className={styles.chip}
            disabled={disabled}
            onClick={() => setOrder([...order, item])}
          >
            <code>{item}</code>
          </button>
        ))}
      </div>
      <div className={styles.row}>
        <button
          type="button"
          className={controls.secondary}
          disabled={disabled || order.length === 0}
          onClick={() => setOrder(order.slice(0, -1))}
        >
          {t.orderUndo}
        </button>
        <button
          type="button"
          className={controls.primary}
          disabled={disabled || remaining.length > 0}
          onClick={() => onAnswer(order)}
        >
          {t.confirm}
        </button>
      </div>
    </div>
  );
}
