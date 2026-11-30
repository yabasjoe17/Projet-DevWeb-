import db from '../config/db.js';

const colonnes = 'r.id, r.user_id, u.username AS author, r.title, r.description, r.instructions, r.prep_time, r.servings, r.is_public, r.created_at';

function trouverRecette(id) {
  return db
    .prepare(`SELECT ${colonnes} FROM recipes r JOIN users u ON u.id = r.user_id WHERE r.id = ?`)
    .get(id);
}

function peutVoir(recette, user) {
  return recette.user_id === user.id || recette.is_public === 1 || user.role === 'admin';
}

export function getRecipes(req, res) {
  const scope = req.query.scope || 'mine';
  let sql = `SELECT ${colonnes} FROM recipes r JOIN users u ON u.id = r.user_id`;
  const params = [];
  if (scope === 'mine') {
    sql += ' WHERE r.user_id = ?';
    params.push(req.user.id);
  } else if (scope === 'public') {
    sql += ' WHERE r.is_public = 1';
  } else if (scope === 'all') {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Accès refusé' });
    }
  } else {
    return res.status(400).json({ error: 'scope doit valoir mine, public ou all' });
  }
  sql += ' ORDER BY r.created_at DESC, r.id DESC';
  const recettes = db.prepare(sql).all(...params);
  res.json({ data: recettes.map((r) => ({ ...r, is_public: r.is_public === 1 })) });
}

export function getRecipe(req, res) {
  const id = Number(req.params.id);
  const recette = Number.isInteger(id) ? trouverRecette(id) : undefined;
  if (!recette || !peutVoir(recette, req.user)) {
    return res.status(404).json({ error: 'Recette introuvable' });
  }
  const ingredients = db
    .prepare('SELECT ri.ingredient_id, i.name, ri.quantity, ri.unit FROM recipe_ingredients ri JOIN ingredients i ON i.id = ri.ingredient_id WHERE ri.recipe_id = ? ORDER BY i.name')
    .all(id);
  res.json({ recipe: { ...recette, is_public: recette.is_public === 1, ingredients } });
}
