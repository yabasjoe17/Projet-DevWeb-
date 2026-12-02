import db from '../config/db.js';

// Récupère la liste :id SEULEMENT si elle appartient à l'utilisateur connecté.
// Si elle n'existe pas OU appartient à quelqu'un d'autre, on renvoie undefined
// -> la route répond 404 dans les deux cas (on ne révèle pas qu'elle existe).
function trouverMaListe(req) {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) return undefined;
  return db
    .prepare('SELECT id, name, created_at FROM shopping_lists WHERE id = ? AND user_id = ?')
    .get(id, req.user.id);
}

// GET /api/lists : mes listes (avec le nombre d'articles)
export function getLists(req, res) {
  const lists = db
    .prepare(`
      SELECT l.id, l.name, l.created_at, COUNT(i.id) AS items_count
      FROM shopping_lists l
      LEFT JOIN shopping_list_items i ON i.list_id = l.id
      WHERE l.user_id = ?
      GROUP BY l.id
      ORDER BY l.created_at DESC, l.id DESC
    `)
    .all(req.user.id);
  res.json({ lists });
}

// GET /api/lists/:id : détail d'une de mes listes
export function getList(req, res) {
  const list = trouverMaListe(req);
  if (!list) {
    return res.status(404).json({ error: 'Liste introuvable' });
  }
  res.json({ list });
}

// POST /api/lists : créer une liste (elle appartient à l'utilisateur connecté)
export function createList(req, res) {
  const resultat = db
    .prepare('INSERT INTO shopping_lists (user_id, name) VALUES (?, ?)')
    .run(req.user.id, req.body.name);
  const list = db
    .prepare('SELECT id, name, created_at FROM shopping_lists WHERE id = ?')
    .get(resultat.lastInsertRowid);
  res.status(201).json({ list });
}

// DELETE /api/lists/:id : supprimer une de mes listes (ses articles partent avec : ON DELETE CASCADE)
export function deleteList(req, res) {
  const list = trouverMaListe(req);
  if (!list) {
    return res.status(404).json({ error: 'Liste introuvable' });
  }
  db.prepare('DELETE FROM shopping_lists WHERE id = ?').run(list.id);
  res.status(204).end();
}
