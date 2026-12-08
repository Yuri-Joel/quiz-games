import nodemailer from "nodemailer";
import type { Env } from "../../env";
import type { PrismaClient } from "../../generated/prisma/client";
import { HttpError } from "../../lib/http-error";
import { createToken, hashToken } from "../../lib/tokens";
import { availableUsername } from "./users";

const LINK_MINUTES = 15;

export function createMailer(env: Env) {
  const transport = nodemailer.createTransport({
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    secure: env.SMTP_PORT === 465,
    auth: env.SMTP_USER ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
  });

  return async function sendLoginLink(email: string, link: string) {
    await transport.sendMail({
      from: env.MAIL_FROM,
      to: email,
      subject: "O teu link para entrar no Kamba",
      text: [
        "Olá,",
        "",
        `Usa este link para entrar no Kamba. É válido durante ${LINK_MINUTES} minutos e só funciona uma vez:`,
        "",
        link,
        "",
        "Se não pediste para entrar, ignora este e-mail.",
        "",
        "Kamba, uma solução Suez Inovações",
      ].join("\n"),
    });
  };
}

export async function createLoginToken(prisma: PrismaClient, email: string): Promise<string> {
  const token = createToken();
  await prisma.emailLoginToken.create({
    data: {
      tokenHash: hashToken(token),
      email,
      expiresAt: new Date(Date.now() + LINK_MINUTES * 60 * 1000),
    },
  });
  return token;
}

export async function userFromLoginToken(prisma: PrismaClient, token: string): Promise<string> {
  const tokenHash = hashToken(token);
  // deleteMany instead of delete so two clicks on the same link cannot both win.
  const stored = await prisma.emailLoginToken.findUnique({ where: { tokenHash } });
  const { count } = await prisma.emailLoginToken.deleteMany({ where: { tokenHash } });
  if (!stored || count === 0 || stored.expiresAt < new Date()) {
    throw new HttpError(400, "invalid-login-link");
  }

  const existing = await prisma.user.findUnique({ where: { email: stored.email } });
  if (existing) return existing.id;

  const localPart = stored.email.split("@")[0] ?? "dev";
  const user = await prisma.user.create({
    data: {
      email: stored.email,
      username: await availableUsername(prisma, localPart),
      displayName: localPart,
    },
  });
  return user.id;
}
