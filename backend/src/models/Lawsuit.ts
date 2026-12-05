import mongoose, { Schema, Document, Types } from "mongoose";

export interface IMovement {
  code?: number;
  description: string;
  occurredAt: Date;
}

export interface ILawsuit extends Document {
  cnjNumber: string;
  tribunal: "TJRJ" | "TRT1" | "TRF2" | "OUTRO";
  title: string;
  court?: string;
  proceduralClass?: string;
  status: "ATIVO" | "SUSPENSO" | "ARQUIVADO";
  clientId: Types.ObjectId;
  movements: IMovement[];
  lastSyncedAt?: Date;
}

const MovementSchema = new Schema<IMovement>(
  {
    code: { type: Number },
    description: { type: String, required: true },
    occurredAt: { type: Date, required: true },
  },
  { _id: false },
);

const LawsuitSchema = new Schema<ILawsuit>(
  {
    cnjNumber: { type: String, required: true, unique: true, trim: true },
    tribunal: {
      type: String,
      enum: ["TJRJ", "TRT1", "TRF2", "OUTRO"],
      default: "TJRJ",
    },
    title: { type: String, required: true, trim: true },
    court: { type: String, trim: true },
    proceduralClass: { type: String, trim: true },
    status: {
      type: String,
      enum: ["ATIVO", "SUSPENSO", "ARQUIVADO"],
      default: "ATIVO",
    },
    clientId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    movements: { type: [MovementSchema], default: [] },
    lastSyncedAt: { type: Date },
  },
  { timestamps: true },
);

export const Lawsuit = mongoose.model<ILawsuit>("Lawsuit", LawsuitSchema);
