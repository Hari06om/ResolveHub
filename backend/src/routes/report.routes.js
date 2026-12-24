import { Router } from 'express';
import { getReport, getSlaMonitor } from '../controllers/report.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { reportQuery, slaQuery } from '../validators/admin.validators.js';

const adminOnly = [authenticate, authorize(ROLES.ADMIN)];

export const reportRoutes = Router().get('/', ...adminOnly, validate({ query: reportQuery }), getReport);
export const slaRoutes = Router().get('/', ...adminOnly, validate({ query: slaQuery }), getSlaMonitor);
