import { z } from 'zod';

// Corps attendu pour POST /api/lists
// user_id n'est PAS dans le schéma : il vient du token (req.user.id).
export const listSchema = z.object({
  name: z
    .string({ error: 'Le nom est obligatoire' })
    .trim()
    .min(1, 'Le nom est obligatoire')
    .max(60, 'Le nom doit faire au maximum 60 caractères'),
});

// Corps attendu pour POST /api/lists/:id/items
export const itemSchema = z.object({
  ingredient_id: z.number({ error: "L'ingrédient est obligatoire" }).int().positive(),
  quantity: z.number({ error: 'La quantité doit être un nombre' }).positive('La quantité doit être supérieure à 0'),
  unit: z.string({ error: "L'unité doit être un texte" }).trim().max(20, 'Unité trop longue').optional(),
});

// Corps attendu pour PATCH /api/lists/:id/items/:itemId (cocher / décocher)
export const checkSchema = z.object({
  is_checked: z.boolean({ error: 'is_checked doit valoir true ou false' }),
});
