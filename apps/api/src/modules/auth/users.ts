import { randomInt } from "node:crypto";
import type { PrismaClient } from "../../generated/prisma/client";

const MAX_USERNAME = 24;

function slugify(value: string): string {
  const slug = value
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_USERNAME - 5);
  return slug || "dev";
}

export async function availableUsername(prisma: PrismaClient, wanted: string): Promise<string> {
  const base = slugify(wanted);
  let candidate = base;
  for (let attempt = 0; attempt < 10; attempt++) {
    const taken = await prisma.user.findUnique({ where: { username: candidate } });
    if (!taken) return candidate;
    candidate = `${base}-${randomInt(1000, 9999)}`;
  }
  throw new Error(`Could not find a free username for "${wanted}"`);
}
