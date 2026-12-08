import type {
  AnswerValue,
  DailyReveal,
  DailyStart,
  DailyStatus,
  LeaderboardEntry,
  Level,
  PublicQuestion,
  PublicRoomSummary,
  Reveal,
  Topic,
  Track,
  User,
} from "@kamba/shared";

export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

export class ApiError extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
  ) {
    super(code);
  }
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...init,
      credentials: "include",
      headers: init.body ? { "Content-Type": "application/json" } : undefined,
    });
  } catch {
    throw new ApiError(0, "offline");
  }
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new ApiError(response.status, body?.error ?? "unknown");
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

function post<T>(path: string, body?: unknown): Promise<T> {
  return request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined });
}

export const api = {
  me: () => request<User>("/me"),
  logout: () => post<void>("/auth/logout"),
  login: (email: string) => post<User>("/auth/login", { email }),
  onlineStats: () =>
    request<{ rooms: number; privateRooms: number; players: number; queued: number }>(
      "/online/stats",
    ),
  onlineRooms: () => request<PublicRoomSummary[]>("/online/rooms"),

  tracks: () => request<Track[]>("/arcade/tracks"),
  arcadeQuestion: (body: { topic: Topic; level?: Level; previousTemplateId?: string }) =>
    post<PublicQuestion>("/arcade/questions", body),
  arcadeAnswer: (variantId: string, value: AnswerValue) =>
    post<Reveal>("/arcade/answers", { variantId, value }),

  daily: () => request<DailyStatus>("/daily"),
  dailyStart: () => post<DailyStart>("/daily/start"),
  dailyAnswer: (variantId: string, value: AnswerValue, tabHiddenCount: number) =>
    post<DailyReveal>("/daily/answer", { variantId, value, tabHiddenCount }),
  leaderboard: () => request<{ date: string; entries: LeaderboardEntry[] }>("/daily/leaderboard"),
};
