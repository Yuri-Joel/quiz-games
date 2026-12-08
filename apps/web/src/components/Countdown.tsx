"use client";

import { useEffect, useRef, useState } from "react";
import { messages } from "@/messages/pt-AO";
import styles from "./countdown.module.css";

interface CountdownProps {
  deadline: number;
  clockOffsetMs: number;
  onExpire: () => void;
}

const URGENT_SECONDS = 5;

// The server owns the deadline; the offset corrects for a phone whose clock is
// a few seconds off, so the display matches what the server will accept.
export function Countdown({ deadline, clockOffsetMs, onExpire }: CountdownProps) {
  const remaining = () => Math.max(0, deadline - (Date.now() + clockOffsetMs));
  const [left, setLeft] = useState(remaining);
  const expireRef = useRef(onExpire);

  useEffect(() => {
    expireRef.current = onExpire;
  }, [onExpire]);

  useEffect(() => {
    const timer = setInterval(() => {
      const ms = Math.max(0, deadline - (Date.now() + clockOffsetMs));
      setLeft(ms);
      if (ms === 0) {
        clearInterval(timer);
        expireRef.current();
      }
    }, 200);
    return () => clearInterval(timer);
  }, [deadline, clockOffsetMs]);

  const seconds = Math.ceil(left / 1000);
  return (
    <span className={seconds <= URGENT_SECONDS ? styles.timerUrgent : styles.timer} aria-live="off">
      {seconds > 0 ? messages.question.timeLeft(seconds) : messages.question.timeUp}
    </span>
  );
}
