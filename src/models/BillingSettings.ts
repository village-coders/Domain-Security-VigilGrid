import mongoose, { Schema, Document, Model } from "mongoose";
import { DEFAULT_TIER_PRICING } from "@/lib/billing-plans";

export interface ITierPriceSubdoc {
  monthlyPrice: number;
  yearlyPrice: number;
  freeTrialDays?: number;
}

export interface IBillingSettings extends Document {
  key: string;
  monthlyPrice: number;
  yearlyPrice: number;
  tiers?: {
    starter: ITierPriceSubdoc;
    pro: ITierPriceSubdoc;
    business: ITierPriceSubdoc;
    enterprise: ITierPriceSubdoc;
  };
  currency: string;
  updatedBy: string;
  createdAt: Date;
  updatedAt: Date;
}

const TierPriceSchema = new Schema<ITierPriceSubdoc>(
  {
    monthlyPrice: { type: Number, required: true, min: 1 },
    yearlyPrice: { type: Number, required: true, min: 1 },
    freeTrialDays: { type: Number, default: 0, min: 0, max: 365 },
  },
  { _id: false }
);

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
      default: DEFAULT_TIER_PRICING.pro.monthlyPrice,
    },
    yearlyPrice: {
      type: Number,
      required: true,
      min: 1,
      default: DEFAULT_TIER_PRICING.pro.yearlyPrice,
    },
    tiers: {
      starter: {
        type: TierPriceSchema,
        default: () => ({ ...DEFAULT_TIER_PRICING.starter }),
      },
      pro: {
        type: TierPriceSchema,
        default: () => ({ ...DEFAULT_TIER_PRICING.pro }),
      },
      business: {
        type: TierPriceSchema,
        default: () => ({ ...DEFAULT_TIER_PRICING.business }),
      },
      enterprise: {
        type: TierPriceSchema,
        default: () => ({ ...DEFAULT_TIER_PRICING.enterprise }),
      },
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
