import crypto from "node:crypto";
import bcrypt from "bcrypt";
import { User } from "../models/User.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { AppError } from "../utils/AppError.js";
import { signAccessToken, createRefreshToken, hashToken, refreshTtlMs } from "../utils/tokens.js";

const BCRYPT_ROUNDS = 12;

// used when email is not found, so compare still takes the same time
const dummyHash = bcrypt.hash("dummy-password-for-timing", BCRYPT_ROUNDS);

// only safe fields go to client, never passwordHash / tokenVersion
const toPublicUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
});

// new access token + new refresh token (hash saved in db)
const issueTokens = async (user, familyId) => {
  const refreshToken = createRefreshToken();
  await RefreshToken.create({
    tokenHash: hashToken(refreshToken),
    userId: user._id,
    familyId,
    expiresAt: new Date(Date.now() + refreshTtlMs()),
  });
  return { accessToken: signAccessToken(user), refreshToken };
};

export const login = async ({ email, password }) => {
  const user = await User.findOne({ emailLower: email.toLowerCase() }).select("+passwordHash").lean();

  // always run compare, even if user is missing (no email guessing by timing)
  const ok = await bcrypt.compare(password, user ? user.passwordHash : await dummyHash);

  // same message for every case, so attacker can't tell which part was wrong
  if (!user || !ok || !user.isActive) {
    throw AppError.unauthorized("INVALID_CREDENTIALS", "Invalid email or password");
  }

  // each login starts a new token family
  const tokens = await issueTokens(user, crypto.randomUUID());
  return { user: toPublicUser(user), ...tokens };
};

const invalidRefresh = () => AppError.unauthorized("INVALID_REFRESH_TOKEN", "Session expired, please login again");

// revoke every still-active token from one login
const revokeFamily = (familyId) =>
  RefreshToken.updateMany({ familyId, revokedAt: null }, { revokedAt: new Date() });

export const refresh = async (rawToken) => {
  if (!rawToken) throw invalidRefresh();
  const tokenHash = hashToken(rawToken);

  // find + revoke in one step, so two requests with same token can't both pass
  const current = await RefreshToken.findOneAndUpdate(
    { tokenHash, revokedAt: null, expiresAt: { $gt: new Date() } },
    { revokedAt: new Date() }
  ).lean();

  if (!current) {
    // token is known but already used = someone copied it, kill the whole login family
    const used = await RefreshToken.findOne({ tokenHash }).select("familyId revokedAt").lean();
    if (used?.revokedAt) await revokeFamily(used.familyId);
    throw invalidRefresh();
  }

  const user = await User.findById(current.userId).lean();
  if (!user || !user.isActive) throw invalidRefresh();

  // new pair, same family as the old token
  return issueTokens(user, current.familyId);
};

// no error even if cookie is missing or unknown, logout should always work
export const logout = async (rawToken) => {
  if (!rawToken) return;
  const token = await RefreshToken.findOne({ tokenHash: hashToken(rawToken) }).select("familyId").lean();
  if (token) await revokeFamily(token.familyId);
};
