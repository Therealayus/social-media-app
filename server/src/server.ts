import http from "http";
import app from "./app";
import { env } from "./config/env";
import { checkDbConnection } from "./config/db";
import { initSocket } from "./socket";

async function bootstrap() {
  const server = http.createServer(app);

  await initSocket(server);

  server.listen(env.PORT, async () => {
    console.log(`🚀 Server running on port ${env.PORT}`);
    await checkDbConnection();
  });
}

bootstrap();
