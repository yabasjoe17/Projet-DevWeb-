import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { ingredientSchema } from '../schemas/ingredient.schema.js';
import { getIngredients, createIngredient, deleteIngredient } from '../controllers/ingredients.controller.js';

const router = Router();

// Toutes les routes ingrédients demandent d'être connecté (sinon 401)
router.use(auth);
router.get('/', getIngredients);
router.post('/', validate(ingredientSchema), createIngredient);
router.delete('/:id', deleteIngredient);

export default router;