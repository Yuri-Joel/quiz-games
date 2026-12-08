import { findTemplates, isCorrect, templates } from "@kamba/questions";
import {
  LEVELS,
  TOPICS,
  answerBodySchema,
  arcadeQuestionBodySchema,
  type Reveal,
  type Track,
} from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { randomInt } from "node:crypto";
import type { Prisma } from "../../generated/prisma/client";
import { HttpError } from "../../lib/http-error";
import { randomSeed } from "../../lib/tokens";
import { ARCADE_POINTS } from "../../scoring/points";
import { createVariant, loadVariant } from "../questions/service";

const tracks: Track[] = TOPICS.map((topic) => ({
  topic,
  levels: LEVELS.map((level) => ({
    level,
    count: templates.filter((t) => t.topic === topic && t.level === level).length,
  })).filter((entry) => entry.count > 0),
}));

export async function arcadeRoutes(app: FastifyInstance) {
  app.get("/arcade/tracks", async () => tracks);

  app.post("/arcade/questions", async (request) => {
    const { topic, level, previousTemplateId } = arcadeQuestionBodySchema.parse(request.body);
    const pool = findTemplates({ topic, level });
    if (pool.length === 0) throw new HttpError(404, "no-questions");

    const fresh = pool.length > 1 ? pool.filter((t) => t.id !== previousTemplateId) : pool;
    const template = fresh[randomInt(fresh.length)]!;
    const seed = randomSeed();
    return createVariant(app.prisma, template, seed, seed);
  });

  app.post("/arcade/answers", async (request): Promise<Reveal> => {
    const { variantId, value } = answerBodySchema.parse(request.body);
    const { variant, template, key } = await loadVariant(app.prisma, variantId);
    const correct = isCorrect(template.type, key, value);

    if (request.user) {
      await app.prisma.answer.create({
        data: {
          userId: request.user.id,
          variantId,
          mode: "ARCADE",
          value: value as Prisma.InputJsonValue,
          correct,
          points: correct ? ARCADE_POINTS : 0,
          sentAt: variant.createdAt,
          elapsedMs: Date.now() - variant.createdAt.getTime(),
        },
      });
    }

    return { correct, answer: key.answer, explanation: key.explanation };
  });
}
