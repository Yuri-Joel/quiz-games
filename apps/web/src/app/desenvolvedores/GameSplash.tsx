"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { gameSound } from "@/lib/sound";
import controls from "@/styles/controls.module.css";
import styles from "./splash.module.css";

function statusText(progress: number): string {
  if (progress < 30) return "A carregar cartas de RAM...";
  if (progress < 65) return "A preparar campo 2D...";
  if (progress < 95) return "A ligar firewall do servidor...";
  return "Arena pronta!";
}

export function GameSplash() {
  const [progress, setProgress] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let current = 0;
    const timer = setInterval(() => {
      current += Math.floor(Math.random() * 5) + 3;
      if (current >= 100) {
        current = 100;
        clearInterval(timer);
        setProgress(100);
        setTimeout(() => setReady(true), 450);
      } else {
        setProgress(current);
      }
    }, 85);

    return () => clearInterval(timer);
  }, []);

  if (!ready) {
    return (
      <section className={styles.loaderScreen} aria-live="polite">
        <div className={styles.loaderBox}>
          <p className={styles.badge}>KAMBA · ARENA 2D</p>
          <h1 className={styles.loaderTitle}>{statusText(progress)}</h1>
          <div className={styles.progressTrack}>
            <div className={styles.progressFill} style={{ width: `${progress}%` }} />
          </div>
          <p className={styles.percent}>{progress}%</p>
        </div>
      </section>
    );
  }

  return (
    <section className={styles.gameScreen}>
      <div className={styles.card}>
        <p className={styles.badge}>ATAQUE &amp; DEFESA · 1 GB / 2 GB RAM</p>
        <h1 className={styles.title}>KAMBA</h1>
        <p className={styles.subtitle}>
          Elimina a memória dos adversários, marca golo e defende o servidor da empresa.
        </p>

        <div className={styles.phases}>
          <span className={styles.phaseOne}>1. Cartas (RAM)</span>
          <span className={styles.phaseTwo}>2. Golo (2D)</span>
          <span className={styles.phaseThree}>3. Servidor (Cyber)</span>
        </div>

        <div className={styles.actions}>
          <Link
            href="/jogar"
            className={`${controls.primary} ${styles.startBtn}`}
            onClick={() => {
              gameSound.unlock();
              gameSound.playMusic("lobby");
            }}
          >
            INICIAR JOGO →
          </Link>
          <Link
            href="/online"
            className={controls.secondary}
            onClick={() => {
              gameSound.unlock();
              gameSound.playMusic("lobby");
            }}
          >
            Salas disponíveis
          </Link>
        </div>
      </div>
    </section>
  );
}
