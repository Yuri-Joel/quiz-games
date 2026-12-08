import type { FastifyReply, FastifyRequest } from "fastify";
import fp from "fastify-plugin";
import { HttpError } from "../lib/http-error";
import { createToken, hashToken } from "../lib/tokens";

export const SESSION_COOKIE = "kamba_session";
const SESSION_DAYS = 30;

export interface SessionUser {
  id: string;
  username: string;
  displayName: string;
  avatarUrl: string | null;
  githubLogin: string | null;
}

declare module "fastify" {
  interface FastifyRequest {
    user: SessionUser | null;
  }
  interface FastifyInstance {
    startSession: (reply: FastifyReply, userId: string) => Promise<void>;
    endSession: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

export function requireUser(request: FastifyRequest): SessionUser {
  if (!request.user) throw new HttpError(401, "not-authenticated");
  return request.user;
}

export const sessionPlugin = fp(async (app) => {
  const cookieOptions = {
    path: "/",
    httpOnly: true,
    sameSite: "lax" as const,
    secure: app.env.COOKIE_SECURE,
  };

  app.decorateRequest("user", null);

  app.addHook("onRequest", async (request) => {
    const token = request.cookies[SESSION_COOKIE];
    if (!token) return;

    const session = await app.prisma.session.findUnique({
      where: { id: hashToken(token) },
      select: {
        expiresAt: true,
        user: {
          select: {
            id: true,
            username: true,
            displayName: true,
            avatarUrl: true,
            githubLogin: true,
          },
        },
      },
    });
    if (session && session.expiresAt > new Date()) {
      request.user = session.user;
    }
  });

  app.decorate("startSession", async (reply: FastifyReply, userId: string) => {
    const token = createToken();
    const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
    await app.prisma.session.create({ data: { id: hashToken(token), userId, expiresAt } });
    reply.setCookie(SESSION_COOKIE, token, { ...cookieOptions, expires: expiresAt });
  });

  app.decorate("endSession", async (request: FastifyRequest, reply: FastifyReply) => {
    const token = request.cookies[SESSION_COOKIE];
    if (token) {
      await app.prisma.session.deleteMany({ where: { id: hashToken(token) } });
    }
    reply.clearCookie(SESSION_COOKIE, cookieOptions);
  });
});
