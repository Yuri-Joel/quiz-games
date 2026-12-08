import type { LeaderboardEntry } from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { dayToDate } from "../../lib/dates";

const KEY_TTL_SECONDS = 60 * 60 * 24 * 35;

function key(day: string): string {
  return `daily:${day}`;
}

// Postgres is the source of truth. Redis holds a sorted set per day for fast
// ranks, rebuilt from the database whenever it is missing.
async function ensureLoaded(app: FastifyInstance, day: string): Promise<void> {
  if (await app.redis.exists(key(day))) return;
  const results = await app.prisma.dailyResult.findMany({
    where: { date: dayToDate(day), answeredAt: { not: null } },
    select: { userId: true, points: true },
  });
  if (results.length === 0) return;
  const pipeline = app.redis.pipeline();
  for (const r of results) pipeline.zadd(key(day), r.points, r.userId);
  pipeline.expire(key(day), KEY_TTL_SECONDS);
  await pipeline.exec();
}

export async function recordScore(
  app: FastifyInstance,
  day: string,
  userId: string,
  points: number,
) {
  await ensureLoaded(app, day);
  await app.redis
    .pipeline()
    .zadd(key(day), points, userId)
    .expire(key(day), KEY_TTL_SECONDS)
    .exec();
}

export async function rankOf(app: FastifyInstance, day: string, userId: string) {
  await ensureLoaded(app, day);
  const [rank, players] = await Promise.all([
    app.redis.zrevrank(key(day), userId),
    app.redis.zcard(key(day)),
  ]);
  return { rank: rank === null ? null : rank + 1, players };
}

export async function topPlayers(
  app: FastifyInstance,
  day: string,
  limit: number,
): Promise<LeaderboardEntry[]> {
  await ensureLoaded(app, day);
  const flat = await app.redis.zrevrange(key(day), 0, limit - 1, "WITHSCORES");
  const rows: { userId: string; points: number }[] = [];
  for (let i = 0; i < flat.length; i += 2) {
    rows.push({ userId: flat[i]!, points: Number(flat[i + 1]) });
  }

  const users = await app.prisma.user.findMany({
    where: { id: { in: rows.map((r) => r.userId) } },
    select: { id: true, username: true, displayName: true, avatarUrl: true },
  });
  const byId = new Map(users.map((u) => [u.id, u]));

  return rows.flatMap((row, i) => {
    const user = byId.get(row.userId);
    if (!user) return [];
    const { username, displayName, avatarUrl } = user;
    return [{ rank: i + 1, username, displayName, avatarUrl, points: row.points }];
  });
}
