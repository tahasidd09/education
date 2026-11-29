import { createApp } from "@/app";
import { env } from "@/config/env";
import { prisma } from "@/config/prisma";

async function main() {
  await prisma.$connect();

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`🚀 EduCore ERP API listening on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

main().catch((err) => {
  console.error("Fatal error during startup:", err);
  process.exit(1);
});
