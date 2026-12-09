import { ZodError } from "zod";
import mongoose from "mongoose";
import { AppError } from "../utils/AppError.js";

// any route that didn't match ends up here
export const notFound = (req, res, next) => {
  next(AppError.notFound("Route not found"));
};

const sendError = (res, status, code, message, details) => {
  const error = { code, message };
  if (details) error.details = details;
  res.status(status).json({ error });
};

// note: express needs all 4 params to know this is an error handler
export const errorHandler = (err, req, res, next) => {
  // errors we throw ourselves
  if (err instanceof AppError) {
    return sendError(res, err.status, err.code, err.message);
  }

  // bad body / query / params
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({ path: i.path.join("."), message: i.message }));
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid request", details);
  }

  // express.json() errors
  if (err.type === "entity.parse.failed") {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid JSON body");
  }
  if (err.type === "entity.too.large") {
    return sendError(res, 400, "VALIDATION_ERROR", "Request body too large");
  }

  // mongo errors
  if (err instanceof mongoose.Error.CastError) {
    return sendError(res, 400, "VALIDATION_ERROR", "Invalid id");
  }
  if (err.code === 11000) {
    return sendError(res, 409, "CONFLICT", "Already exists");
  }

  // anything else is a bug - log full error, but don't leak it to client
  console.error("Unhandled error:", err);
  return sendError(res, 500, "INTERNAL_ERROR", "Something went wrong");
};
