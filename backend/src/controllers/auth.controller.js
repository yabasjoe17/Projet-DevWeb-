import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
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

// POST /api/auth/login
export async function login(req, res) {
  const email = req.body.email.toLowerCase();
  const { password } = req.body;

  const user = db
    .prepare('SELECT id, username, email, role, password_hash FROM users WHERE email = ?')
    .get(email);

  // Même message si l'email n'existe pas ou si le mot de passe est faux :
  // on ne veut pas révéler quels emails ont un compte
  if (!user) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }

  const motDePasseOk = await bcrypt.compare(password, user.password_hash);
  if (!motDePasseOk) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }

  // Le token contient seulement l'id. Il est signé avec le secret du .env et expire après 24h
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '24h' });

  res.json({
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  });
}

// GET /api/auth/me : renvoie l'utilisateur connecté (rempli par le middleware auth)
export function me(req, res) {
  res.json({ user: req.user });
}
