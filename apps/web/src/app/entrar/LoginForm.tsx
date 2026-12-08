"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { api } from "@/lib/api";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./login.module.css";

const t = messages.login;

export function LoginForm() {
  const params = useSearchParams();
  const errorKey = params.get("erro");
  const next = params.get("next") ?? "/diario";
  const [email, setEmail] = useState("");
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(
    errorKey === "github" ? t.errors.github : errorKey === "link" ? t.errors.link : null,
  );
  const [sending, setSending] = useState(false);

  async function sendLink(event: React.FormEvent) {
    event.preventDefault();
    setSending(true);
    setError(null);
    try {
      await api.emailLogin(email);
      setSentTo(email);
    } catch {
      setError(t.errors.generic);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className={styles.wrapper}>
      <h1 className={styles.title}>{t.title}</h1>
      <p className={styles.intro}>{t.intro}</p>
      {error && (
        <p className={styles.error} role="alert">
          {error}
        </p>
      )}

      <a href={api.githubLoginUrl(next)} className={controls.primary}>
        {t.github}
      </a>

      <p className={styles.or}>{t.or}</p>

      {sentTo ? (
        <p className={styles.sent} role="status">
          {t.sent(sentTo)}
        </p>
      ) : (
        <form onSubmit={sendLink} className={styles.form}>
          <label htmlFor="email" className={controls.label}>
            {t.email}
          </label>
          <input
            id="email"
            type="email"
            required
            autoComplete="email"
            className={controls.input}
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
          <button type="submit" className={controls.secondary} disabled={sending}>
            {t.send}
          </button>
        </form>
      )}
    </div>
  );
}
