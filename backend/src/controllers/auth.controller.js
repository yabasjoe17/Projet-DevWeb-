import bcrypt from 'bcryptjs';
import db from '../config/db.js';

// POST /api/auth/register
export async function register(req, res) {
  const { username, password } = req.body;
  // On stocke l'email en minuscules pour éviter les doublons (Test@x.fr = test@x.fr)
  const email = req.body.email.toLowerCase();

  // Requêtes préparées : les "?" sont remplacés de façon sûre (pas d'injection SQL)
  const emailPris = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (emailPris) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé' });
  }

  const pseudoPris = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (pseudoPris) {
    return res.status(409).json({ error: 'Ce pseudo est déjà utilisé' });
  }

  // Hachage du mot de passe (10 = coût de calcul, le sel est généré automatiquement)
  const passwordHash = await bcrypt.hash(password, 10);

  // Le rôle est toujours 'user' à l'inscription : on ne le lit jamais dans le body
  const resultat = db
    .prepare('INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(username, email, passwordHash, 'user');

  // On renvoie l'utilisateur sans le hash du mot de passe
  res.status(201).json({
    user: { id: resultat.lastInsertRowid, username, email, role: 'user' },
  });
}
