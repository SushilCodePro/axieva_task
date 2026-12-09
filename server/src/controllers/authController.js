import * as authService from "../services/authService.js";
import { setAuthCookies, clearAuthCookies } from "../utils/cookies.js";

// tokens only go in cookies, never in the body
export const login = async (req, res) => {
  const { user, accessToken, refreshToken } = await authService.login(req.body);
  setAuthCookies(res, { accessToken, refreshToken });
  res.json({ data: { user } });
};

export const refresh = async (req, res) => {
  try {
    const tokens = await authService.refresh(req.cookies.refreshToken);
    setAuthCookies(res, tokens);
    res.status(204).end();
  } catch (err) {
    // session is over, remove the cookies too (not on other errors like db down)
    if (err.code === "INVALID_REFRESH_TOKEN") clearAuthCookies(res);
    throw err;
  }
};

export const logout = async (req, res) => {
  await authService.logout(req.cookies.refreshToken);
  clearAuthCookies(res);
  res.status(204).end();
};
