import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../config/db.js';
import { marquerParti } from '../config/presence.js';

export async function register(req, res) {
  const { username, password } = req.body;
  const email = req.body.email.toLowerCase();
  const emailPris = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
  if (emailPris) {
    return res.status(409).json({ error: 'Cet email est déjà utilisé' });
  }
  const pseudoPris = db.prepare('SELECT id FROM users WHERE username = ?').get(username);
  if (pseudoPris) {
    return res.status(409).json({ error: 'Ce pseudo est déjà utilisé' });
  }
  const passwordHash = await bcrypt.hash(password, 10);
  const resultat = db
    .prepare('INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)')
    .run(username, email, passwordHash, 'user');
  res.status(201).json({
    user: { id: resultat.lastInsertRowid, username, email, role: 'user' },
  });
}

// Hash d'un mot de passe bidon : si l'email n'existe pas, on fait quand même
// une vérification bcrypt, pour que la réponse prenne le même temps.
// Sinon, en mesurant le temps de réponse, on saurait quels emails ont un compte.
const HASH_BIDON = bcrypt.hashSync('mot-de-passe-bidon', 10);

export async function login(req, res) {
  const email = req.body.email.toLowerCase();
  const { password, remember } = req.body;
  const user = db
    .prepare('SELECT id, username, email, role, password_hash FROM users WHERE email = ?')
    .get(email);
  const motDePasseOk = await bcrypt.compare(password, user ? user.password_hash : HASH_BIDON);
  if (!user || !motDePasseOk) {
    return res.status(401).json({ error: 'Identifiants invalides' });
  }
  const token = jwt.sign({ id: user.id }, process.env.JWT_SECRET, {
    expiresIn: remember ? '30d' : '24h',
  });
  res.json({
    token,
    user: { id: user.id, username: user.username, email: user.email, role: user.role },
  });
}

export function me(req, res) {
  res.json({ user: req.user });
}

// POST /api/auth/logout : le token est simplement oublié par le navigateur ;
// ici on retire juste l'utilisateur du compteur « en ligne »
export function logout(req, res) {
  marquerParti(req.user.id);
  res.status(204).end();
}
