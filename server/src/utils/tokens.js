import crypto from "node:crypto";
import jwt from "jsonwebtoken";

const ISSUER = "profile-aggregator";
const AUDIENCE = "profile-aggregator-web";

export const accessTtlSec = () => Number(process.env.ACCESS_TOKEN_TTL_SEC) || 900;
export const refreshTtlMs = () => (Number(process.env.REFRESH_TOKEN_TTL_DAYS) || 7) * 24 * 60 * 60 * 1000;

// access token = short jwt, only user id + tokenVersion (role is read from db)
export const signAccessToken = (user) =>
  jwt.sign({ sub: user._id.toString(), tv: user.tokenVersion }, process.env.JWT_ACCESS_SECRET, {
    algorithm: "HS256",
    expiresIn: accessTtlSec(),
    issuer: ISSUER,
    audience: AUDIENCE,
  });

export const verifyAccessToken = (token) =>
  jwt.verify(token, process.env.JWT_ACCESS_SECRET, {
    algorithms: ["HS256"],
    issuer: ISSUER,
    audience: AUDIENCE,
  });

// refresh token = random bytes, not a jwt
export const createRefreshToken = () => crypto.randomBytes(64).toString("hex");

// sha-256 is enough here, token is random so it can't be guessed
export const hashToken = (token) => crypto.createHash("sha256").update(token).digest("hex");
