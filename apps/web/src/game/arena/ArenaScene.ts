import type { RoomEmoji, RoomPlayer, RoomState } from "@kamba/shared";
import type * as PhaserType from "phaser";
import { hex, palette, seatColors } from "./palette";

type Phaser = typeof PhaserType;

const EMOJI_CHAR: Record<RoomEmoji, string> = {
  laugh: "😂",
  cool: "😎",
  cry: "😭",
  smart: "🤓",
  angry: "😡",
};

function formatRam(mb: number): string {
  if (mb >= 1024) {
    const gb = mb / 1024;
    return Number.isInteger(gb) ? `${gb} GB` : `${gb.toFixed(1)} GB`;
  }
  return `${mb} MB`;
}

export interface ArenaLabels {
  emptySeat: string;
  you: string;
  round: (n: number, total: number) => string;
  points: (n: number) => string;
}

export interface ArenaInput {
  state: RoomState;
  meId: string;
  labels: ArenaLabels;
  reactions?: Record<string, { emoji: RoomEmoji; at: number }>;
}

// Built inside a factory because Phaser is imported lazily: the class can
// only extend Phaser.Scene once the module has loaded.
export function createArenaScene(Phaser: Phaser, fonts: { sans: string; mono: string }) {
  const text = (size: number, color = palette.ink, mono = false) => ({
    fontFamily: mono ? fonts.mono : fonts.sans,
    fontSize: `${size}px`,
    color: hex(color),
  });

  return class ArenaScene extends Phaser.Scene {
    private input_: ArenaInput | null = null;
    private view = "";
    private seen = new Set<string>();
    private answered = new Set<string>();
    private layer!: PhaserType.GameObjects.Container;

    constructor() {
      super("arena");
    }

    create() {
      this.layer = this.add.container(0, 0);
      this.scale.on("resize", () => this.redraw(true));
      if (this.input_) this.redraw(true);
    }

    setInput(input: ArenaInput) {
      const previous = this.input_;
      this.input_ = input;
      if (!this.layer) return;
      const view = `${input.state.status}:${input.state.round}`;
      const changed = view !== this.view;
      this.view = view;
      if (changed && previous && input.state.status === "playing") this.roundBanner();
      const reactKey = Object.entries(input.reactions ?? {})
        .map(([k, v]) => `${k}:${v.at}`)
        .join(",");
      this.redraw(changed || reactKey !== this.lastReactKey);
      this.lastReactKey = reactKey;
    }

    private lastReactKey = "";

    private redraw(full: boolean) {
      if (!this.input_) return;
      const { status } = this.input_.state;
      if (status === "waiting" || status === "starting") this.drawTable();
      else if (status === "playing") this.drawStrip(full);
      else if (status === "reveal") this.drawBoard(full);
      else this.drawPodium(full);
    }

    private reset() {
      this.tweens.killAll();
      this.time.removeAllEvents();
      this.layer.removeAll(true);
    }

    private get size() {
      return { w: this.scale.width, h: this.scale.height };
    }

    private avatar(player: RoomPlayer, index: number, radius: number, me: boolean) {
      const color = seatColors[index % seatColors.length]!;
      const seat = this.add.container(0, 0);
      const ring = this.add.circle(0, 0, radius + 3, me ? palette.ink : palette.line);
      const disc = this.add.circle(0, 0, radius, color);
      const initials = this.add
        .text(0, 0, player.handle.slice(0, 2).toUpperCase(), text(radius * 0.8, palette.ground))
        .setOrigin(0.5)
        .setFontStyle("800");
      seat.add([ring, disc, initials]);
      if (!player.connected) seat.setAlpha(0.35);
      return seat;
    }

    // Waiting room: a round table with one seat per player slot.
    private drawTable() {
      const { state, meId, labels } = this.input_!;
      this.reset();
      const { w, h } = this.size;
      const cx = w / 2;
      const cy = h / 2;
      const rx = Math.min(w * 0.36, 260);
      const ry = Math.min(h * 0.3, 110);

      const table = this.add.ellipse(cx, cy, rx * 1.5, ry * 1.4, palette.navy);
      table.setStrokeStyle(2, palette.lineStrong);
      const felt = this.add
        .text(cx, cy, `{ sala: "${state.code}" }`, text(13, palette.inkSoft, true))
        .setOrigin(0.5);
      this.layer.add([table, felt]);

      if (state.status === "starting" && state.startsAt) this.countdown(cx, cy, state);

      for (let i = 0; i < state.maxPlayers; i++) {
        const angle = -Math.PI / 2 + (i / state.maxPlayers) * Math.PI * 2;
        const x = cx + Math.cos(angle) * rx;
        const y = cy + Math.sin(angle) * ry * 1.15;
        const player = state.players[i];

        if (!player) {
          const empty = this.add.circle(x, y, 20, palette.surface);
          empty.setStrokeStyle(1, palette.lineStrong);
          const dots = this.add.text(x, y, "...", text(14, palette.inkFaint, true)).setOrigin(0.5);
          this.layer.add([empty, dots]);
          this.tweens.add({
            targets: dots,
            alpha: 0.2,
            duration: 900,
            yoyo: true,
            repeat: -1,
            delay: i * 120,
          });
          continue;
        }

        const me = player.id === meId;
        const seat = this.avatar(player, i, 22, me);
        seat.setPosition(x, y);
        const name = this.add
          .text(
            x,
            y + 30,
            me ? `${player.handle} (${labels.you})` : player.handle,
            text(11, palette.ink, true),
          )
          .setOrigin(0.5, 0);
        const ram = this.add
          .text(x, y + 45, `RAM ${formatRam(player.memoryMb)}`, text(10, palette.ok, true))
          .setOrigin(0.5, 0);
        this.layer.add([seat, name, ram]);
        this.drawReactionBubble(player.id, x, y - 34);
        if (player.isHost) {
          this.layer.add(
            this.add.text(x + 18, y - 30, "★", text(14, palette.accent)).setOrigin(0.5),
          );
        }

        if (!this.seen.has(player.id)) {
          this.seen.add(player.id);
          seat.setScale(0);
          this.tweens.add({ targets: seat, scale: 1, duration: 450, ease: "Back.easeOut" });
          this.burst(x, y, seatColors[i % seatColors.length]!);
        }
      }
    }

    private countdown(cx: number, cy: number, state: RoomState) {
      const offset = state.serverNow - Date.now();
      const label = this.add.text(cx, cy + 28, "", text(40, palette.accent, true)).setOrigin(0.5);
      label.setFontStyle("700");
      this.layer.add(label);
      const tick = () => {
        const left = Math.max(0, Math.ceil((state.startsAt! - (Date.now() + offset)) / 1000));
        if (label.text !== String(left)) {
          label.setText(String(left));
          label.setScale(1.4);
          this.tweens.add({ targets: label, scale: 1, duration: 300, ease: "Cubic.easeOut" });
        }
      };
      tick();
      this.time.addEvent({ delay: 200, loop: true, callback: tick });
    }

    // During a question: all players in the room are visible with their avatar,
    // RAM bar (1 GB / 2 GB), shield/eliminated status, and emoji reactions.
    private drawStrip(full: boolean) {
      const { state, meId } = this.input_!;
      if (full) {
        this.reset();
        this.answered.clear();
      }
      const { w, h } = this.size;
      const count = Math.max(1, state.players.length);
      const cardW = Math.min(180, Math.max(84, (w - 24) / count - 8));
      const gap = (w - 16) / count;
      const startX = 8 + gap / 2;

      state.players.forEach((player, i) => {
        const x = startX + i * gap;
        const y = h / 2;
        const me = player.id === meId;
        const ramRatio = Math.max(0, Math.min(1, player.memoryMb / Math.max(1, player.maxMemoryMb)));
        const ramColor =
          ramRatio > 0.5 ? palette.ok : ramRatio > 0.25 ? palette.accent : palette.err;

        if (full) {
          const card = this.add.rectangle(x, y, cardW, h - 18, palette.surface2, 0.95);
          card.setStrokeStyle(
            me ? 2 : 1,
            player.eliminated ? palette.err : me ? palette.suez : palette.lineStrong,
          );
          if (player.eliminated) card.setAlpha(0.5);

          const seat = this.avatar(player, i, 15, me);
          seat.setPosition(x - cardW / 2 + 24, y - 22);
          seat.setName(`seat:${player.id}`);

          const shortHandle =
            player.handle.length > 12 ? `${player.handle.slice(0, 10)}…` : player.handle;
          const name = this.add
            .text(x - cardW / 2 + 44, y - 32, shortHandle, text(10, palette.ink, true))
            .setOrigin(0, 0);
          const pts = this.add
            .text(
              x - cardW / 2 + 44,
              y - 18,
              player.shielded ? `🛡 ${player.score} pts` : `${player.score} pts`,
              text(10, player.shielded ? palette.suez : palette.accent, true),
            )
            .setOrigin(0, 0);

          const barW = cardW - 20;
          const barBg = this.add.rectangle(x, y + 14, barW, 10, palette.ground).setOrigin(0.5);
          barBg.setStrokeStyle(1, palette.lineStrong);
          const barFill = this.add
            .rectangle(x - barW / 2, y + 14, Math.max(2, barW * ramRatio), 10, ramColor)
            .setOrigin(0, 0.5);

          const ramText = this.add
            .text(
              x,
              y + 28,
              player.eliminated ? "STACK OVERFLOW" : `RAM ${formatRam(player.memoryMb)}`,
              text(10, player.eliminated ? palette.err : ramColor, true),
            )
            .setOrigin(0.5, 0);

          this.layer.add([card, seat, name, pts, barBg, barFill, ramText]);
          this.drawReactionBubble(player.id, x + cardW / 2 - 18, y - 36);
        }

        if (player.answered && !this.answered.has(player.id)) {
          this.answered.add(player.id);
          const check = this.add.circle(x + cardW / 2 - 12, y - h / 2 + 18, 6, palette.ok);
          check.setScale(0);
          this.layer.add(check);
          this.tweens.add({ targets: check, scale: 1, duration: 250, ease: "Back.easeOut" });
        }
      });
    }

    private drawReactionBubble(playerId: string, x: number, y: number) {
      const reaction = this.input_?.reactions?.[playerId];
      if (!reaction || Date.now() - reaction.at > 4000) return;
      const bubble = this.add
        .text(x, y, EMOJI_CHAR[reaction.emoji], text(20, palette.ink))
        .setOrigin(0.5)
        .setDepth(8);
      this.layer.add(bubble);
      this.tweens.add({
        targets: bubble,
        y: y - 14,
        duration: 500,
        ease: "Back.easeOut",
      });
    }

    // Between rounds: horizontal bars that grow to each player's total.
    private drawBoard(full: boolean) {
      if (!full) return;
      const { state, meId, labels } = this.input_!;
      this.reset();
      const { w } = this.size;
      const ranked = [...state.players].sort((a, b) => b.score - a.score);
      const best = Math.max(1, ranked[0]?.score ?? 1);
      const barMax = Math.max(40, w - 270);

      ranked.forEach((player, i) => {
        const y = 28 + i * 34;
        const me = player.id === meId;
        const color = seatColors[state.players.indexOf(player) % seatColors.length]!;
        const name = this.add.text(
          16,
          y,
          player.handle,
          text(12, me ? palette.ink : palette.inkSoft, true),
        );
        const bar = this.add.rectangle(170, y + 8, 1, 14, color).setOrigin(0, 0.5);
        const value = this.add.text(170, y, labels.points(0), text(12, palette.ink, true));
        this.layer.add([name, bar, value]);

        const width = Math.max(2, (player.score / best) * barMax);
        const counter = { n: 0 };
        this.tweens.add({
          targets: bar,
          width,
          duration: 700,
          delay: i * 70,
          ease: "Cubic.easeOut",
        });
        this.tweens.add({
          targets: counter,
          n: player.score,
          duration: 700,
          delay: i * 70,
          ease: "Cubic.easeOut",
          onUpdate: () => {
            value.setText(labels.points(Math.round(counter.n)));
            value.setX(170 + (counter.n / best) * barMax + 8);
          },
        });
      });
    }

    private drawPodium(full: boolean) {
      if (!full) return;
      const { state, meId, labels } = this.input_!;
      this.reset();
      const { w, h } = this.size;
      const ranked = [...state.players].sort((a, b) => b.score - a.score).slice(0, 3);
      const order = [1, 0, 2];
      const heights = [h * 0.42, h * 0.3, h * 0.22];
      const blockW = Math.min(120, w / 4);

      order.forEach((place, column) => {
        const player = ranked[place];
        if (!player) return;
        const x = w / 2 + (column - 1) * (blockW + 12);
        const blockH = heights[place]!;
        const block = this.add
          .rectangle(x, h, blockW, blockH, place === 0 ? palette.suez : palette.navy)
          .setOrigin(0.5, 0);
        block.setStrokeStyle(1, palette.lineStrong);
        const number = this.add
          .text(x, h + 12, String(place + 1), text(28, place === 0 ? palette.ground : palette.ink))
          .setOrigin(0.5, 0)
          .setFontStyle("800");
        const seat = this.avatar(player, state.players.indexOf(player), 22, player.id === meId);
        seat.setPosition(x, h - blockH - 70);
        seat.setAlpha(0);
        const name = this.add
          .text(
            x,
            h - blockH - 40,
            `${player.handle}\n${labels.points(player.score)}`,
            text(11, palette.ink, true),
          )
          .setOrigin(0.5, 0)
          .setAlign("center")
          .setAlpha(0);
        this.layer.add([block, number, seat, name]);

        const delay = 300 + (2 - place) * 350;
        this.tweens.add({
          targets: [block, number],
          y: `-=${blockH}`,
          duration: 600,
          delay,
          ease: "Back.easeOut",
        });
        this.tweens.add({
          targets: [seat, name],
          alpha: 1,
          duration: 300,
          delay: delay + 450,
          onComplete: () => {
            if (place === 0) this.burst(x, h - blockH - 70, palette.accent, 40);
          },
        });
      });
    }

    private roundBanner() {
      const { state, labels } = this.input_!;
      const { w, h } = this.size;
      const banner = this.add
        .text(-w, h / 2, labels.round(state.round, state.totalRounds), text(26, palette.ink))
        .setOrigin(0.5)
        .setFontStyle("800")
        .setDepth(10);
      this.tweens.chain({
        targets: banner,
        tweens: [
          { x: w / 2, duration: 350, ease: "Cubic.easeOut" },
          { x: w / 2, duration: 500 },
          {
            x: w * 2,
            alpha: 0,
            duration: 300,
            ease: "Cubic.easeIn",
            onComplete: () => banner.destroy(),
          },
        ],
      });
    }

    // Small square "pixels" flying out, like characters leaving a terminal.
    private burst(x: number, y: number, color: number, count = 14) {
      for (let i = 0; i < count; i++) {
        const angle = (i / count) * Math.PI * 2;
        const distance = 30 + Math.random() * 50;
        const bit = this.add.rectangle(x, y, 4, 4, color).setDepth(5);
        this.tweens.add({
          targets: bit,
          x: x + Math.cos(angle) * distance,
          y: y + Math.sin(angle) * distance,
          alpha: 0,
          duration: 500 + Math.random() * 300,
          ease: "Cubic.easeOut",
          onComplete: () => bit.destroy(),
        });
      }
    }
  };
}
