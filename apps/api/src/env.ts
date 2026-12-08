import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  API_PORT: z.coerce.number().int().default(4000),
  WEB_URL: z.url(),
  DATABASE_URL: z.string().min(1),
  REDIS_URL: z.string().min(1),
  COOKIE_SECURE: z.stringbool().default(false),
  // Lower it locally to test a room without four browsers. Keep 4 in production.
  ROOM_MIN_PLAYERS: z.coerce.number().int().min(1).max(8).default(4),
  // Capacity of one API process. Beyond these, players wait in a queue.
  MAX_ROOMS: z.coerce.number().int().min(1).default(50),
  MAX_PRIVATE_ROOMS: z.coerce.number().int().min(0).default(20),
  MAX_ONLINE_PLAYERS: z.coerce.number().int().min(1).default(400),
});

export type Env = z.infer<typeof envSchema>;

export function loadEnv(source: NodeJS.ProcessEnv = process.env): Env {
  const result = envSchema.safeParse(source);
  if (!result.success) {
    const problems = result.error.issues.map((i) => `  ${i.path.join(".")}: ${i.message}`);
    throw new Error(`Invalid environment variables:\n${problems.join("\n")}`);
  }
  return result.data;
}
