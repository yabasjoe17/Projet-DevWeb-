// Remplit la base avec des données de démo (commande : npm run db:seed)
// Attention : efface d'abord toutes les données existantes.
import bcrypt from 'bcryptjs';
import db from '../config/db.js';

// Mot de passe commun aux comptes de démo (à écrire dans le README)
const DEMO_PASSWORD = 'password123';

const seed = db.transaction(() => {
  // 1. Vider les tables (les enfants d'abord, à cause des clés étrangères)
  db.exec(`
    DELETE FROM shopping_list_items;
    DELETE FROM shopping_lists;
    DELETE FROM recipe_ingredients;
    DELETE FROM recipes;
    DELETE FROM ingredients;
    DELETE FROM users;
    DELETE FROM sqlite_sequence; -- remet les id à 1
  `);

  // 2. Utilisateurs : mot de passe haché avec bcrypt (jamais en clair)
  const hash = bcrypt.hashSync(DEMO_PASSWORD, 10);
  const insertUser = db.prepare(
    'INSERT INTO users (username, email, password_hash, role) VALUES (?, ?, ?, ?)'
  );
  const adminId = insertUser.run('admin', 'admin@test.com', hash, 'admin').lastInsertRowid;
  const aliceId = insertUser.run('alice', 'alice@test.com', hash, 'user').lastInsertRowid;
  insertUser.run('bob', 'bob@test.com', hash, 'user');

  // 3. Ingrédients (créés par l'admin)
  const insertIngredient = db.prepare(
    'INSERT INTO ingredients (name, default_unit, created_by) VALUES (?, ?, ?)'
  );
  const ing = {};
  const ingredients = [
    ['Farine', 'g'], ['Sucre', 'g'], ['Oeuf', 'pièce'], ['Lait', 'ml'],
    ['Beurre', 'g'], ['Sel', 'g'], ['Tomate', 'pièce'], ['Pâtes', 'g'],
  ];
  for (const [name, unit] of ingredients) {
    ing[name] = insertIngredient.run(name, unit, adminId).lastInsertRowid;
  }

  // 4. Deux recettes d'Alice : une publique, une privée
  const insertRecipe = db.prepare(`
    INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings, is_public)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRecipeIngredient = db.prepare(
    'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)'
  );

  const crepesId = insertRecipe.run(
    aliceId, 'Crêpes', 'Crêpes simples pour le goûter',
    '1. Mélanger farine et oeufs. 2. Ajouter le lait petit à petit. 3. Cuire à la poêle.',
    20, 4, 1
  ).lastInsertRowid;
  insertRecipeIngredient.run(crepesId, ing['Farine'], 250, 'g');
  insertRecipeIngredient.run(crepesId, ing['Oeuf'], 3, 'pièce');
  insertRecipeIngredient.run(crepesId, ing['Lait'], 500, 'ml');

  const patesId = insertRecipe.run(
    aliceId, 'Pâtes à la tomate', 'Recette privée d\'Alice',
    '1. Cuire les pâtes. 2. Faire revenir les tomates. 3. Mélanger.',
    15, 2, 0
  ).lastInsertRowid;
  insertRecipeIngredient.run(patesId, ing['Pâtes'], 200, 'g');
  insertRecipeIngredient.run(patesId, ing['Tomate'], 3, 'pièce');
});

seed();
console.log('Données de démo insérées :');
console.log('  admin@test.com / alice@test.com / bob@test.com (mot de passe : ' + DEMO_PASSWORD + ')');
