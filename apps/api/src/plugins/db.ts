import { PrismaPg } from "@prisma/adapter-pg";
import fp from "fastify-plugin";
import { Redis } from "ioredis";
import { PrismaClient } from "../generated/prisma/client";

declare module "fastify" {
  interface FastifyInstance {
    prisma: PrismaClient;
    redis: Redis;
  }
}

export const dbPlugin = fp(async (app) => {
  const prisma = new PrismaClient({
    adapter: new PrismaPg({ connectionString: app.env.DATABASE_URL }),
  });
  const redis = new Redis(app.env.REDIS_URL, { lazyConnect: true });
  await Promise.all([prisma.$connect(), redis.connect()]);

  app.decorate("prisma", prisma);
  app.decorate("redis", redis);

  app.addHook("onClose", async () => {
    await Promise.all([prisma.$disconnect(), redis.quit()]);
  });
});
