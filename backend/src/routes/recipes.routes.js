import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { getRecipes, getRecipe } from '../controllers/recipes.controller.js';

const router = Router();

router.use(auth);
router.get('/', getRecipes);
router.get('/:id', getRecipe);

export default router;
