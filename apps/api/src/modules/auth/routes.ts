import { emailLoginBodySchema } from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { HttpError } from "../../lib/http-error";
import { createToken } from "../../lib/tokens";
import { requireUser } from "../../plugins/session";
import { createLoginToken, createMailer, userFromLoginToken } from "./email";
import { authorizeUrl, userFromGithub } from "./github";

const STATE_COOKIE = "kamba_oauth_state";

const returnToSchema = z
  .string()
  .regex(/^\/(?!\/)/)
  .max(200)
  .catch("/");

const callbackQuerySchema = z.object({ code: z.string(), state: z.string() });
const verifyQuerySchema = z.object({ token: z.string() });

export async function authRoutes(app: FastifyInstance) {
  const { env } = app;
  const sendLoginLink = createMailer(env);
  const githubCallback = `${env.API_URL}/auth/github/callback`;

  app.get("/auth/github", async (request, reply) => {
    if (!env.GITHUB_CLIENT_ID) throw new HttpError(503, "github-not-configured");
    const returnTo = returnToSchema.parse((request.query as { next?: string }).next);
    const state = createToken();
    reply.setCookie(STATE_COOKIE, `${state}|${returnTo}`, {
      path: "/auth/github",
      httpOnly: true,
      sameSite: "lax",
      secure: env.COOKIE_SECURE,
      signed: true,
      maxAge: 600,
    });
    return reply.redirect(authorizeUrl(env.GITHUB_CLIENT_ID, githubCallback, state));
  });

  app.get("/auth/github/callback", async (request, reply) => {
    const { code, state } = callbackQuerySchema.parse(request.query);
    const cookie = request.unsignCookie(request.cookies[STATE_COOKIE] ?? "");
    reply.clearCookie(STATE_COOKIE, { path: "/auth/github" });

    const [expectedState, returnTo] = cookie.valid && cookie.value ? cookie.value.split("|") : [];
    if (!expectedState || expectedState !== state) {
      return reply.redirect(`${env.WEB_URL}/entrar?erro=github`);
    }

    const userId = await userFromGithub(app.prisma, code, {
      clientId: env.GITHUB_CLIENT_ID,
      clientSecret: env.GITHUB_CLIENT_SECRET,
    });
    await app.startSession(reply, userId);
    return reply.redirect(`${env.WEB_URL}${returnTo ?? "/"}`);
  });

  app.post(
    "/auth/email",
    { config: { rateLimit: { max: 5, timeWindow: "10 minutes" } } },
    async (request, reply) => {
      const { email } = emailLoginBodySchema.parse(request.body);
      const token = await createLoginToken(app.prisma, email.toLowerCase());
      await sendLoginLink(email, `${env.API_URL}/auth/email/verify?token=${token}`);
      return reply.status(204).send();
    },
  );

  app.get("/auth/email/verify", async (request, reply) => {
    const { token } = verifyQuerySchema.parse(request.query);
    try {
      const userId = await userFromLoginToken(app.prisma, token);
      await app.startSession(reply, userId);
      return reply.redirect(`${env.WEB_URL}/`);
    } catch (error) {
      if (error instanceof HttpError) {
        return reply.redirect(`${env.WEB_URL}/entrar?erro=link`);
      }
      throw error;
    }
  });

  app.post("/auth/logout", async (request, reply) => {
    await app.endSession(request, reply);
    return reply.status(204).send();
  });

  app.get("/me", async (request) => requireUser(request));
}
