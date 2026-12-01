import db from '../config/db.js';

// Colonnes explicites : password_hash n'est JAMAIS renvoyé (pas de SELECT *)
const colonnesUser = 'id, username, email, role, created_at';

// GET /api/admin/users
export function getUsers(req, res) {
  const data = db.prepare(`SELECT ${colonnesUser} FROM users ORDER BY id`).all();
  res.json({ data });
}