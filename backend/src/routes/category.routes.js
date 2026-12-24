import { Router } from 'express';
import * as categories from '../controllers/category.controller.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ROLES } from '../utils/constants.js';
import { categorySchema, listCategoriesQuery, updateCategorySchema } from '../validators/admin.validators.js';
import { idParams } from '../validators/common.js';

const router = Router();
router.use(authenticate);

router.get('/', validate({ query: listCategoriesQuery }), categories.listCategories);
router.post('/', authorize(ROLES.ADMIN), validate({ body: categorySchema }), categories.createCategory);
router.patch(
  '/:id',
  authorize(ROLES.ADMIN),
  validate({ params: idParams, body: updateCategorySchema }),
  categories.updateCategory,
);

export default router;
