import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IPaymentMethod extends Document {
  userId: Types.ObjectId;
  provider: "paypal";
  vaultTokenId: string;
  paypalCustomerId: string;
  brand: string;
  last4: string;
  expiry: string;
  cardholderName: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const PaymentMethodSchema = new Schema<IPaymentMethod>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    provider: {
      type: String,
      enum: ["paypal"],
      default: "paypal",
    },
    vaultTokenId: {
      type: String,
      required: true,
      unique: true,
    },
    paypalCustomerId: {
      type: String,
      default: "",
    },
    brand: {
      type: String,
      default: "CARD",
      uppercase: true,
    },
    last4: {
      type: String,
      required: true,
    },
    expiry: {
      type: String,
      default: "",
    },
    cardholderName: {
      type: String,
      default: "",
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

PaymentMethodSchema.index({ userId: 1, createdAt: -1 });

export const PaymentMethod: Model<IPaymentMethod> =
  mongoose.models.PaymentMethod ||
  mongoose.model<IPaymentMethod>("PaymentMethod", PaymentMethodSchema);
