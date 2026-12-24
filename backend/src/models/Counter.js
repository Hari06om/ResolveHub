import mongoose from 'mongoose';

/** Atomic sequence generator used for human-friendly ticket numbers (RH-1001). */
const counterSchema = new mongoose.Schema(
  {
    _id: { type: String, required: true },
    seq: { type: Number, default: 1000 },
  },
  { versionKey: false },
);

counterSchema.statics.next = async function next(name) {
  const counter = await this.findOneAndUpdate(
    { _id: name },
    { $inc: { seq: 1 } },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );
  return counter.seq;
};

export const Counter = mongoose.model('Counter', counterSchema);
