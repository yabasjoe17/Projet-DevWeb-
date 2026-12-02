-- Schéma de la base de données (SQLite)
-- 4 entités : users, recipes, ingredients, shopping_lists
-- 2 tables de relation : recipe_ingredients, shopping_list_items
-- IF NOT EXISTS : on peut relancer ce fichier sans erreur.

-- Utilisateurs (rôle 'user' ou 'admin')
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  username      TEXT NOT NULL UNIQUE,
  email         TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,                -- jamais renvoyé par l'API
  role          TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin')),
  created_at    TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Recettes : si l'utilisateur est supprimé, ses recettes aussi (CASCADE)
CREATE TABLE IF NOT EXISTS recipes (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id      INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title        TEXT NOT NULL,
  description  TEXT,
  instructions TEXT NOT NULL,
  prep_time    INTEGER CHECK (prep_time >= 0),   -- en minutes
  servings     INTEGER CHECK (servings >= 1),    -- nombre de personnes
  is_public    INTEGER NOT NULL DEFAULT 0 CHECK (is_public IN (0, 1)),
  image_url    TEXT,                               -- lien vers une photo du plat (facultatif)
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Ingrédients : nom unique sans tenir compte des majuscules (Farine = farine)
-- Si le créateur est supprimé, l'ingrédient reste (created_by passe à NULL)
CREATE TABLE IF NOT EXISTS ingredients (
  id           INTEGER PRIMARY KEY AUTOINCREMENT,
  name         TEXT NOT NULL UNIQUE COLLATE NOCASE,
  default_unit TEXT,                              -- ex : g, ml, pièce
  created_by   INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at   TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Relation recette <-> ingrédient (N-N)
-- RESTRICT : impossible de supprimer un ingrédient utilisé dans une recette
CREATE TABLE IF NOT EXISTS recipe_ingredients (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  recipe_id     INTEGER NOT NULL REFERENCES recipes(id) ON DELETE CASCADE,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
  quantity      REAL NOT NULL CHECK (quantity > 0),
  unit          TEXT,
  UNIQUE (recipe_id, ingredient_id)
);

-- Listes de courses (chaque liste appartient à un utilisateur)
CREATE TABLE IF NOT EXISTS shopping_lists (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name       TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Relation liste <-> ingrédient (N-N) : les articles d'une liste
CREATE TABLE IF NOT EXISTS shopping_list_items (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  list_id       INTEGER NOT NULL REFERENCES shopping_lists(id) ON DELETE CASCADE,
  ingredient_id INTEGER NOT NULL REFERENCES ingredients(id) ON DELETE RESTRICT,
  quantity      REAL NOT NULL CHECK (quantity > 0),
  unit          TEXT,
  is_checked    INTEGER NOT NULL DEFAULT 0 CHECK (is_checked IN (0, 1)),
  UNIQUE (list_id, ingredient_id)
);
