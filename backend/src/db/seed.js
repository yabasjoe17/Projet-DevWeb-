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
  const bobId = insertUser.run('bob', 'bob@test.com', hash, 'user').lastInsertRowid;

  // 3. Ingrédients (créés par l'admin)
  const insertIngredient = db.prepare(
    'INSERT INTO ingredients (name, default_unit, created_by) VALUES (?, ?, ?)'
  );
  const ing = {};
  const ingredients = [
    ['Farine', 'g'], ['Sucre', 'g'], ['Oeuf', 'pièce'], ['Lait', 'ml'],
    ['Beurre', 'g'], ['Sel', 'g'], ['Poivre', 'g'], ['Tomate', 'pièce'],
    ['Oignon', 'pièce'], ['Ail', 'gousse'], ['Carotte', 'pièce'], ['Champignons de Paris', 'g'],
    ['Lardons', 'g'], ['Boeuf à braiser', 'g'], ['Boeuf haché', 'g'], ['Veau (épaule)', 'g'],
    ['Cuisse de poulet', 'pièce'], ['Poivron', 'pièce'], ["Huile d'olive", 'ml'], ['Vin rouge', 'ml'],
    ['Coulis de tomate', 'ml'], ['Feuilles de lasagne', 'g'], ['Gruyère râpé', 'g'], ['Crème fraîche', 'ml'],
    ['Crème liquide', 'ml'], ['Citron', 'pièce'], ['Chocolat noir', 'g'], ['Pomme', 'pièce'],
    ['Pâte brisée', 'pièce'], ['Cannelle', 'g'], ['Gousse de vanille', 'pièce'], ['Cassonade', 'g'],
  ];
  for (const [name, unit] of ingredients) {
    ing[name] = insertIngredient.run(name, unit, adminId).lastInsertRowid;
  }

  // 4. Recettes : 4 plats et 3 desserts, réparties entre les comptes,
  //    avec des recettes privées pour tester la visibilité
  const insertRecipe = db.prepare(`
    INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings, is_public)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRecipeIngredient = db.prepare(
    'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)'
  );

  // lignes : [nom de l'ingrédient, quantité, unité]
  function ajouterRecette(userId, r, lignes) {
    const id = insertRecipe.run(
      userId, r.title, r.description, r.instructions, r.prep_time, r.servings, r.is_public ? 1 : 0
    ).lastInsertRowid;
    for (const [nom, quantite, unite] of lignes) {
      insertRecipeIngredient.run(id, ing[nom], quantite, unite);
    }
  }

  // --- Plats ---
  ajouterRecette(aliceId, {
    title: 'Boeuf bourguignon',
    description: 'Le classique bourguignon, mijoté longtemps dans le vin rouge.',
    instructions: [
      '1. Couper le boeuf en gros cubes et le faire dorer dans le beurre avec les lardons.',
      '2. Ajouter les oignons émincés et les carottes en rondelles, saupoudrer de farine.',
      '3. Verser le vin rouge, ajouter l\'ail, saler, poivrer et couvrir.',
      '4. Laisser mijoter 2 h 30 à feu doux.',
      '5. Ajouter les champignons 30 min avant la fin.',
    ].join('\n'),
    prep_time: 40, servings: 6, is_public: true,
  }, [
    ['Boeuf à braiser', 1200, 'g'], ['Vin rouge', 750, 'ml'], ['Lardons', 200, 'g'],
    ['Carotte', 3, 'pièce'], ['Oignon', 2, 'pièce'], ['Champignons de Paris', 250, 'g'],
    ['Ail', 2, 'gousse'], ['Farine', 30, 'g'], ['Beurre', 30, 'g'],
  ]);

  ajouterRecette(aliceId, {
    title: 'Lasagnes à la bolognaise',
    description: 'Lasagnes maison avec sauce bolognaise et béchamel.',
    instructions: [
      '1. Faire revenir l\'oignon puis le boeuf haché, ajouter le coulis de tomate et laisser mijoter 20 min.',
      '2. Béchamel : faire fondre le beurre, ajouter la farine, puis le lait en fouettant jusqu\'à épaississement.',
      '3. Dans un plat, alterner feuilles de lasagne, bolognaise et béchamel.',
      '4. Finir par la béchamel et le gruyère.',
      '5. Cuire 40 min à 180 °C.',
    ].join('\n'),
    prep_time: 45, servings: 6, is_public: false,
  }, [
    ['Feuilles de lasagne', 250, 'g'], ['Boeuf haché', 500, 'g'], ['Coulis de tomate', 500, 'ml'],
    ['Oignon', 1, 'pièce'], ['Lait', 500, 'ml'], ['Beurre', 50, 'g'], ['Farine', 50, 'g'],
    ['Gruyère râpé', 150, 'g'],
  ]);

  ajouterRecette(bobId, {
    title: 'Blanquette de veau',
    description: 'Veau tendre dans une sauce blanche à la crème et au citron.',
    instructions: [
      '1. Mettre le veau dans une cocotte, couvrir d\'eau froide et porter à ébullition, écumer.',
      '2. Ajouter les carottes, l\'oignon, saler, poivrer et cuire 1 h 30 à couvert.',
      '3. Faire revenir les champignons dans un peu de beurre.',
      '4. Préparer un roux avec le beurre et la farine, mouiller avec le bouillon filtré.',
      '5. Hors du feu, ajouter la crème, le jaune d\'oeuf et le jus de citron, puis la viande et les champignons.',
    ].join('\n'),
    prep_time: 30, servings: 6, is_public: true,
  }, [
    ['Veau (épaule)', 1200, 'g'], ['Carotte', 2, 'pièce'], ['Oignon', 1, 'pièce'],
    ['Champignons de Paris', 250, 'g'], ['Crème fraîche', 200, 'ml'], ['Oeuf', 1, 'pièce'],
    ['Beurre', 40, 'g'], ['Farine', 40, 'g'], ['Citron', 1, 'pièce'],
  ]);

  ajouterRecette(adminId, {
    title: 'Poulet basquaise',
    description: 'Poulet mijoté avec poivrons et tomates.',
    instructions: [
      '1. Faire dorer les cuisses de poulet dans l\'huile d\'olive, puis les réserver.',
      '2. Dans la même cocotte, faire revenir les oignons, l\'ail et les poivrons en lanières.',
      '3. Ajouter les tomates coupées en morceaux, saler, poivrer.',
      '4. Remettre le poulet et laisser mijoter 45 min à couvert.',
    ].join('\n'),
    prep_time: 25, servings: 4, is_public: true,
  }, [
    ['Cuisse de poulet', 4, 'pièce'], ['Poivron', 3, 'pièce'], ['Tomate', 4, 'pièce'],
    ['Oignon', 2, 'pièce'], ['Ail', 2, 'gousse'], ["Huile d'olive", 30, 'ml'],
  ]);

  // --- Desserts ---
  ajouterRecette(aliceId, {
    title: 'Moelleux au chocolat',
    description: 'Gâteau fondant au coeur, prêt en 30 minutes.',
    instructions: [
      '1. Faire fondre le chocolat et le beurre au bain-marie.',
      '2. Fouetter les oeufs avec le sucre, puis ajouter le chocolat fondu.',
      '3. Incorporer la farine.',
      '4. Verser dans un moule beurré et cuire 20 min à 180 °C.',
    ].join('\n'),
    prep_time: 15, servings: 6, is_public: true,
  }, [
    ['Chocolat noir', 200, 'g'], ['Beurre', 100, 'g'], ['Sucre', 100, 'g'],
    ['Oeuf', 4, 'pièce'], ['Farine', 50, 'g'],
  ]);

  ajouterRecette(bobId, {
    title: 'Tarte aux pommes',
    description: 'Tarte fine aux pommes et à la cannelle.',
    instructions: [
      '1. Étaler la pâte brisée dans un moule et la piquer à la fourchette.',
      '2. Éplucher les pommes et les couper en fines lamelles.',
      '3. Les disposer en rosace sur la pâte.',
      '4. Saupoudrer de sucre et de cannelle, ajouter quelques noisettes de beurre.',
      '5. Cuire 35 min à 200 °C.',
    ].join('\n'),
    prep_time: 20, servings: 6, is_public: false,
  }, [
    ['Pâte brisée', 1, 'pièce'], ['Pomme', 5, 'pièce'], ['Sucre', 60, 'g'],
    ['Beurre', 30, 'g'], ['Cannelle', 2, 'g'],
  ]);

  ajouterRecette(adminId, {
    title: 'Crème brûlée',
    description: 'Crème à la vanille et sa croûte de sucre caramélisé.',
    instructions: [
      '1. Faire chauffer la crème avec la gousse de vanille fendue, laisser infuser 10 min.',
      '2. Fouetter les jaunes d\'oeufs avec le sucre, puis verser la crème chaude dessus.',
      '3. Répartir dans des ramequins et cuire 1 h à 100 °C.',
      '4. Laisser refroidir au moins 2 h au frigo.',
      '5. Saupoudrer de cassonade et caraméliser au chalumeau juste avant de servir.',
    ].join('\n'),
    prep_time: 20, servings: 4, is_public: true,
  }, [
    ['Crème liquide', 500, 'ml'], ['Oeuf', 5, 'pièce'], ['Sucre', 100, 'g'],
    ['Gousse de vanille', 1, 'pièce'], ['Cassonade', 40, 'g'],
  ]);
});

seed();
console.log('Données de démo insérées :');
console.log('  admin@test.com / alice@test.com / bob@test.com (mot de passe : ' + DEMO_PASSWORD + ')');
