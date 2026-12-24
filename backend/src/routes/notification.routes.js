import { Router } from 'express';
import * as notifications from '../controllers/notification.controller.js';
import { authenticate } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { notificationsQuery } from '../validators/admin.validators.js';
import { idParams } from '../validators/common.js';

const router = Router();
router.use(authenticate);

router.get('/', validate({ query: notificationsQuery }), notifications.listNotifications);
router.patch('/read-all', notifications.markAllNotificationsRead);
router.patch('/:id/read', validate({ params: idParams }), notifications.markNotificationRead);

export default router;
