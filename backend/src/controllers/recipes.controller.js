import db from '../config/db.js';

const colonnes = 'r.id, r.user_id, u.username AS author, r.title, r.description, r.instructions, r.prep_time, r.servings, r.is_public, r.image_url, r.created_at';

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

function recetteComplete(id) {
  const recette = trouverRecette(id);
  const ingredients = db
    .prepare('SELECT ri.ingredient_id, i.name, ri.quantity, ri.unit FROM recipe_ingredients ri JOIN ingredients i ON i.id = ri.ingredient_id WHERE ri.recipe_id = ? ORDER BY i.name')
    .all(id);
  return { ...recette, is_public: recette.is_public === 1, ingredients };
}

function enregistrerIngredients(recetteId, ingredients) {
  const insert = db.prepare('INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)');
  for (const ligne of ingredients) {
    insert.run(recetteId, ligne.ingredient_id, ligne.quantity, ligne.unit || null);
  }
}

function erreurIngredient(err, res) {
  if (err.message.includes('FOREIGN KEY constraint failed')) {
    res.status(400).json({ error: "Un des ingrédients n'existe pas" });
    return true;
  }
  return false;
}

export function getRecipe(req, res) {
  const id = Number(req.params.id);
  const recette = Number.isInteger(id) ? trouverRecette(id) : undefined;
  if (!recette || !peutVoir(recette, req.user)) {
    return res.status(404).json({ error: 'Recette introuvable' });
  }
  res.json({ recipe: recetteComplete(id) });
}

export function createRecipe(req, res) {
  const { title, description, instructions, prep_time, servings, is_public, image_url, ingredients } = req.body;
  const creer = db.transaction(() => {
    const resultat = db
      .prepare('INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings, is_public, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
      .run(req.user.id, title, description || null, instructions, prep_time ?? null, servings ?? null, is_public ? 1 : 0, image_url || null);
    enregistrerIngredients(resultat.lastInsertRowid, ingredients || []);
    return resultat.lastInsertRowid;
  });
  let id;
  try {
    id = creer();
  } catch (err) {
    if (erreurIngredient(err, res)) return;
    throw err;
  }
  res.status(201).json({ recipe: recetteComplete(id) });
}

export function updateRecipe(req, res) {
  const id = Number(req.params.id);
  const recette = Number.isInteger(id) ? trouverRecette(id) : undefined;
  if (!recette || recette.user_id !== req.user.id) {
    return res.status(404).json({ error: 'Recette introuvable' });
  }
  const { title, description, instructions, prep_time, servings, is_public, image_url, ingredients } = req.body;
  const modifier = db.transaction(() => {
    db.prepare('UPDATE recipes SET title = ?, description = ?, instructions = ?, prep_time = ?, servings = ?, is_public = ?, image_url = ? WHERE id = ?')
      .run(title, description || null, instructions, prep_time ?? null, servings ?? null, is_public === undefined ? recette.is_public : is_public ? 1 : 0, image_url || null, id);
    if (ingredients) {
      db.prepare('DELETE FROM recipe_ingredients WHERE recipe_id = ?').run(id);
      enregistrerIngredients(id, ingredients);
    }
  });
  try {
    modifier();
  } catch (err) {
    if (erreurIngredient(err, res)) return;
    throw err;
  }
  res.json({ recipe: recetteComplete(id) });
}

export function deleteRecipe(req, res) {
  const id = Number(req.params.id);
  const recette = Number.isInteger(id) ? trouverRecette(id) : undefined;
  if (!recette || (recette.user_id !== req.user.id && req.user.role !== 'admin')) {
    return res.status(404).json({ error: 'Recette introuvable' });
  }
  db.prepare('DELETE FROM recipes WHERE id = ?').run(id);
  res.status(204).end();
}

export function changeVisibility(req, res) {
  const id = Number(req.params.id);
  const recette = Number.isInteger(id) ? trouverRecette(id) : undefined;
  if (!recette || (recette.user_id !== req.user.id && req.user.role !== 'admin')) {
    return res.status(404).json({ error: 'Recette introuvable' });
  }
  db.prepare('UPDATE recipes SET is_public = ? WHERE id = ?').run(req.body.is_public ? 1 : 0, id);
  res.json({ recipe: recetteComplete(id) });
}
