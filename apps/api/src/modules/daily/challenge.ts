import { getTemplate, hashString, templates, type Template } from "@kamba/questions";
import type { PrismaClient } from "../../generated/prisma/client";
import { dayToDate } from "../../lib/dates";

export interface DailyChallenge {
  day: string;
  template: Template;
  seed: number;
}

// The pick depends only on the date, so every API instance agrees on the
// question even before the row exists.
export async function challengeFor(prisma: PrismaClient, day: string): Promise<DailyChallenge> {
  const date = dayToDate(day);
  const existing = await prisma.dailyChallenge.findUnique({ where: { date } });
  const stored = existing && getTemplate(existing.templateId);
  if (existing && stored) return { day, template: stored, seed: existing.seed };

  const template = templates[hashString(`daily-template:${day}`) % templates.length]!;
  const seed = hashString(`daily-seed:${day}`) >>> 1;
  await prisma.dailyChallenge.upsert({
    where: { date },
    create: { date, templateId: template.id, seed },
    update: {},
  });
  return { day, template, seed };
}
