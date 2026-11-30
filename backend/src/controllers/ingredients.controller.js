import db from '../config/db.js';

// Colonnes renvoyées au client : jamais d'e-mail, seulement le pseudo du créateur.
// LEFT JOIN car created_by peut être NULL (créateur supprimé : ON DELETE SET NULL).
const colonnes = 'i.id, i.name, i.default_unit, i.created_by, u.username AS creator, i.created_at';

// Transforme un paramètre de l'URL en entier positif, sinon renvoie la valeur par défaut
function entierPositif(valeur, parDefaut) {
  const nombre = Number(valeur);
  return Number.isInteger(nombre) && nombre > 0 ? nombre : parDefaut;
}

// GET /api/ingredients?search=&page=&limit=
export function getIngredients(req, res) {
  const page = entierPositif(req.query.page, 1);
  const limit = Math.min(entierPositif(req.query.limit, 10), 50);
  const offset = (page - 1) * limit;

  let where = '';
  const params = [];
  const search = typeof req.query.search === 'string' ? req.query.search.trim().slice(0, 60) : '';
  if (search) {
    // On échappe % et _ pour qu'ils soient cherchés comme du texte normal.
    // La valeur passe par un "?" : jamais de concaténation dans le SQL (pas d'injection).
    const echappe = search.replace(/[\\%_]/g, (c) => '\\' + c);
    where = " WHERE i.name LIKE ? ESCAPE '\\'";
    params.push(`%${echappe}%`);
  }

  const { total } = db
    .prepare(`SELECT COUNT(*) AS total FROM ingredients i${where}`)
    .get(...params);
  const data = db
    .prepare(`SELECT ${colonnes} FROM ingredients i LEFT JOIN users u ON u.id = i.created_by${where} ORDER BY i.name COLLATE NOCASE LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  res.json({ data, page, limit, total });
}

// POST /api/ingredients
export function createIngredient(req, res) {
  const { name, default_unit } = req.body;
  let resultat;
  try {
    resultat = db
      .prepare('INSERT INTO ingredients (name, default_unit, created_by) VALUES (?, ?, ?)')
      .run(name, default_unit || null, req.user.id);
  } catch (err) {
    // name est UNIQUE COLLATE NOCASE : "Farine" et "farine" sont le même nom
    if (err.message.includes('UNIQUE constraint failed')) {
      return res.status(409).json({ error: 'Cet ingrédient existe déjà' });
    }
    throw err;
  }
  const ingredient = db
    .prepare(`SELECT ${colonnes} FROM ingredients i LEFT JOIN users u ON u.id = i.created_by WHERE i.id = ?`)
    .get(resultat.lastInsertRowid);
  res.status(201).json({ ingredient });
}


// DELETE /api/ingredients/:id
export function deleteIngredient(req, res) {
  const id = Number(req.params.id);
  const ingredient = Number.isInteger(id)
    ? db.prepare('SELECT id, created_by FROM ingredients WHERE id = ?').get(id)
    : undefined;
  if (!ingredient) {
    return res.status(404).json({ error: 'Ingrédient introuvable' });
  }
  // Le catalogue est public : on peut répondre 403 (et pas 404) à quelqu'un qui n'est pas le créateur
  if (ingredient.created_by !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Vous ne pouvez supprimer que vos propres ingrédients' });
  }
  try {
    db.prepare('DELETE FROM ingredients WHERE id = ?').run(id);
  } catch (err) {
    // ON DELETE RESTRICT : l'ingrédient est encore utilisé dans une recette ou une liste.
    // On teste le message de SQLite (identique avec node:sqlite et better-sqlite3).
    if (err.message.includes('FOREIGN KEY constraint failed')) {
      return res.status(409).json({ error: 'Ingrédient utilisé dans une recette ou une liste de courses' });
    }
    throw err;
  }
  res.status(204).end();
}