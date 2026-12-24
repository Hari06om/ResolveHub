import { Router } from 'express';
import { getSettings, updateSettings } from '../controllers/setting.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { updateSettingsSchema } from '../validators/admin.validators.js';

const router = Router();
router.use(authenticate);

// SLA targets are readable by all signed-in users; only admins may change them.
router.get('/', getSettings);
router.put('/', authorize(ROLES.ADMIN), validate({ body: updateSettingsSchema }), updateSettings);

export default router;
