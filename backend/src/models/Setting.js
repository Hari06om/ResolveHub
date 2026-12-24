import mongoose from 'mongoose';
import { DEFAULT_SLA, PRIORITY } from '../utils/constants.js';

const slaTargetSchema = new mongoose.Schema(
  {
    responseHours: { type: Number, required: true, min: 0.25, max: 720 },
    resolutionHours: { type: Number, required: true, min: 0.5, max: 2160 },
  },
  { _id: false },
);

/** Singleton document (key "global") holding service-desk configuration. */
const settingSchema = new mongoose.Schema(
  {
    key: { type: String, default: 'global', unique: true },
    sla: {
      [PRIORITY.CRITICAL]: { type: slaTargetSchema, default: () => DEFAULT_SLA[PRIORITY.CRITICAL] },
      [PRIORITY.HIGH]: { type: slaTargetSchema, default: () => DEFAULT_SLA[PRIORITY.HIGH] },
      [PRIORITY.MEDIUM]: { type: slaTargetSchema, default: () => DEFAULT_SLA[PRIORITY.MEDIUM] },
      [PRIORITY.LOW]: { type: slaTargetSchema, default: () => DEFAULT_SLA[PRIORITY.LOW] },
    },
    autoAssign: { type: Boolean, default: true },
  },
  { timestamps: true, toJSON: { versionKey: false } },
);

settingSchema.statics.getGlobal = async function getGlobal() {
  const existing = await this.findOne({ key: 'global' });
  if (existing) return existing;
  try {
    return await this.create({ key: 'global' });
  } catch (error) {
    if (error.code === 11000) return this.findOne({ key: 'global' });
    throw error;
  }
};

export const Setting = mongoose.model('Setting', settingSchema);
