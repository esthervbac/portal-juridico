import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  cpf: string;
  phone?: string;
  passwordHash: string;
  role: "ADMIN" | "CLIENT";
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    cpf: { type: String, required: true, unique: true, trim: true },
    phone: { type: String, trim: true },
    passwordHash: { type: String, required: true, select: false },
    role: { type: String, enum: ["ADMIN", "CLIENT"], default: "CLIENT" },
  },
  { timestamps: true },
);

export const User = mongoose.model<IUser>("User", UserSchema);
