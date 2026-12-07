import { Router } from 'express';
import { createCategory, listCategories } from '../controllers/categoryController.js';
import { requireAdmin } from '../middleware/requireAdmin.js';

const router = Router();
router.get('/', listCategories);
router.post('/', requireAdmin, createCategory);
export default router;
