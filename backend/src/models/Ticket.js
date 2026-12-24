import mongoose from 'mongoose';
import { PRIORITY_VALUES, STATUS, STATUS_VALUES, PRIORITY } from '../utils/constants.js';
import { formatReference } from '../utils/helpers.js';

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, maxlength: 255 },
    storedName: { type: String, required: true },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    uploadedAt: { type: Date, default: Date.now },
  },
  {
    toJSON: {
      versionKey: false,
      transform(_doc, ret) {
        delete ret.storedName; // internal file path is never exposed
        return ret;
      },
    },
  },
);

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: Number, required: true, unique: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 150 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    priority: { type: String, enum: PRIORITY_VALUES, default: PRIORITY.MEDIUM },
    // Derived from priority so that "sort by priority" orders by severity.
    priorityWeight: { type: Number, default: 2 },
    status: { type: String, enum: STATUS_VALUES, default: STATUS.OPEN },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    assignedAt: { type: Date, default: null },
    responseDeadline: { type: Date, required: true },
    resolutionDeadline: { type: Date, required: true },
    firstResponseAt: { type: Date, default: null },
    resolvedAt: { type: Date, default: null },
    closedAt: { type: Date, default: null },
    attachments: { type: [attachmentSchema], default: [] },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true, versionKey: false, id: false },
    toObject: { virtuals: true },
  },
);

ticketSchema.virtual('reference').get(function reference() {
  return formatReference(this.ticketNumber);
});

const PRIORITY_WEIGHT = { Low: 1, Medium: 2, High: 3, Critical: 4 };
ticketSchema.pre('validate', function setPriorityWeight() {
  this.priorityWeight = PRIORITY_WEIGHT[this.priority] ?? 2;
});

// Indexes for the most common filters and queues.
ticketSchema.index({ createdBy: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, status: 1 });
ticketSchema.index({ status: 1, priority: 1 });
ticketSchema.index({ priorityWeight: -1, createdAt: 1 });
ticketSchema.index({ status: 1, resolutionDeadline: 1 });
ticketSchema.index({ createdAt: -1 });
ticketSchema.index({ resolvedAt: -1 });
ticketSchema.index({ category: 1 });

export const Ticket = mongoose.model('Ticket', ticketSchema);
