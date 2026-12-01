import { Router } from 'express';
import { auth } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { recipeSchema, visibilitySchema } from '../schemas/recipe.schema.js';
import { getRecipes, getRecipe, createRecipe, updateRecipe, deleteRecipe, changeVisibility } from '../controllers/recipes.controller.js';

const router = Router();

router.use(auth);
router.get('/', getRecipes);
router.get('/:id', getRecipe);
router.post('/', validate(recipeSchema), createRecipe);
router.put('/:id', validate(recipeSchema), updateRecipe);
router.patch('/:id/visibility', validate(visibilitySchema), changeVisibility);
router.delete('/:id', deleteRecipe);

export default router;
