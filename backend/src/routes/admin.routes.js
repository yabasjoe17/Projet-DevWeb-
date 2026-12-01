import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { getUsers } from '../controllers/admin.controller.js';

const router = Router();

// Toutes les routes admin : connecté (sinon 401) ET admin (sinon 403)
router.use(auth, requireRole('admin'));
router.get('/users', getUsers);

export default router;