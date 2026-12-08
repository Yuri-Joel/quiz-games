import cookie from "@fastify/cookie";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import Fastify from "fastify";
import { ZodError } from "zod";
import type { Env } from "./env";
import { HttpError } from "./lib/http-error";
import { arcadeRoutes } from "./modules/arcade/routes";
import { authRoutes } from "./modules/auth/routes";
import { dailyRoutes } from "./modules/daily/routes";
import { roomSockets } from "./modules/rooms/socket";
import { syncTemplates } from "./modules/questions/service";
import { dbPlugin } from "./plugins/db";
import { sessionPlugin } from "./plugins/session";

declare module "fastify" {
  interface FastifyInstance {
    env: Env;
  }
}

export async function buildServer(env: Env) {
  const app = Fastify({
    logger: { level: env.NODE_ENV === "production" ? "info" : "debug" },
    trustProxy: true,
  });

  app.decorate("env", env);

  app.setErrorHandler((error, request, reply) => {
    if (error instanceof ZodError) {
      return reply.status(400).send({ error: "invalid-request", issues: error.issues });
    }
    if (error instanceof HttpError) {
      return reply.status(error.statusCode).send({ error: error.code });
    }
    const status = (error as { statusCode?: number }).statusCode;
    if (status && status < 500) {
      return reply.status(status).send({ error: (error as Error).message });
    }
    request.log.error(error);
    return reply.status(500).send({ error: "internal" });
  });

  await app.register(cors, { origin: env.WEB_URL, credentials: true });
  await app.register(cookie);
  await app.register(rateLimit, { max: 120, timeWindow: "1 minute" });
  await app.register(dbPlugin);
  await app.register(sessionPlugin);

  await syncTemplates(app.prisma);

  app.get("/health", async () => ({ ok: true }));
  await app.register(authRoutes);
  await app.register(arcadeRoutes);
  await app.register(dailyRoutes);
  await app.register(roomSockets);

  return app;
}
