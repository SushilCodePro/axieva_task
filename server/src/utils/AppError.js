// our own error with http status + error code
// throw it anywhere, errorHandler turns it into a json response
export class AppError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }

  // shortcuts for common errors
  static badRequest = (msg = "Invalid request") => new AppError(400, "VALIDATION_ERROR", msg);

  static unauthorized = (code = "UNAUTHORIZED", msg = "Please login first") => new AppError(401, code, msg);

  static forbidden = (msg = "You don't have access to this") => new AppError(403, "FORBIDDEN", msg);

  static notFound = (msg = "Not found") => new AppError(404, "NOT_FOUND", msg);

  static conflict = (msg = "Already exists") => new AppError(409, "CONFLICT", msg);
}
