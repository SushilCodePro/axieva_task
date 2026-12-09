// must be the first import, other files read process.env when they load
import "dotenv/config";
import { connectDB, disconnectDB } from "./config/db.js";
import { createApp } from "./app.js";

// errors outside any request (timers, events, forgotten awaits)
process.on("unhandledRejection", (reason) => {
  console.error("Unhandled promise rejection:", reason);
});

// app state can be broken after this, so log and exit
process.on("uncaughtException", (err) => {
  console.error("Uncaught exception:", err);
  process.exit(1);
});

// stop early if something important is missing in .env
const checkEnv = () => {
  const required = ["MONGO_URI", "JWT_ACCESS_SECRET", "CLIENT_ORIGIN"];
  const missing = required.filter((key) => !process.env[key]);

  if (missing.length) {
    console.error("Missing in .env:", missing.join(", "));
    process.exit(1);
  }
  if (process.env.JWT_ACCESS_SECRET.length < 32) {
    console.error("JWT_ACCESS_SECRET is too short, use at least 32 chars");
    process.exit(1);
  }
};

const start = async () => {
  checkEnv();

  // mongo is required, no point running without it
  try {
    await connectDB();
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
    process.exit(1);
  }

  const port = process.env.PORT || 4000;
  const app = createApp();
  const server = app.listen(port, () => {
    console.log(`API running on http://localhost:${port}`);
  });

  // close things cleanly on ctrl+c / kill
  let closing = false;
  const shutdown = (signal) => {
    if (closing) return;
    closing = true;
    console.log(`${signal} received, closing...`);

    server.close(async () => {
      await disconnectDB();
      process.exit(0);
    });

    // force exit if something hangs
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
};

start();
