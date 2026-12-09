import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { User } from "../models/User.js";
import { AppError } from "../utils/AppError.js";
import { verifyAccessToken } from "../utils/tokens.js";
import { PERMISSIONS, ROLE_PERMISSIONS } from "../config/permissions.js";

export const authenticate = async (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) throw AppError.unauthorized();

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err instanceof jwt.TokenExpiredError) {
      throw AppError.unauthorized("TOKEN_EXPIRED", "Access token expired");
    }
    throw AppError.unauthorized();
  }

  if (!mongoose.isValidObjectId(payload.sub)) throw AppError.unauthorized();

  // role comes from db, not token, so a role change works at once
  const user = await User.findById(payload.sub).select("role isActive tokenVersion employeeCode").lean();

  // tokenVersion bump in db = every old access token dies
  if (!user || !user.isActive || user.tokenVersion !== payload.tv) {
    throw AppError.unauthorized();
  }

  req.user = { id: user._id.toString(), role: user.role, employeeCode: user.employeeCode };
  next();
};

// unknown role = empty list = no access
const can = (role, permission) => (ROLE_PERMISSIONS[role] ?? []).includes(permission);

export const requirePermission = (permission) => (req, res, next) => {
  if (!can(req.user?.role, permission)) throw AppError.forbidden();
  next();
};

// own record needs EMP_READ_OWN, someone else's needs EMP_READ_ANY
// run after validate(..., "params") so the code is clean
export const requireSelfOrAny = (req, res, next) => {
  const isSelf = req.valid?.params?.code === req.user?.employeeCode;
  const needed = isSelf ? PERMISSIONS.EMP_READ_OWN : PERMISSIONS.EMP_READ_ANY;
  if (!can(req.user?.role, needed)) throw AppError.forbidden();
  next();
};
