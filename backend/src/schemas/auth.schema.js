import { z } from 'zod';

// Règles pour l'inscription
export const registerSchema = z.object({
  username: z
    .string({ error: 'Le pseudo est obligatoire' })
    .trim()
    .min(3, 'Le pseudo doit faire au moins 3 caractères')
    .max(30, 'Le pseudo doit faire au maximum 30 caractères'),
  email: z
    .email({ error: 'Email invalide' })
    .max(100, 'Email trop long'),
  password: z
    .string({ error: 'Le mot de passe est obligatoire' })
    .min(8, 'Le mot de passe doit faire au moins 8 caractères')
    // bcrypt ne prend en compte que les 72 premiers caractères
    .max(72, 'Le mot de passe doit faire au maximum 72 caractères'),
});
