import jwt from 'jsonwebtoken';
import db from '../config/db.js';

// Vérifie le token envoyé dans l'en-tête "Authorization: Bearer <token>"
export function auth(req, res, next) {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Token manquant' });
  }

  const token = header.slice(7); // on enlève "Bearer "

  let contenu;
  try {
    // Vérifie la signature et la date d'expiration du token
    contenu = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] });
  } catch {
    return res.status(401).json({ error: 'Token invalide ou expiré' });
  }

  // On recharge l'utilisateur depuis la base : si son rôle a changé
  // ou si son compte a été supprimé, c'est pris en compte tout de suite
  const user = db
    .prepare('SELECT id, username, email, role FROM users WHERE id = ?')
    .get(contenu.id);

  if (!user) {
    return res.status(401).json({ error: 'Utilisateur introuvable' });
  }

  req.user = user;
  next();
}
