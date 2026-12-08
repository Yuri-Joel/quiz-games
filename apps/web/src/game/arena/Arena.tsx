"use client";

import type { RoomEmoji, RoomState } from "@kamba/shared";
import { useEffect, useRef, useState } from "react";
import type * as PhaserType from "phaser";
import { messages } from "@/messages/pt-AO";
import type { ArenaInput } from "./ArenaScene";
import styles from "./arena.module.css";

interface ArenaProps {
  state: RoomState;
  meId: string;
  reactions?: Record<string, { emoji: RoomEmoji; at: number }>;
}

interface SceneHandle {
  setInput: (input: ArenaInput) => void;
}

const labels = {
  emptySeat: messages.room.emptySeat,
  you: messages.room.you,
  round: messages.room.round,
  points: messages.room.points,
};

function cssFont(variable: string, fallback: string) {
  return getComputedStyle(document.body).getPropertyValue(variable).trim() || fallback;
}

// Phaser is only downloaded on the room page, so the rest of the site stays
// light on mobile data.
export function Arena({ state, meId, reactions = {} }: ArenaProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<SceneHandle | null>(null);
  const latest = useRef<ArenaInput>({ state, meId, labels, reactions });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    latest.current = { state, meId, labels, reactions };
    sceneRef.current?.setInput(latest.current);
  }, [state, meId, reactions]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let game: PhaserType.Game | null = null;
    let cancelled = false;
    // Phaser's RESIZE mode only listens to the window; the box also changes
    // height between the lobby and a question.
    const observer = new ResizeObserver(([entry]) => {
      if (game && entry) game.scale.resize(entry.contentRect.width, entry.contentRect.height);
    });
    observer.observe(host);

    void (async () => {
      const [Phaser, { createArenaScene }] = await Promise.all([
        import("phaser"),
        import("./ArenaScene"),
      ]);
      if (cancelled) return;
      const fonts = {
        sans: cssFont("--font-sans", "sans-serif"),
        mono: cssFont("--font-mono", "monospace"),
      };
      await document.fonts.ready;
      const ArenaScene = createArenaScene(Phaser, fonts);
      game = new Phaser.Game({
        type: Phaser.AUTO,
        parent: host,
        transparent: true,
        scale: { mode: Phaser.Scale.RESIZE, width: host.clientWidth, height: host.clientHeight },
        render: { antialias: true, powerPreference: "low-power" },
        fps: { target: 30 },
        banner: false,
        scene: [ArenaScene],
      });
      // The scene only exists once the game has booted.
      game.events.once("ready", () => {
        const scene = game?.scene.getScene("arena") as unknown as SceneHandle | null;
        if (!scene || cancelled) return;
        scene.setInput(latest.current);
        sceneRef.current = scene;
        setReady(true);
      });
    })();

    return () => {
      cancelled = true;
      observer.disconnect();
      sceneRef.current = null;
      game?.destroy(true);
    };
  }, []);

  const compact = state.status === "playing";
  return (
    <div
      ref={hostRef}
      className={compact ? styles.compact : styles.arena}
      data-ready={ready}
      aria-hidden="true"
    />
  );
}
