import type { QueueReason } from "@kamba/shared";

export interface RoomLimits {
  maxRooms: number;
  maxPrivateRooms: number;
  maxOnlinePlayers: number;
}

export interface Occupancy {
  rooms: number;
  privateRooms: number;
  players: number;
}

// Each room costs memory and a few timers on one process, so the server
// refuses to open more than it can run smoothly and puts people in line.
export function canOpenRoom(
  limits: RoomLimits,
  occupancy: Occupancy,
  isPrivate: boolean,
): QueueReason | null {
  if (occupancy.players >= limits.maxOnlinePlayers) return "server-full";
  if (occupancy.rooms >= limits.maxRooms) return "server-full";
  if (isPrivate && occupancy.privateRooms >= limits.maxPrivateRooms) return "server-full";
  return null;
}
