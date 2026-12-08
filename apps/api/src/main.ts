import { loadEnv } from "./env";
import { buildServer } from "./server";

const env = loadEnv();
const app = await buildServer(env);

for (const signal of ["SIGINT", "SIGTERM"] as const) {
  process.once(signal, () => {
    void app.close().then(() => process.exit(0));
  });
}

await app.listen({ port: env.API_PORT, host: "0.0.0.0" });
