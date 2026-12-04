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

// Articles d'une liste, avec le nom de l'ingrédient
function articlesDeLaListe(listId) {
  return db
    .prepare(`
      SELECT i.id, i.ingredient_id, g.name AS ingredient_name, i.quantity, i.unit, i.is_checked
      FROM shopping_list_items i
      JOIN ingredients g ON g.id = i.ingredient_id
      WHERE i.list_id = ?
      ORDER BY i.is_checked, g.name COLLATE NOCASE
    `)
    .all(listId)
    .map((item) => ({ ...item, is_checked: item.is_checked === 1 })); // 0/1 -> false/true
}

// GET /api/lists/:id : détail d'une de mes listes, avec ses articles
export function getList(req, res) {
  const list = trouverMaListe(req);
  if (!list) {
    return res.status(404).json({ error: 'Liste introuvable' });
  }
  res.json({ list: { ...list, items: articlesDeLaListe(list.id) } });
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

// Récupère l'article :itemId SEULEMENT s'il est bien dans cette liste
function trouverArticle(list, req) {
  const itemId = Number(req.params.itemId);
  if (!Number.isInteger(itemId)) return undefined;
  return db
    .prepare('SELECT id FROM shopping_list_items WHERE id = ? AND list_id = ?')
    .get(itemId, list.id);
}

// POST /api/lists/:id/items : ajouter un ingrédient à une de mes listes
export function addItem(req, res) {
  const list = trouverMaListe(req);
  if (!list) {
    return res.status(404).json({ error: 'Liste introuvable' });
  }
  const { ingredient_id, quantity, unit } = req.body;
  const ingredient = db
    .prepare('SELECT id, default_unit FROM ingredients WHERE id = ?')
    .get(ingredient_id);
  if (!ingredient) {
    return res.status(400).json({ error: "Cet ingrédient n'existe pas" });
  }
  let resultat;
  try {
    resultat = db
      .prepare('INSERT INTO shopping_list_items (list_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)')
      .run(list.id, ingredient.id, quantity, unit || ingredient.default_unit || null);
  } catch (err) {
    // UNIQUE (list_id, ingredient_id) : le même ingrédient ne peut pas être deux fois dans une liste
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Cet ingrédient est déjà dans la liste' });
    }
    throw err;
  }
  const item = articlesDeLaListe(list.id).find((i) => i.id === Number(resultat.lastInsertRowid));
  res.status(201).json({ item });
}

// PATCH /api/lists/:id/items/:itemId : cocher / décocher un article
export function checkItem(req, res) {
  const list = trouverMaListe(req);
  const item = list && trouverArticle(list, req);
  if (!item) {
    return res.status(404).json({ error: 'Article introuvable' });
  }
  db.prepare('UPDATE shopping_list_items SET is_checked = ? WHERE id = ?')
    .run(req.body.is_checked ? 1 : 0, item.id);
  res.json({ item: articlesDeLaListe(list.id).find((i) => i.id === item.id) });
}

// DELETE /api/lists/:id/items/:itemId : retirer un article
export function deleteItem(req, res) {
  const list = trouverMaListe(req);
  const item = list && trouverArticle(list, req);
  if (!item) {
    return res.status(404).json({ error: 'Article introuvable' });
  }
  db.prepare('DELETE FROM shopping_list_items WHERE id = ?').run(item.id);
  res.status(204).end();
}
