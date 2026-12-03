import { z } from 'zod';

const ligneIngredient = z.object({
  ingredient_id: z.number({ error: "L'ingrédient est obligatoire" }).int().positive(),
  quantity: z.number({ error: 'La quantité est obligatoire' }).positive('La quantité doit être positive'),
  unit: z.string().trim().max(20, 'Unité trop longue').optional(),
});

export const recipeSchema = z.object({
  title: z.string({ error: 'Le titre est obligatoire' }).trim().min(1, 'Le titre est obligatoire').max(100, 'Titre trop long'),
  description: z.string().trim().max(500, 'Description trop longue').optional(),
  instructions: z.string({ error: 'Les étapes sont obligatoires' }).trim().min(1, 'Les étapes sont obligatoires').max(5000, 'Étapes trop longues'),
  prep_time: z.number().int().min(0, 'Le temps ne peut pas être négatif').optional(),
  servings: z.number().int().min(1, 'Il faut au moins 1 personne').optional(),
  is_public: z.boolean({ error: 'is_public doit être true ou false' }).optional(),
  // Lien http(s) vers une photo, ou chemin d'une image du site ("/images/...").
  // Tout le reste est refusé, en particulier les liens "javascript:" ou "data:".
  image_url: z
    .string({ error: "L'image doit être un lien" })
    .trim()
    .max(500, 'Lien trop long')
    .refine(
      (v) => v === '' || /^https?:\/\/\S+$/i.test(v) || /^\/(?!\/)\S*$/.test(v),
      "L'image doit être un lien qui commence par http:// ou https://"
    )
    .optional(),
  ingredients: z
    .array(ligneIngredient)
    .max(50, "Trop d'ingrédients")
    .refine((liste) => new Set(liste.map((l) => l.ingredient_id)).size === liste.length, 'Un ingrédient est en double')
    .optional(),
});

export const visibilitySchema = z.object({
  is_public: z.boolean({ error: 'is_public doit être true ou false' }),
});
