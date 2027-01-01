import mongoose, { Schema, Document, Model } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  organization: string;
  passwordHash: string;
  emailVerified: boolean;
  verificationCodeHash?: string | null;
  verificationCodeExpiresAt?: Date | null;
  twoFactorEnabled: boolean;
  twoFactorSecret?: string;
  twoFactorTempSecret?: string;
  loginEmailAlerts: boolean;
  termsAccepted: boolean;
  termsAcceptedAt?: Date | null;
  termsVersion?: string;
  selectedPlanTier?: "starter" | "pro" | "business" | "enterprise" | null;
  extraSlots: number;
  hasUsedTrial?: boolean;
  paypalCustomerId?: string;
  resetPasswordTokenHash?: string | null;
  resetPasswordExpiresAt?: Date | null;
  lastLoginIp?: string;
  lastLoginLocation?: string;
  lastLoginAt?: Date;
  lastActiveAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      minlength: 2,
      maxlength: 80,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    organization: {
      type: String,
      default: "",
      trim: true,
      maxlength: 100,
    },
    passwordHash: {
      type: String,
      required: true,
    },
    emailVerified: {
      type: Boolean,
      default: true,
    },
    verificationCodeHash: {
      type: String,
      default: null,
    },
    verificationCodeExpiresAt: {
      type: Date,
      default: null,
    },
    twoFactorEnabled: {
      type: Boolean,
      default: false,
    },
    twoFactorSecret: {
      type: String,
      default: "",
    },
    twoFactorTempSecret: {
      type: String,
      default: "",
    },
    loginEmailAlerts: {
      type: Boolean,
      default: true,
    },
    termsAccepted: {
      type: Boolean,
      default: false,
    },
    termsAcceptedAt: {
      type: Date,
      default: null,
    },
    termsVersion: {
      type: String,
      default: "",
    },
    selectedPlanTier: {
      type: String,
      enum: ["starter", "pro", "business", "enterprise", null],
      default: null,
    },
    extraSlots: {
      type: Number,
      default: 0,
      min: 0,
    },
    hasUsedTrial: {
      type: Boolean,
      default: false,
    },
    paypalCustomerId: {
      type: String,
      default: "",
    },
    resetPasswordTokenHash: {
      type: String,
      default: null,
      index: true,
    },
    resetPasswordExpiresAt: {
      type: Date,
      default: null,
    },
    lastLoginIp: {
      type: String,
      default: "",
    },
    lastLoginLocation: {
      type: String,
      default: "",
    },
    lastLoginAt: {
      type: Date,
    },
    lastActiveAt: {
      type: Date,
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", UserSchema);
