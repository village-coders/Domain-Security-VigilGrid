import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface IAdminNotification extends Document {
  type: "user_login" | "user_signup";
  userId: Types.ObjectId;
  userName: string;
  userEmail: string;
  ipAddress: string;
  location: string;
  userAgent: string;
  read: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AdminNotificationSchema = new Schema<IAdminNotification>(
  {
    type: {
      type: String,
      enum: ["user_login", "user_signup"],
      default: "user_login",
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userEmail: {
      type: String,
      required: true,
    },
    ipAddress: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    userAgent: {
      type: String,
      default: "",
    },
    read: {
      type: Boolean,
      default: false,
      index: true,
    },
  },
  { timestamps: true }
);

AdminNotificationSchema.index({ createdAt: -1 });

export const AdminNotification: Model<IAdminNotification> =
  mongoose.models.AdminNotification ||
  mongoose.model<IAdminNotification>(
    "AdminNotification",
    AdminNotificationSchema
  );
