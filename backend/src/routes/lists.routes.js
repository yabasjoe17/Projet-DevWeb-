import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { listSchema, itemSchema, checkSchema } from '../schemas/list.schema.js';
import {
  getLists, getList, createList, deleteList, addItem, checkItem, deleteItem,
} from '../controllers/lists.controller.js';

const router = Router();

// Toutes les routes listes demandent d'être connecté (sinon 401)
router.use(auth);
router.get('/', getLists);
router.get('/:id', getList);
router.post('/', validate(listSchema), createList);
router.delete('/:id', deleteList);

// Articles d'une liste (on vérifie toujours que la liste est à l'utilisateur)
router.post('/:id/items', validate(itemSchema), addItem);
router.patch('/:id/items/:itemId', validate(checkSchema), checkItem);
router.delete('/:id/items/:itemId', deleteItem);

export default router;
