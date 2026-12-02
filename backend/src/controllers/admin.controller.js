import db from '../config/db.js';

// Colonnes explicites : password_hash n'est JAMAIS renvoyé (pas de SELECT *)
const colonnesUser = 'id, username, email, role, created_at';

// Transforme :id en entier, ou null s'il n'est pas valide
function idValide(valeur) {
  const id = Number(valeur);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/admin/users
export function getUsers(req, res) {
  const data = db.prepare(`SELECT ${colonnesUser} FROM users ORDER BY id`).all();
  res.json({ data });
}

// PATCH /api/admin/users/:id/role
export function changeRole(req, res) {
  const id = idValide(req.params.id);
  // Un admin ne change pas son propre rôle : il pourrait perdre l'accès à l'administration
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas changer votre propre rôle' });
  }
  const resultat = id
    ? db.prepare('UPDATE users SET role = ? WHERE id = ?').run(req.body.role, id)
    : { changes: 0 };
  if (resultat.changes === 0) {
    return res.status(404).json({ error: 'Utilisateur introuvable' });
  }
  const user = db.prepare(`SELECT ${colonnesUser} FROM users WHERE id = ?`).get(id);
  res.json({ user });
}

// DELETE /api/admin/users/:id
export function deleteUser(req, res) {
  const id = idValide(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
  }
  // ON DELETE CASCADE : ses recettes et ses listes partent avec lui ;
  // ses ingrédients restent (created_by passe à NULL)
  const resultat = id ? db.prepare('DELETE FROM users WHERE id = ?').run(id) : { changes: 0 };
  if (resultat.changes === 0) {
    return res.status(404).json({ error: 'Utilisateur introuvable' });
  }
  res.status(204).end();
}

// GET /api/admin/stats
export function getStats(req, res) {
  // Les noms de tables sont écrits en dur ici, ils ne viennent jamais du client
  const compter = (table) => db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
  res.json({
    users: compter('users'),
    recipes: compter('recipes'),
    ingredients: compter('ingredients'),
    lists: compter('shopping_lists'),
  });
}