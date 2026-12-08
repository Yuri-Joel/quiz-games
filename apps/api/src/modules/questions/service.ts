import type { AnswerKey, Template } from "@kamba/questions";
import { getTemplate, instantiate, templates } from "@kamba/questions";
import type { PublicQuestion } from "@kamba/shared";
import type { Prisma, PrismaClient } from "../../generated/prisma/client";
import type { Level, QuestionType, Topic } from "../../generated/prisma/enums";
import { toDbEnum } from "../../lib/enums";
import { HttpError } from "../../lib/http-error";

// Keeps the QuestionTemplate table in step with packages/questions. Runs on
// boot; templates removed from the repository are deactivated, not deleted,
// because old answers still point at them.
export async function syncTemplates(prisma: PrismaClient): Promise<void> {
  const ids = templates.map((t) => t.id);
  await prisma.$transaction([
    ...templates.map((t) => {
      const data = {
        version: t.version,
        level: toDbEnum<Level>(t.level),
        topic: toDbEnum<Topic>(t.topic),
        type: toDbEnum<QuestionType>(t.type),
        active: true,
      };
      return prisma.questionTemplate.upsert({
        where: { id: t.id },
        create: { id: t.id, ...data },
        update: data,
      });
    }),
    prisma.questionTemplate.updateMany({
      where: { id: { notIn: ids } },
      data: { active: false },
    }),
  ]);
}

export async function createVariant(
  prisma: PrismaClient,
  template: Template,
  seed: number,
  shuffleSeed: number,
): Promise<PublicQuestion> {
  const { question, key } = instantiate(template, seed, shuffleSeed);
  const variant = await prisma.questionVariant.create({
    data: {
      templateId: template.id,
      templateVersion: template.version,
      seed,
      shuffleSeed,
      payload: question as Prisma.InputJsonValue,
      answer: key as unknown as Prisma.InputJsonValue,
    },
  });
  return { variantId: variant.id, ...question };
}

export async function loadVariant(prisma: PrismaClient, variantId: string) {
  const variant = await prisma.questionVariant.findUnique({ where: { id: variantId } });
  const template = variant && getTemplate(variant.templateId);
  if (!variant || !template) throw new HttpError(404, "question-not-found");
  return { variant, template, key: variant.answer as unknown as AnswerKey };
}
