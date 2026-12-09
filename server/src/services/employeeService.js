import { User } from "../models/User.js";
import { RefreshToken } from "../models/RefreshToken.js";
import { AppError } from "../utils/AppError.js";
import { getProfile, getProfiles } from "./externalProfileService.js";

// db data + external data in one object
// fields listed one by one, so a new secret field in the model can't leak
export const toEmployee = (user, ext) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
  role: user.role,
  employeeCode: user.employeeCode,
  department: user.department,
  designation: user.designation,
  joiningDate: user.joiningDate,
  isActive: user.isActive,
  external: ext.status === "OK" ? ext.data : null,
  externalStatus: ext.status,
});

// code comes from authenticate, so db and api can start together
export const getMe = async ({ id, employeeCode }) => {
  const [user, ext] = await Promise.all([User.findById(id).lean(), getProfile(employeeCode)]);
  if (!user) throw AppError.notFound("Employee not found");

  return toEmployee(user, ext);
};

// code is in the url, so here too db and api can start together
export const getByCode = async (code) => {
  const [user, ext] = await Promise.all([User.findOne({ employeeCode: code }).lean(), getProfile(code)]);
  if (!user) throw AppError.notFound("Employee not found");

  return toEmployee(user, ext);
};

// hr directory: codes come from the db, so db first, then all api calls in parallel
export const listEmployees = async () => {
  const users = await User.find().sort({ employeeCode: 1 }).lean();
  const profiles = await getProfiles(users.map((u) => u.employeeCode));

  return users.map((u) => toEmployee(u, profiles.get(u.employeeCode)));
};

export const updateEmployee = async (code, changes, editorCode) => {
  // hr locking themselves out by mistake
  if (code === editorCode && changes.isActive === false) {
    throw AppError.badRequest("You cannot deactivate your own account");
  }

  const update = { $set: changes };
  // deactivate = old access tokens die at once (tokenVersion check in authenticate)
  if (changes.isActive === false) update.$inc = { tokenVersion: 1 };

  const [user, ext] = await Promise.all([
    User.findOneAndUpdate({ employeeCode: code }, update, { returnDocument: "after", runValidators: true }).lean(),
    getProfile(code),
  ]);
  if (!user) throw AppError.notFound("Employee not found");

  // and no new access tokens from refresh either
  if (changes.isActive === false) {
    await RefreshToken.updateMany({ userId: user._id, revokedAt: null }, { revokedAt: new Date() });
  }

  return toEmployee(user, ext);
};
