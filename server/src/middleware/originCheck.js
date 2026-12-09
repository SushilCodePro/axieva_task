import { AppError } from "../utils/AppError.js";

// read-only requests don't change data, so no check needed
const SAFE_METHODS = ["GET", "HEAD", "OPTIONS"];

// csrf guard: write requests must come from our frontend only
// backup for sameSite cookie (sameSite ignores port + subdomain)
export const originCheck = (req, res, next) => {
  if (SAFE_METHODS.includes(req.method)) return next();

  if (req.get("origin") !== process.env.CLIENT_ORIGIN) {
    throw AppError.forbidden("Request origin not allowed");
  }
  next();
};
