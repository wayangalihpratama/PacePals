import express from "express";
import healthRouter from "./routes/health";
import authRouter from "./routes/auth";
import syncRouter from "./routes/sync";

/**
 * Factory function that creates and configures the Express app.
 * Exported separately from index.ts so tests can import the app
 * without triggering server.listen().
 */
export function createApp() {
  const app = express();

  app.use(express.json());

  // Routes
  app.use("/", healthRouter);
  app.use("/api/v1/auth", authRouter);
  app.use("/api/v1/sync", syncRouter);

  return app;
}
