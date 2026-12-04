import jwt from 'jsonwebtoken';
import db from '../config/db.js';
import { marquerActif } from '../config/presence.js';

export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' });
  }
  const token = header.slice(7);
  let contenu;
  try {
    contenu = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }
  const user = db
    .prepare('SELECT id, username, email, role FROM users WHERE id = ?')
    .get(contenu.id);
  if (!user) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }
  req.user = user;
  marquerActif(user.id); // pour le compteur « en ligne » de l'admin
  next();
}
