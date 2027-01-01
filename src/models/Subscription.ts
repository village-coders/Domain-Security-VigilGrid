import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type BillingCycle = "monthly" | "yearly";
export type SubscriptionTier = "starter" | "pro" | "business" | "enterprise";
export type SubscriptionStatus = "active" | "past_due" | "canceled";

export interface ISubscription extends Document {
  userId: Types.ObjectId;
  planTier: SubscriptionTier;
  planName: string;
  billingCycle: BillingCycle;
  amount: number;
  currency: string;
  status: SubscriptionStatus;
  isTrial?: boolean;
  trialEndsAt?: Date | null;
  autoRenew: boolean;
  paymentMethodId?: Types.ObjectId | null;
  lastOrderId?: string;
  currentPeriodStart: Date;
  currentPeriodEnd: Date;
  nextBillingDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

const SubscriptionSchema = new Schema<ISubscription>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
      index: true,
    },
    planTier: {
      type: String,
      enum: ["starter", "pro", "business", "enterprise"],
      default: "pro",
    },
    planName: {
      type: String,
      required: true,
    },
    billingCycle: {
      type: String,
      enum: ["monthly", "yearly"],
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: "USD",
      uppercase: true,
    },
    status: {
      type: String,
      enum: ["active", "past_due", "canceled"],
      default: "active",
    },
    isTrial: {
      type: Boolean,
      default: false,
    },
    trialEndsAt: {
      type: Date,
      default: null,
    },
    autoRenew: {
      type: Boolean,
      default: true,
    },
    paymentMethodId: {
      type: Schema.Types.ObjectId,
      ref: "PaymentMethod",
      default: null,
    },
    lastOrderId: {
      type: String,
      default: "",
    },
    currentPeriodStart: {
      type: Date,
      required: true,
    },
    currentPeriodEnd: {
      type: Date,
      required: true,
    },
    nextBillingDate: {
      type: Date,
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

export const Subscription: Model<ISubscription> =
  mongoose.models.Subscription ||
  mongoose.model<ISubscription>("Subscription", SubscriptionSchema);
