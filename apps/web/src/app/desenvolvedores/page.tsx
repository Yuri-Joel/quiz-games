import { LEVELS, TIME_LIMIT_SECONDS } from "@kamba/shared";
import Link from "next/link";
import { messages } from "@/messages/pt-AO";
import controls from "@/styles/controls.module.css";
import { DevsOnline } from "./DevsOnline";
import { TerminalDemo } from "./TerminalDemo";
import styles from "./home.module.css";

const t = messages.home;

export default function DevelopersHome() {
  return (
    <>
      <section className={styles.hero}>
        <div className={styles.heroText}>
          <p className={styles.status}>
            <span className={styles.live} aria-hidden="true">
              ●
            </span>{" "}
            {t.status}
          </p>
          <h1 className={styles.title}>{t.title}</h1>
          <p className={styles.lead}>{t.intro}</p>
          <div className={styles.actions}>
            <Link href="/jogar" className={controls.primary}>
              {t.playCta}
            </Link>
            <Link href="/arcade" className={controls.secondary}>
              {t.arcadeCta}
            </Link>
          </div>
        </div>
        <TerminalDemo />
      </section>

      <div className={styles.ticker} aria-hidden="true">
        <div className={styles.tickerTrack}>
          {[...t.ticker, ...t.ticker].map((item, i) => (
            <span key={i}>
              {item} <span className={styles.tickerStar}>✦</span>
            </span>
          ))}
        </div>
      </div>

      <div className="page">
        <section className={styles.block}>
          <p className={controls.eyebrow}>{t.devsEyebrow}</p>
          <h2 className={styles.heading}>{t.devsTitle}</h2>
          <DevsOnline />
        </section>

        <section className={styles.block}>
          <p className={controls.eyebrow}>{t.modesEyebrow}</p>
          <h2 className={styles.heading}>{t.modesTitle}</h2>
          <ol className={styles.log}>
            {t.modes.map((mode) => (
              <li key={mode.hash} className={styles.commit}>
                <span className={styles.hash}>{mode.hash}</span>
                <div>
                  <span className={styles.commitName}>
                    {mode.name}
                    {mode.available ? (
                      <span className={styles.head}> ({t.available})</span>
                    ) : (
                      <span className={styles.soon}> ({t.soon})</span>
                    )}
                  </span>
                  <p className={styles.commitText}>{mode.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.block}>
          <p className={controls.eyebrow}>{t.leaguesEyebrow}</p>
          <h2 className={styles.heading}>{t.leaguesTitle}</h2>
          <p className={styles.blockText}>{t.leaguesText}</p>
          <ol className={styles.leagues}>
            {LEVELS.map((level, i) => (
              <li key={level} className={styles.league}>
                <span className={styles.leagueIndex}>liga/0{i + 1}</span>
                <span className={styles.leagueName}>{messages.levels[level].name}</span>
                <span className={styles.leagueMeta}>
                  {messages.levels[level].tier} · {TIME_LIMIT_SECONDS[level]} s
                </span>
              </li>
            ))}
          </ol>
        </section>

        <section className={styles.contribute}>
          <code className={styles.command}>{t.contributeCommand}</code>
          <h2 className={styles.heading}>{t.contributeTitle}</h2>
          <p className={styles.blockText}>{t.contributeText}</p>
          <a href={t.contributingUrl} className={styles.link}>
            {t.contributeLink}
          </a>
        </section>
      </div>
    </>
  );
}
