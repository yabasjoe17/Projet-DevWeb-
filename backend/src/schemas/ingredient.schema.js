import { z } from 'zod';

// Corps attendu pour POST /api/ingredients
// created_by n'est PAS dans le schéma : il vient du token (req.user.id).
// zod supprime les champs inconnus, donc un "created_by" envoyé par le client est ignoré.
export const ingredientSchema = z.object({
  name: z
    .string({ error: 'Le nom est obligatoire' })
    .trim()
    .min(1, 'Le nom est obligatoire')
    .max(60, 'Le nom doit faire au maximum 60 caractères'),
  default_unit: z
    .string({ error: "L'unité doit être un texte" })
    .trim()
    .max(20, 'Unité trop longue')
    .optional(),
});