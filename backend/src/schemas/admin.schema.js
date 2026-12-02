import { z } from 'zod';

// Corps attendu pour PATCH /api/admin/users/:id/role
// z.enum refuse toute autre valeur ("superadmin", "", 42...) → 400
export const roleSchema = z.object({
  role: z.enum(['user', 'admin'], { error: 'Le rôle doit être "user" ou "admin"' }),
});