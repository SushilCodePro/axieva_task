import { accessTtlSec, refreshTtlMs } from "./tokens.js";

const ACCESS_PATH = "/api";
// refresh cookie only goes to auth routes, not every api call
const REFRESH_PATH = "/api/auth";

const baseOptions = () => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "strict",
});

export const setAuthCookies = (res, { accessToken, refreshToken }) => {
  res.cookie("accessToken", accessToken, {
    ...baseOptions(),
    path: ACCESS_PATH,
    maxAge: accessTtlSec() * 1000,
  });
  res.cookie("refreshToken", refreshToken, {
    ...baseOptions(),
    path: REFRESH_PATH,
    maxAge: refreshTtlMs(),
  });
};

// path must match, else browser keeps the old cookie
export const clearAuthCookies = (res) => {
  res.clearCookie("accessToken", { ...baseOptions(), path: ACCESS_PATH });
  res.clearCookie("refreshToken", { ...baseOptions(), path: REFRESH_PATH });
};
