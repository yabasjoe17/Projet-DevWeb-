import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { requireRole } from '../middleware/requireRole.js';
import { validate } from '../middleware/validate.js';
import { roleSchema } from '../schemas/admin.schema.js';
import { getUsers, changeRole, deleteUser, getStats } from '../controllers/admin.controller.js';

const router = Router();

// Toutes les routes admin : connecté (sinon 401) ET admin (sinon 403)
router.use(auth, requireRole('admin'));
router.get('/users', getUsers);
router.patch('/users/:id/role', validate(roleSchema), changeRole);
router.delete('/users/:id', deleteUser);
router.get('/stats', getStats);

export default router;