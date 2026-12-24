import mongoose from 'mongoose';

const commentSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    message: { type: String, required: true, trim: true, minlength: 1, maxlength: 5000 },
    // Internal notes are visible to support staff (agents/admins) only.
    isInternal: { type: Boolean, default: false },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

commentSchema.index({ ticket: 1, createdAt: 1 });

export const Comment = mongoose.model('Comment', commentSchema);
