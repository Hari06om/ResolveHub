import { Router } from 'express';
import * as users from '../controllers/user.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { createUserSchema, listUsersQuery, updateUserSchema } from '../validators/admin.validators.js';
import { idParams } from '../validators/common.js';

const router = Router();
router.use(authenticate, authorize(ROLES.ADMIN));

router.get('/', validate({ query: listUsersQuery }), users.listUsers);
router.post('/', validate({ body: createUserSchema }), users.createUser);
router.get('/agents', users.listAgents);
router.patch('/:id', validate({ params: idParams, body: updateUserSchema }), users.updateUser);

export default router;
