import mongoose from "mongoose";

export const ROLES = ["EMPLOYEE", "MANAGER", "HR"];

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },

    // email as user typed it (for display), emailLower is used for login + unique check
    email: { type: String, required: true, trim: true, maxlength: 254 },
    emailLower: { type: String, required: true },

    // never returned in queries unless we ask with .select("+passwordHash")
    passwordHash: { type: String, required: true, select: false },

    role: { type: String, enum: ROLES, default: "EMPLOYEE" },
    isActive: { type: Boolean, default: true },

    // bump this to kill all tokens of this user
    tokenVersion: { type: Number, default: 0 },

    // company data, also the key for the external profile api
    employeeCode: { type: String, required: true, trim: true, uppercase: true, match: /^EMP\d{3,}$/ },
    department: { type: String, trim: true, maxlength: 50, default: "" },
    designation: { type: String, trim: true, maxlength: 50, default: "" },
    joiningDate: { type: Date, default: null },
  },
  {
    timestamps: true,
    strict: "throw", // unknown fields = error, not silently ignored
    collection: "pa_users",
  }
);

// keep emailLower in sync with email
// normal function here, arrow fn has no `this`
userSchema.pre("validate", function () {
  if (this.email) this.emailLower = this.email.toLowerCase();
});

userSchema.index({ emailLower: 1 }, { unique: true });
userSchema.index({ employeeCode: 1 }, { unique: true });

export const User = mongoose.model("User", userSchema);
