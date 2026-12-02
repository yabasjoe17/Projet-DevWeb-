import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { listSchema } from '../schemas/list.schema.js';
import { getLists, getList, createList, deleteList } from '../controllers/lists.controller.js';

const router = Router();

// Toutes les routes listes demandent d'être connecté (sinon 401)
router.use(auth);
router.get('/', getLists);
router.get('/:id', getList);
router.post('/', validate(listSchema), createList);
router.delete('/:id', deleteList);

export default router;
