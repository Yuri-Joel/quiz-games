"use client";

import Link from "next/link";
import { useState } from "react";
import { ApiError } from "@/lib/api";
import { useSession } from "@/lib/session";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./play.module.css";

const t = messages.play;

export function StartGame() {
  const { user, loading } = useSession();
  if (loading) return null;
  return user ? <GameMenu handle={user.handle} /> : <EmailGate />;
}

function EmailGate() {
  const { login } = useSession();
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      await login(email);
    } catch (err) {
      setError(err instanceof ApiError && err.status === 400 ? t.errors.invalid : t.errors.generic);
    } finally {
      setSending(false);
    }
  }

  return (
    <form onSubmit={submit} className={styles.gate}>
      <p className={styles.prompt}>{t.prompt}</p>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.muted}>{t.intro}</p>
      <label htmlFor="email" className="visually-hidden">
        {t.email}
      </label>
      <div className={styles.row}>
        <input
          id="email"
          type="email"
          required
          autoFocus
          autoComplete="email"
          inputMode="email"
          placeholder="dev@exemplo.ao"
          className={controls.input}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
        <button type="submit" className={controls.primary} disabled={sending}>
          {t.enter}
        </button>
      </div>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}
      <p className={styles.small}>{t.privacy}</p>
    </form>
  );
}

function GameMenu({ handle }: { handle: string }) {
  return (
    <div className={styles.menu}>
      <p className={styles.prompt}>
        {t.signedAs} <span className={styles.handle}>{handle}</span>
      </p>
      <h1 className={styles.title}>{t.chooseTitle}</h1>
      <ul className={styles.options}>
        {t.options.map((option, i) => (
          <li key={option.href}>
            <Link href={option.href} className={i === 0 ? styles.optionMain : styles.option}>
              <span className={styles.optionName}>{option.name} →</span>
              <span className={styles.optionText}>{option.text}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
