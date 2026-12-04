import db from '../config/db.js';
import { idsEnLigne } from '../config/presence.js';

// Colonnes explicites : password_hash n'est JAMAIS renvoyé (pas de SELECT *)
const colonnesUser = 'id, username, email, role, created_at';

// Transforme :id en entier, ou null s'il n'est pas valide
function idValide(valeur) {
  const id = Number(valeur);
  return Number.isInteger(id) && id > 0 ? id : null;
}

// GET /api/admin/users
export function getUsers(req, res) {
  const data = db.prepare(`SELECT ${colonnesUser} FROM users ORDER BY id`).all();
  res.json({ data });
}

// PATCH /api/admin/users/:id/role
export function changeRole(req, res) {
  const id = idValide(req.params.id);
  // Un admin ne change pas son propre rôle : il pourrait perdre l'accès à l'administration
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas changer votre propre rôle' });
  }
  const resultat = id
    ? db.prepare('UPDATE users SET role = ? WHERE id = ?').run(req.body.role, id)
    : { changes: 0 };
  if (resultat.changes === 0) {
    return res.status(404).json({ error: 'Utilisateur introuvable' });
  }
  const user = db.prepare(`SELECT ${colonnesUser} FROM users WHERE id = ?`).get(id);
  res.json({ user });
}

// DELETE /api/admin/users/:id
export function deleteUser(req, res) {
  const id = idValide(req.params.id);
  if (id === req.user.id) {
    return res.status(400).json({ error: 'Vous ne pouvez pas supprimer votre propre compte' });
  }
  // ON DELETE CASCADE : ses recettes et ses listes partent avec lui ;
  // ses ingrédients restent (created_by passe à NULL)
  const resultat = id ? db.prepare('DELETE FROM users WHERE id = ?').run(id) : { changes: 0 };
  if (resultat.changes === 0) {
    return res.status(404).json({ error: 'Utilisateur introuvable' });
  }
  res.status(204).end();
}

// GET /api/admin/stats
export function getStats(req, res) {
  // Les noms de tables sont écrits en dur ici, ils ne viennent jamais du client
  const compter = (table) => db.prepare(`SELECT COUNT(*) AS total FROM ${table}`).get().total;
  res.json({
    users: compter('users'),
    recipes: compter('recipes'),
    ingredients: compter('ingredients'),
    lists: compter('shopping_lists'),
    activity: activite(),
  });
}

// Petites infos en plus pour l'accueil admin : qui est en ligne, ce qui
// s'est passé cette semaine, les plus actifs...
function activite() {
  const ids = idsEnLigne();
  const enLigne = ids.length
    ? db
        .prepare(`SELECT id, username FROM users WHERE id IN (${ids.map(() => '?').join(',')}) ORDER BY username`)
        .all(...ids)
    : [];

  const depuis7Jours = (table) =>
    db.prepare(`SELECT COUNT(*) AS total FROM ${table} WHERE created_at >= datetime('now', '-7 days')`).get().total;

  return {
    online: enLigne,
    newUsersWeek: depuis7Jours('users'),
    newRecipesWeek: depuis7Jours('recipes'),
    publicRecipes: db.prepare('SELECT COUNT(*) AS total FROM recipes WHERE is_public = 1').get().total,
    avgPrepTime: db.prepare('SELECT ROUND(AVG(prep_time)) AS moyenne FROM recipes WHERE prep_time IS NOT NULL').get()
      .moyenne,
    // Articles cochés / total, toutes listes confondues
    itemsChecked: db.prepare('SELECT COUNT(*) AS total FROM shopping_list_items WHERE is_checked = 1').get().total,
    itemsTotal: db.prepare('SELECT COUNT(*) AS total FROM shopping_list_items').get().total,
    topCook:
      db
        .prepare(
          `SELECT u.username, COUNT(r.id) AS recipes FROM users u JOIN recipes r ON r.user_id = u.id
           GROUP BY u.id ORDER BY recipes DESC, u.username LIMIT 1`
        )
        .get() ?? null,
    topIngredient:
      db
        .prepare(
          `SELECT i.name, COUNT(ri.id) AS recipes FROM ingredients i JOIN recipe_ingredients ri ON ri.ingredient_id = i.id
           GROUP BY i.id ORDER BY recipes DESC, i.name LIMIT 1`
        )
        .get() ?? null,
    latestUsers: db.prepare('SELECT id, username, created_at FROM users ORDER BY created_at DESC, id DESC LIMIT 3').all(),
    latestRecipes: db
      .prepare(
        `SELECT r.id, r.title, r.is_public, r.created_at, u.username AS author FROM recipes r
         JOIN users u ON u.id = r.user_id ORDER BY r.created_at DESC, r.id DESC LIMIT 3`
      )
      .all(),
  };
}