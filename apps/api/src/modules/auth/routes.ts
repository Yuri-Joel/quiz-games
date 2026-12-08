import { loginBodySchema, maskEmail, type User } from "@kamba/shared";
import type { FastifyInstance } from "fastify";
import { requireUser, type SessionUser } from "../../plugins/session";

function toUser({ id, email }: SessionUser): User {
  return { id, email, handle: maskEmail(email) };
}

export async function authRoutes(app: FastifyInstance) {
  // E-mail only, no password and no confirmation link: the point is to be
  // playing a few seconds after opening the page.
  app.post(
    "/auth/login",
    { config: { rateLimit: { max: 10, timeWindow: "10 minutes" } } },
    async (request, reply): Promise<User> => {
      const email = loginBodySchema.parse(request.body).email.trim().toLowerCase();
      const user = await app.prisma.user.upsert({
        where: { email },
        create: { email },
        update: {},
        select: { id: true, email: true },
      });
      await app.startSession(reply, user.id);
      return toUser(user);
    },
  );

  app.post("/auth/logout", async (request, reply) => {
    await app.endSession(request, reply);
    return reply.status(204).send();
  });

  app.get("/me", async (request) => toUser(requireUser(request)));
}
