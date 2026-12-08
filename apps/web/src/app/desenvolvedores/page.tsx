import { LEVELS, TIME_LIMIT_SECONDS } from "@kamba/shared";
import Link from "next/link";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import styles from "./home.module.css";

const t = messages.home;

const SAMPLE = `const next = makeCounter();
next();
console.log(next());`;

export default function DevelopersHome() {
  return (
    <div className="page">
      <section className={styles.intro}>
        <div>
          <p className={styles.kicker}>Suez Inovações / {messages.brand.section}</p>
          <h1 className={styles.title}>{t.title}</h1>
          <p className={styles.lead}>{t.intro}</p>
          <div className={styles.actions}>
            <Link href="/diario" className={controls.primary}>
              {t.dailyCta}
            </Link>
            <Link href="/arcade" className={controls.secondary}>
              {t.arcadeCta}
            </Link>
          </div>
        </div>
        <pre className={styles.sample} aria-hidden="true">
          <code>{SAMPLE}</code>
          <span className={styles.sampleTimer}>14 s</span>
        </pre>
      </section>

      <section className={styles.block}>
        <h2 className={styles.heading}>{t.modesTitle}</h2>
        <ul className={styles.modes}>
          {t.modes.map((mode) => (
            <li key={mode.name} className={styles.mode}>
              <span className={styles.modeName}>{mode.name}</span>
              <span className={styles.modeText}>{mode.text}</span>
              <span className={mode.available ? styles.badgeOn : styles.badgeOff}>
                {mode.available ? t.available : t.soon}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={styles.block}>
        <h2 className={styles.heading}>{t.leaguesTitle}</h2>
        <p className={styles.blockText}>{t.leaguesText}</p>
        <ol className={styles.leagues}>
          {LEVELS.map((level) => (
            <li key={level} className={styles.league}>
              <span className={styles.leagueName}>{messages.levels[level].name}</span>
              <span className={styles.leagueTier}>{messages.levels[level].tier}</span>
              <span className={styles.leagueTime}>{TIME_LIMIT_SECONDS[level]} s</span>
            </li>
          ))}
        </ol>
      </section>

      <section className={styles.contribute}>
        <h2 className={styles.heading}>{t.contributeTitle}</h2>
        <p className={styles.blockText}>{t.contributeText}</p>
        <a href={t.repoUrl} className={styles.link}>
          {t.contributeLink}
        </a>
      </section>
    </div>
  );
}
