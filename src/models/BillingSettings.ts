import mongoose, { Schema, Document, Model } from "mongoose";

export interface IBillingSettings extends Document {
  key: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const BillingSettingsSchema = new Schema<IBillingSettings>(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "default",
    },
    monthlyPrice: {
      type: Number,
      required: true,
      min: 1,
      default: 29,
    },
    yearlyPrice: {
      type: Number,
      required: true,
      min: 1,
      default: 312,
    },
    currency: {
      type: String,
      default: "USD",
      uppercase: true,
    },
    updatedBy: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

export const BillingSettings: Model<IBillingSettings> =
  mongoose.models.BillingSettings ||
  mongoose.model<IBillingSettings>("BillingSettings", BillingSettingsSchema);
