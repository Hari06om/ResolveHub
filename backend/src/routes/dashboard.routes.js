import { Router } from 'express';
import { getDashboard } from '../controllers/dashboard.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { roleParams } from '../validators/admin.validators.js';

const router = Router();

router.get('/:role', authenticate, validate({ params: roleParams }), getDashboard);

export default router;
