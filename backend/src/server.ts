import { createApp } from "./app";
import { closeDatabase, testDatabase } from "./config/database";
import { env } from "./config/env";
import { log } from "./utils/logger";

async function start() {
  await testDatabase();

  const app = createApp();
  const server = app.listen(env.PORT, () => {
    log("info", "Backend running", { url: `http://localhost:${env.PORT}`, env: env.NODE_ENV });
  });

  // Graceful shutdown: stop accepting requests, let in-flight ones finish, then close the MySQL pool.
  const shutdown = (signal: string) => {
    log("info", "Shutting down", { signal });
    server.close(async () => {
      await closeDatabase();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10_000).unref();
  };
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((error) => {
  log("error", "Startup failed", { message: error instanceof Error ? error.message : String(error) });
  process.exit(1);
});
