import { hashString, isCorrect } from "@kamba/questions";
import {
  TIME_LIMIT_SECONDS,
  dailyAnswerBodySchema,
  type DailyReveal,
  type DailyStart,
  type DailyStatus,
  type PublicQuestion,
} from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import type { Prisma } from "../../generated/prisma/client";
import { dayToDate, luandaDay } from "../../lib/dates";
import { HttpError } from "../../lib/http-error";
import { requireUser } from "../../plugins/session";
import { applyTabPenalty, isLate, timedPoints } from "../../scoring/points";
import { createVariant, loadVariant } from "../questions/service";
import { challengeFor } from "./challenge";
import { rankOf, recordScore, topPlayers } from "./leaderboard";

const leaderboardQuerySchema = z.object({
  date: z.iso.date().optional(),
  limit: z.coerce.number().int().min(1).max(100).default(50),
});

export async function dailyRoutes(app: FastifyInstance) {
  app.get("/daily", async (request): Promise<DailyStatus> => {
    const day = luandaDay();
    const { template } = await challengeFor(app.prisma, day);
    const limitMs = TIME_LIMIT_SECONDS[template.level] * 1000;
    const status: DailyStatus = {
      date: day,
      level: template.level,
      topic: template.topic,
      timeLimitSec: TIME_LIMIT_SECONDS[template.level],
      played: false,
      result: null,
    };
    if (!request.user) return status;

    const result = await app.prisma.dailyResult.findUnique({
      where: { userId_date: { userId: request.user.id, date: dayToDate(day) } },
    });
    if (!result) return status;

    const expired = isLate(Date.now() - result.startedAt.getTime(), limitMs);
    if (!result.answeredAt && !expired) return status;

    const { rank, players } = await rankOf(app, day, request.user.id);
    return {
      ...status,
      played: true,
      result: {
        correct: result.correct,
        elapsedMs: result.elapsedMs ?? limitMs,
        points: result.points,
        rank: result.answeredAt ? rank : null,
        players,
      },
    };
  });

  app.post("/daily/start", async (request): Promise<DailyStart> => {
    const user = requireUser(request);
    const day = luandaDay();
    const { template, seed } = await challengeFor(app.prisma, day);
    const limitMs = TIME_LIMIT_SECONDS[template.level] * 1000;
    const where = { userId_date: { userId: user.id, date: dayToDate(day) } };

    // Reloading the page returns the same question with the original
    // deadline instead of restarting the clock.
    const existing = await app.prisma.dailyResult.findUnique({ where, include: { variant: true } });
    if (existing) {
      const deadline = existing.startedAt.getTime() + limitMs;
      if (existing.answeredAt || isLate(Date.now() - existing.startedAt.getTime(), limitMs)) {
        throw new HttpError(409, "already-played");
      }
      const question = { variantId: existing.variantId, ...(existing.variant.payload as object) };
      return { question: question as PublicQuestion, deadline, serverNow: Date.now() };
    }

    const question = await createVariant(app.prisma, template, seed, hashString(user.id + day));
    const result = await app.prisma.dailyResult.create({
      data: { userId: user.id, date: dayToDate(day), variantId: question.variantId },
    });
    return {
      question,
      deadline: result.startedAt.getTime() + limitMs,
      serverNow: Date.now(),
    };
  });

  app.post("/daily/answer", async (request): Promise<DailyReveal> => {
    const user = requireUser(request);
    const { variantId, value, tabHiddenCount } = dailyAnswerBodySchema.parse(request.body);
    const day = luandaDay();
    const where = { userId_date: { userId: user.id, date: dayToDate(day) } };

    const result = await app.prisma.dailyResult.findUnique({ where });
    if (!result || result.variantId !== variantId) throw new HttpError(404, "question-not-found");
    if (result.answeredAt) throw new HttpError(409, "already-played");

    const { template, key } = await loadVariant(app.prisma, variantId);
    const now = new Date();
    const limitMs = TIME_LIMIT_SECONDS[template.level] * 1000;
    const elapsedMs = now.getTime() - result.startedAt.getTime();
    const correct = isCorrect(template.type, key, value) && !isLate(elapsedMs, limitMs);
    const points = applyTabPenalty(timedPoints({ correct, elapsedMs, limitMs }), tabHiddenCount);

    // The answeredAt: null condition makes a double submit fail instead of
    // scoring twice.
    const { count } = await app.prisma.dailyResult.updateMany({
      where: { userId: user.id, date: dayToDate(day), answeredAt: null },
      data: { answeredAt: now, correct, elapsedMs, points },
    });
    if (count === 0) throw new HttpError(409, "already-played");

    await app.prisma.answer.create({
      data: {
        userId: user.id,
        variantId,
        mode: "DAILY",
        value: value as Prisma.InputJsonValue,
        correct,
        points,
        sentAt: result.startedAt,
        receivedAt: now,
        elapsedMs,
        tabHidden: tabHiddenCount,
      },
    });
    await recordScore(app, day, user.id, points);
    const { rank, players } = await rankOf(app, day, user.id);

    return {
      correct,
      answer: key.answer,
      explanation: key.explanation,
      points,
      elapsedMs,
      rank,
      players,
    };
  });

  app.get("/daily/leaderboard", async (request) => {
    const { date, limit } = leaderboardQuerySchema.parse(request.query);
    const day = date ?? luandaDay();
    return { date: day, entries: await topPlayers(app, day, limit) };
  });
}
