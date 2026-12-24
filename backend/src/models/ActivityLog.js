import mongoose from 'mongoose';
import { ACTIVITY_ACTIONS } from '../utils/constants.js';

const activityLogSchema = new mongoose.Schema(
  {
    ticket: { type: mongoose.Schema.Types.ObjectId, ref: 'Ticket', required: true },
    // null means the action was performed by the system (e.g. auto-assignment).
    performedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    action: { type: String, enum: ACTIVITY_ACTIONS, required: true },
    previousValue: { type: String, default: null },
    newValue: { type: String, default: null },
    // Staff-only entries (e.g. internal note added) are hidden from employees.
    isInternal: { type: Boolean, default: false },
  },
  { timestamps: { createdAt: true, updatedAt: false }, toJSON: { versionKey: false } },
);

activityLogSchema.index({ ticket: 1, createdAt: 1 });

// Append-only: block updates and deletes through Mongoose.
const blockMutation = function blockMutation() {
  throw new Error('Activity logs are append-only');
};
activityLogSchema.pre(
  ['updateOne', 'updateMany', 'findOneAndUpdate', 'replaceOne', 'findOneAndReplace'],
  blockMutation,
);
activityLogSchema.pre(['deleteOne', 'deleteMany', 'findOneAndDelete'], { document: false, query: true }, blockMutation);

export const ActivityLog = mongoose.model('ActivityLog', activityLogSchema);
