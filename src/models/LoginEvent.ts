import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type AlertSeverity = "low" | "medium" | "high" | "critical";
export type AlertStatus = "open" | "acknowledged" | "revoked";

export interface ILoginEvent extends Document {
  userId: Types.ObjectId;
  domainId: Types.ObjectId;
  hostname: string;
  accountEmail: string;
  ipAddress: string;
  city: string;
  country: string;
  countryCode: string;
  isp: string;
  device: string;
  riskScore: number;
  severity: AlertSeverity;
  isAnomalous: boolean;
  outcome: "success" | "failed";
  blocked: boolean;
  reasons: string[];
  status: AlertStatus;
  createdAt: Date;
  updatedAt: Date;
}

const LoginEventSchema = new Schema<ILoginEvent>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    domainId: {
      type: Schema.Types.ObjectId,
      ref: "Domain",
      required: true,
      index: true,
    },
    hostname: {
      type: String,
      required: true,
      lowercase: true,
    },
    accountEmail: {
      type: String,
      required: true,
      lowercase: true,
      trim: true,
    },
    ipAddress: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      default: "Unknown City",
    },
    country: {
      type: String,
      default: "Unknown Country",
    },
    countryCode: {
      type: String,
      default: "XX",
      uppercase: true,
    },
    isp: {
      type: String,
      default: "Unknown Network",
    },
    device: {
      type: String,
      default: "Unknown Device",
    },
    riskScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    severity: {
      type: String,
      enum: ["low", "medium", "high", "critical"],
      default: "low",
    },
    isAnomalous: {
      type: Boolean,
      default: false,
    },
    outcome: {
      type: String,
      enum: ["success", "failed"],
      default: "success",
      index: true,
    },
    blocked: {
      type: Boolean,
      default: false,
    },
    reasons: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["open", "acknowledged", "revoked"],
      default: "open",
    },
  },
  {
    timestamps: true,
  }
);

LoginEventSchema.index({ userId: 1, createdAt: -1 });
LoginEventSchema.index({ domainId: 1, accountEmail: 1, createdAt: -1 });

export const LoginEvent: Model<ILoginEvent> =
  mongoose.models.LoginEvent ||
  mongoose.model<ILoginEvent>("LoginEvent", LoginEventSchema);
