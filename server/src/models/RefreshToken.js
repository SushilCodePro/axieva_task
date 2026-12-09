import mongoose from "mongoose";

const refreshTokenSchema = new mongoose.Schema(
  {
    // only the sha-256 hash is saved, raw token lives in the cookie
    tokenHash: { type: String, required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    // same id for all tokens from one login, used for reuse detection
    familyId: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    // set when token is rotated / logged out / family revoked
    revokedAt: { type: Date, default: null },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    strict: "throw",
    collection: "pa_refresh_tokens",
  }
);

refreshTokenSchema.index({ tokenHash: 1 }, { unique: true });
refreshTokenSchema.index({ familyId: 1 });
refreshTokenSchema.index({ userId: 1 });

// mongo deletes the doc by itself once expiresAt has passed
refreshTokenSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RefreshToken = mongoose.model("RefreshToken", refreshTokenSchema);
