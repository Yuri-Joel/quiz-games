"use client";

import { Application, Container, Graphics, Rectangle, Text, TextStyle } from "pixi.js";
import { useEffect, useRef, useState } from "react";
import { messages } from "@/messages/pt-AO";
import { highlightLine } from "./highlight";
import { codeTheme } from "./theme";
import styles from "./code-view.module.css";

export type LineMark = "selected" | "correct" | "wrong";

interface CodeViewProps {
  code: string;
  watermark: string;
  onLineTap?: (line: number) => void;
  marks?: Record<number, LineMark>;
}

const PADDING = 16;
const MIN_FONT = 11;
const MAX_FONT = 17;
// Average advance of JetBrains Mono relative to the font size.
const CHAR_RATIO = 0.6;

const NO_MARKS: Record<number, LineMark> = {};

const MARK_COLOR: Record<LineMark, number> = {
  selected: codeTheme.lineSelected,
  correct: codeTheme.lineCorrect,
  wrong: codeTheme.lineWrong,
};

function codeFontFamily(): string {
  const value = getComputedStyle(document.body).getPropertyValue("--font-mono").trim();
  return value || "monospace";
}

// The code is drawn on a canvas instead of rendered as text, so it cannot be
// selected and pasted into an AI chat. The player's name is stamped across it
// so a screenshot shared elsewhere is traceable.
export function CodeView({ code, watermark, onLineTap, marks = NO_MARKS }: CodeViewProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [app, setApp] = useState<Application | null>(null);
  const [width, setWidth] = useState(0);
  const tapRef = useRef(onLineTap);
  const interactive = onLineTap !== undefined;

  useEffect(() => {
    tapRef.current = onLineTap;
  }, [onLineTap]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    let cancelled = false;
    const instance = new Application();

    const observer = new ResizeObserver(([entry]) => {
      if (entry) setWidth(Math.floor(entry.contentRect.width));
    });
    observer.observe(host);

    void (async () => {
      await document.fonts.load(`16px ${codeFontFamily()}`);
      await instance.init({
        background: codeTheme.background,
        antialias: false,
        autoStart: false,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        preference: "webgl",
        width: host.clientWidth || 320,
        height: 100,
      });
      if (cancelled) {
        instance.destroy(true, { children: true });
        return;
      }
      host.appendChild(instance.canvas);
      setApp(instance);
    })();

    return () => {
      cancelled = true;
      observer.disconnect();
      if (instance.renderer) instance.destroy(true, { children: true });
      setApp(null);
    };
  }, []);

  useEffect(() => {
    if (!app || width === 0) return;
    const lines = code.split("\n");
    const gutterChars = String(lines.length).length + 2;
    const longest = Math.max(...lines.map((l) => l.length), 20) + gutterChars;
    const fontSize = Math.max(
      MIN_FONT,
      Math.min(MAX_FONT, Math.floor((width - PADDING * 2) / (longest * CHAR_RATIO))),
    );
    const charWidth = fontSize * CHAR_RATIO;
    const lineHeight = Math.round(fontSize * 1.7);
    const height = lines.length * lineHeight + PADDING * 2;

    app.renderer.resize(width, height);
    app.stage.removeChildren().forEach((child) => child.destroy({ children: true }));

    const fontFamily = codeFontFamily();
    // A tiny letter spacing turns off ligatures, so "=>" is not drawn as one arrow.
    const styleFor = (fill: number) =>
      new TextStyle({ fontFamily, fontSize, fill, letterSpacing: 0.01 });
    const tokenStyles = Object.fromEntries(
      Object.entries(codeTheme.tokens).map(([kind, color]) => [kind, styleFor(color)]),
    );
    const gutterStyle = styleFor(codeTheme.gutter);

    const rows = new Container();
    lines.forEach((line, i) => {
      const lineNumber = i + 1;
      const row = new Container({ y: PADDING + i * lineHeight });
      const background = new Graphics().rect(0, 0, width, lineHeight).fill({
        color: MARK_COLOR[marks[lineNumber] ?? "selected"],
        alpha: marks[lineNumber] ? 0.45 : 0,
      });
      row.addChild(background);

      if (interactive) {
        row.eventMode = "static";
        row.cursor = "pointer";
        row.hitArea = new Rectangle(0, 0, width, lineHeight);
        row.on("pointertap", () => tapRef.current?.(lineNumber));
        if (!marks[lineNumber]) {
          row.on("pointerover", () => {
            background.clear().rect(0, 0, width, lineHeight).fill({ color: codeTheme.lineHover });
            app.render();
          });
          row.on("pointerout", () => {
            background
              .clear()
              .rect(0, 0, width, lineHeight)
              .fill({ color: codeTheme.lineHover, alpha: 0 });
            app.render();
          });
        }
      }

      const textY = (lineHeight - fontSize * 1.25) / 2;
      const number = new Text({ text: String(lineNumber), style: gutterStyle });
      number.position.set(
        PADDING + (gutterChars - 2 - String(lineNumber).length) * charWidth,
        textY,
      );
      row.addChild(number);

      let column = gutterChars;
      for (const token of highlightLine(line)) {
        const x = PADDING + column * charWidth;
        if (token.kind === "blank") {
          row.addChild(
            new Graphics()
              .rect(x, lineHeight - 6, token.text.length * charWidth, 2)
              .fill({ color: codeTheme.blank }),
          );
        } else if (token.text.trim()) {
          const text = new Text({ text: token.text, style: tokenStyles[token.kind] });
          text.position.set(x, textY);
          row.addChild(text);
        }
        column += token.text.length;
      }
      rows.addChild(row);
    });
    app.stage.addChild(rows);
    app.stage.addChild(watermarkLayer(watermark, width, height, fontFamily));
    app.render();
  }, [app, width, code, watermark, marks, interactive]);

  return (
    <div
      ref={hostRef}
      className={styles.host}
      role="img"
      aria-label={messages.question.codeLabel(code.split("\n").length)}
      onCopy={(event) => event.preventDefault()}
      onContextMenu={(event) => event.preventDefault()}
    />
  );
}

function watermarkLayer(name: string, width: number, height: number, fontFamily: string) {
  const layer = new Container({ eventMode: "none" });
  const style = new TextStyle({ fontFamily, fontSize: 13, fill: codeTheme.watermark });
  const stepX = Math.max(160, name.length * 10 + 60);
  const stepY = 64;
  for (let y = -stepY; y < height + stepY; y += stepY) {
    const offset = (y / stepY) % 2 === 0 ? 0 : stepX / 2;
    for (let x = -stepX; x < width + stepX; x += stepX) {
      const text = new Text({ text: name, style });
      text.alpha = 0.07;
      text.rotation = -0.3;
      text.position.set(x + offset, y);
      layer.addChild(text);
    }
  }
  return layer;
}
