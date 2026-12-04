import { z } from 'zod';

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
    .max(72, 'Le mot de passe doit faire au maximum 72 caractères'),
});

export const loginSchema = z.object({
  email: z.email({ error: 'Email invalide' }),
  password: z
    .string({ error: 'Le mot de passe est obligatoire' })
    .min(1, 'Le mot de passe est obligatoire')
    .max(72, 'Mot de passe trop long'),
  // « Se souvenir de moi » : session de 30 jours au lieu de 24 h
  remember: z.boolean({ error: 'remember doit être vrai ou faux' }).optional(),
});
