import mongoose, { Schema, Document, Types } from "mongoose";

export interface ILawyerNote extends Document {
  lawsuitId: Types.ObjectId;
  authorId: Types.ObjectId;
  title: string;
  content: string;
  createdAt: Date;
}

const LawyerNoteSchema = new Schema<ILawyerNote>(
  {
    lawsuitId: {
      type: Schema.Types.ObjectId,
      ref: "Lawsuit",
      required: true,
      index: true,
    },
    authorId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    title: { type: String, required: true, trim: true },
    content: { type: String, required: true, trim: true },
  },
  { timestamps: true },
);

export const LawyerNote = mongoose.model<ILawyerNote>(
  "LawyerNote",
  LawyerNoteSchema,
);
