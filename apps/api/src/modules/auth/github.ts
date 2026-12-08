import { z } from "zod";
import type { PrismaClient } from "../../generated/prisma/client";
import { availableUsername } from "./users";

const tokenResponseSchema = z.object({ access_token: z.string() });

const githubUserSchema = z.object({
  id: z.number(),
  login: z.string(),
  name: z.string().nullable(),
  avatar_url: z.string(),
});

const githubEmailsSchema = z.array(
  z.object({ email: z.string(), primary: z.boolean(), verified: z.boolean() }),
);

interface Credentials {
  clientId: string;
  clientSecret: string;
}

export function authorizeUrl(clientId: string, redirectUri: string, state: string): string {
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    scope: "read:user user:email",
    state,
  });
  return `https://github.com/login/oauth/authorize?${params}`;
}

async function githubGet<T>(path: string, token: string, schema: z.ZodType<T>): Promise<T> {
  const response = await fetch(`https://api.github.com${path}`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json" },
  });
  if (!response.ok) throw new Error(`GitHub ${path} answered ${response.status}`);
  return schema.parse(await response.json());
}

async function exchangeCode(code: string, credentials: Credentials): Promise<string> {
  const response = await fetch("https://github.com/login/oauth/access_token", {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: JSON.stringify({
      client_id: credentials.clientId,
      client_secret: credentials.clientSecret,
      code,
    }),
  });
  return tokenResponseSchema.parse(await response.json()).access_token;
}

// Returns the id of the user to log in, linking by verified e-mail when the
// person already signed up with the e-mail link.
export async function userFromGithub(
  prisma: PrismaClient,
  code: string,
  credentials: Credentials,
): Promise<string> {
  const token = await exchangeCode(code, credentials);
  const profile = await githubGet("/user", token, githubUserSchema);
  const emails = await githubGet("/user/emails", token, githubEmailsSchema);
  const email = emails.find((e) => e.primary && e.verified)?.email.toLowerCase() ?? null;
  const providerAccountId = String(profile.id);

  const account = await prisma.account.findUnique({
    where: { provider_providerAccountId: { provider: "github", providerAccountId } },
  });
  if (account) return account.userId;

  const existing = email ? await prisma.user.findUnique({ where: { email } }) : null;
  if (existing) {
    await prisma.user.update({
      where: { id: existing.id },
      data: {
        githubLogin: profile.login,
        avatarUrl: existing.avatarUrl ?? profile.avatar_url,
        accounts: { create: { provider: "github", providerAccountId } },
      },
    });
    return existing.id;
  }

  const user = await prisma.user.create({
    data: {
      username: await availableUsername(prisma, profile.login),
      displayName: profile.name ?? profile.login,
      email,
      avatarUrl: profile.avatar_url,
      githubLogin: profile.login,
      accounts: { create: { provider: "github", providerAccountId } },
    },
  });
  return user.id;
}
