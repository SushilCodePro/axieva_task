import express from "express";
import helmet from "helmet";
import cors from "cors";
import cookieParser from "cookie-parser";
import { originCheck } from "./middleware/originCheck.js";
import { notFound, errorHandler } from "./middleware/errorHandler.js";
import authRoutes from "./routes/authRoutes.js";
import employeeRoutes from "./routes/employeeRoutes.js";
import mockExternalApi from "./mock/mockExternalApi.js";

export const createApp = () => {
  const app = express();

  app.use(helmet());
  app.use(cors({ origin: process.env.CLIENT_ORIGIN, credentials: true }));

  app.use(express.json({ limit: "10kb" }));
  app.use(cookieParser());

  app.use(originCheck);

  // fake third-party api, set EXTERNAL_API_BASE_URL to use a real one
  app.use("/mock-api", mockExternalApi);

  app.use("/api/auth", authRoutes);
  app.use("/api/employees", employeeRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
};
