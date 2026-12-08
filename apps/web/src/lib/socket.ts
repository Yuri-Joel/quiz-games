"use client";

import type { ClientEvents, RoomAck, ServerEvents } from "@kamba/shared";
import { io, type Socket } from "socket.io-client";
import { API_URL } from "./api";

type Listener<E extends keyof ServerEvents> = (payload: ServerEvents[E]) => void;

let socket: Socket | null = null;

// One connection per tab, opened only when the player goes online.
export function getSocket(): Socket {
  socket ??= io(API_URL, { withCredentials: true, transports: ["websocket", "polling"] });
  return socket;
}

export function emit<E extends keyof ClientEvents>(
  event: E,
  payload: ClientEvents[E],
): Promise<RoomAck> {
  return new Promise((resolve) => {
    getSocket()
      .timeout(8000)
      .emit(event, payload, (error: Error | null, ack: RoomAck) =>
        resolve(error ? { ok: false, error: "timeout" } : ack),
      );
  });
}

export function listen<E extends keyof ServerEvents>(event: E, listener: Listener<E>): () => void {
  const target = getSocket();
  const handler = listener as (payload: unknown) => void;
  target.on(event as string, handler);
  return () => {
    target.off(event as string, handler);
  };
}
