import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type DomainEnvironment = "production" | "staging" | "admin" | "internal";
export type DomainSensitivity = "balanced" | "strict" | "paranoid";
export type DomainStatus = "active" | "paused";
export type VerificationMethod = "dns_txt" | "meta_tag";

export interface IDomain extends Document {
  userId: Types.ObjectId;
  hostname: string;
  label: string;
  environment: DomainEnvironment;
  sensitivity: DomainSensitivity;
  status: DomainStatus;
  apiKey?: string;
  maxFailedAttempts: number;
  lockoutMinutes: number;
  verificationToken: string;
  verified: boolean;
  verificationMethod?: VerificationMethod | null;
  verifiedAt?: Date | null;
  alertCount: number;
  lastEventAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const DomainSchema = new Schema<IDomain>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    hostname: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    label: {
      type: String,
      default: "",
      trim: true,
      maxlength: 60,
    },
    environment: {
      type: String,
      enum: ["production", "staging", "admin", "internal"],
      default: "production",
    },
    sensitivity: {
      type: String,
      enum: ["balanced", "strict", "paranoid"],
      default: "strict",
    },
    status: {
      type: String,
      enum: ["active", "paused"],
      default: "active",
    },
    apiKey: {
      type: String,
      required: false,
      unique: true,
      sparse: true,
      index: true,
    },
    maxFailedAttempts: {
      type: Number,
      default: 5,
      min: 1,
      max: 50,
    },
    lockoutMinutes: {
      type: Number,
      default: 30,
      min: 5,
      max: 1440,
    },
    verificationToken: {
      type: String,
      required: true,
    },
    verified: {
      type: Boolean,
      default: false,
    },
    verificationMethod: {
      type: String,
      enum: ["dns_txt", "meta_tag", null],
      default: null,
    },
    verifiedAt: {
      type: Date,
      default: null,
    },
    alertCount: {
      type: Number,
      default: 0,
    },
    lastEventAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
  }
);

DomainSchema.index({ userId: 1, hostname: 1 }, { unique: true });

export const Domain: Model<IDomain> =
  mongoose.models.Domain || mongoose.model<IDomain>("Domain", DomainSchema);
