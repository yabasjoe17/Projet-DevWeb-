// Remplit la base avec des données de démo (commande : npm run db:seed)
// Attention : efface d'abord toutes les données existantes.
import bcrypt from 'bcryptjs';
import db from '../config/db.js';
import { creerTables } from './creerTables.js';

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
  const joeId = insertUser.run('joe', 'joe@test.com', hash, 'admin').lastInsertRowid;
  const williamId = insertUser.run('william', 'william@test.com', hash, 'user').lastInsertRowid;
  const mathisId = insertUser.run('mathis', 'mathis@test.com', hash, 'user').lastInsertRowid;

  // 3. Ingrédients (créés par joe, l'admin)
  const insertIngredient = db.prepare(
    'INSERT INTO ingredients (name, default_unit, created_by) VALUES (?, ?, ?)'
  );
  const ing = {};
  const ingredients = [
    ['Farine', 'g'], ['Sucre', 'g'], ['Oeuf', 'pièce'], ['Lait', 'ml'],
    ['Beurre', 'g'], ['Sel', 'g'], ['Poivre', 'g'], ["Huile d'olive", 'ml'],
    ['Oignon', 'pièce'], ['Ail', 'gousse'], ['Carotte', 'pièce'], ['Céleri', 'branche'],
    ['Persil', 'g'], ['Citron', 'pièce'], ['Spaghetti', 'g'], ['Guanciale', 'g'],
    ['Pecorino romano', 'g'], ['Parmesan', 'g'], ['Feuilles de lasagne', 'g'], ['Boeuf haché', 'g'],
    ['Passata (coulis de tomate)', 'ml'], ['Tomates pelées', 'g'], ['Vin rouge', 'ml'], ['Vin blanc', 'ml'],
    ['Riz arborio', 'g'], ['Cèpes', 'g'], ['Bouillon de légumes', 'ml'], ['Jarret de veau', 'pièce'],
    ['Mascarpone', 'g'], ['Biscuits à la cuillère', 'g'], ['Café', 'ml'], ['Cacao en poudre', 'g'],
    ['Crème liquide', 'ml'], ['Gousse de vanille', 'pièce'], ['Gélatine', 'feuille'], ['Fruits rouges', 'g'],
    ['Chocolat noir', 'g'], ["Poudre d'amande", 'g'], ['Sucre glace', 'g'],
  ];
  for (const [name, unit] of ingredients) {
    ing[name] = insertIngredient.run(name, unit, joeId).lastInsertRowid;
  }

  // 4. Recettes italiennes : 4 plats et 3 desserts, réparties entre les comptes,
  //    avec des recettes privées pour tester la visibilité
  const insertRecipe = db.prepare(`
    INSERT INTO recipes (user_id, title, description, instructions, prep_time, servings, is_public, image_url)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const insertRecipeIngredient = db.prepare(
    'INSERT INTO recipe_ingredients (recipe_id, ingredient_id, quantity, unit) VALUES (?, ?, ?, ?)'
  );

  // lignes : [nom de l'ingrédient, quantité, unité]
  function ajouterRecette(userId, r, lignes) {
    const id = insertRecipe.run(
      userId, r.title, r.description, r.instructions, r.prep_time, r.servings, r.is_public ? 1 : 0,
      `/images/recipes/${r.image}.jpg` // photos dans frontend/public/images/recipes
    ).lastInsertRowid;
    for (const [nom, quantite, unite] of lignes) {
      insertRecipeIngredient.run(id, ing[nom], quantite, unite);
    }
  }

  // --- Plats ---
  ajouterRecette(williamId, {
    title: 'Spaghetti alla carbonara',
    image: 'spaghetti-carbonara',
    description: "La vraie carbonara romaine : guanciale, pecorino et jaunes d'oeufs, sans crème.",
    instructions: [
      '1. Couper le guanciale en lardons et le faire dorer à sec dans une poêle.',
      "2. Fouetter les jaunes d'oeufs avec le pecorino râpé et beaucoup de poivre.",
      "3. Cuire les spaghetti al dente dans une eau bien salée, garder une louche d'eau de cuisson.",
      "4. Hors du feu, mélanger les pâtes avec le guanciale, puis avec la crème d'oeufs.",
      "5. Ajouter un peu d'eau de cuisson pour obtenir une sauce onctueuse et servir aussitôt.",
    ].join('\n'),
    prep_time: 25, servings: 4, is_public: true,
  }, [
    ['Spaghetti', 400, 'g'], ['Guanciale', 150, 'g'], ['Oeuf', 4, 'pièce'],
    ['Pecorino romano', 80, 'g'], ['Poivre', 3, 'g'],
  ]);

  ajouterRecette(williamId, {
    title: 'Lasagne alla bolognese',
    image: 'lasagne',
    description: 'Lasagnes à la bolognaise et à la béchamel, comme en Émilie-Romagne.',
    instructions: [
      "1. Faire revenir l'oignon, la carotte et le céleri hachés dans l'huile d'olive.",
      '2. Ajouter le boeuf haché, le faire dorer, déglacer au vin rouge.',
      '3. Ajouter la passata et laisser mijoter 1 h à feu doux.',
      "4. Béchamel : faire fondre le beurre, ajouter la farine, puis le lait en fouettant jusqu'à épaississement.",
      '5. Monter les lasagnes en alternant pâtes, ragù, béchamel et parmesan.',
      '6. Cuire 40 min à 180 °C et laisser reposer 10 min avant de servir.',
    ].join('\n'),
    prep_time: 50, servings: 6, is_public: false,
  }, [
    ['Feuilles de lasagne', 250, 'g'], ['Boeuf haché', 500, 'g'], ['Passata (coulis de tomate)', 700, 'ml'],
    ['Oignon', 1, 'pièce'], ['Carotte', 1, 'pièce'], ['Céleri', 1, 'branche'], ['Vin rouge', 100, 'ml'],
    ['Lait', 750, 'ml'], ['Beurre', 60, 'g'], ['Farine', 60, 'g'], ['Parmesan', 100, 'g'],
    ["Huile d'olive", 30, 'ml'],
  ]);

  ajouterRecette(mathisId, {
    title: 'Risotto ai funghi porcini',
    image: 'risotto-funghi',
    description: 'Risotto crémeux aux cèpes, monté au beurre et au parmesan.',
    instructions: [
      '1. Faire chauffer le bouillon et le garder frémissant.',
      "2. Faire revenir l'oignon émincé dans un peu de beurre, ajouter le riz et le nacrer 2 min.",
      '3. Déglacer au vin blanc et laisser évaporer.',
      '4. Ajouter le bouillon louche par louche en remuant, pendant environ 18 min.',
      '5. À mi-cuisson, ajouter les cèpes poêlés.',
      '6. Hors du feu, incorporer le reste du beurre et le parmesan, couvrir 2 min puis servir.',
    ].join('\n'),
    prep_time: 35, servings: 4, is_public: true,
  }, [
    ['Riz arborio', 320, 'g'], ['Cèpes', 300, 'g'], ['Bouillon de légumes', 1000, 'ml'],
    ['Vin blanc', 100, 'ml'], ['Oignon', 1, 'pièce'], ['Beurre', 60, 'g'], ['Parmesan', 60, 'g'],
  ]);

  ajouterRecette(joeId, {
    title: 'Osso buco alla milanese',
    image: 'osso-buco',
    description: 'Jarret de veau braisé, servi avec une gremolata au citron.',
    instructions: [
      "1. Fariner les jarrets et les faire dorer dans l'huile d'olive, puis les réserver.",
      "2. Faire revenir l'oignon, la carotte et le céleri hachés.",
      '3. Déglacer au vin blanc, ajouter les tomates pelées et le bouillon.',
      '4. Remettre les jarrets, couvrir et laisser mijoter 1 h 30 à feu doux.',
      "5. Gremolata : mélanger le zeste du citron, l'ail et le persil hachés, en parsemer la viande au moment de servir.",
    ].join('\n'),
    prep_time: 30, servings: 4, is_public: true,
  }, [
    ['Jarret de veau', 4, 'pièce'], ['Farine', 30, 'g'], ["Huile d'olive", 40, 'ml'],
    ['Oignon', 1, 'pièce'], ['Carotte', 1, 'pièce'], ['Céleri', 1, 'branche'], ['Vin blanc', 200, 'ml'],
    ['Tomates pelées', 400, 'g'], ['Bouillon de légumes', 300, 'ml'], ['Citron', 1, 'pièce'],
    ['Ail', 1, 'gousse'], ['Persil', 15, 'g'],
  ]);

  // --- Desserts ---
  ajouterRecette(williamId, {
    title: 'Tiramisù',
    image: 'tiramisu',
    description: 'Le classique au mascarpone et au café, à préparer la veille.',
    instructions: [
      "1. Séparer les blancs des jaunes. Fouetter les jaunes avec le sucre jusqu'à ce qu'ils blanchissent.",
      "2. Ajouter le mascarpone et mélanger jusqu'à obtenir une crème lisse.",
      '3. Monter les blancs en neige et les incorporer délicatement.',
      '4. Tremper rapidement les biscuits dans le café froid et en tapisser un plat.',
      '5. Alterner couches de biscuits et de crème, finir par la crème.',
      '6. Laisser au frigo au moins 6 h et saupoudrer de cacao juste avant de servir.',
    ].join('\n'),
    prep_time: 30, servings: 6, is_public: true,
  }, [
    ['Mascarpone', 500, 'g'], ['Oeuf', 4, 'pièce'], ['Sucre', 100, 'g'],
    ['Biscuits à la cuillère', 300, 'g'], ['Café', 300, 'ml'], ['Cacao en poudre', 20, 'g'],
  ]);

  ajouterRecette(mathisId, {
    title: 'Panna cotta aux fruits rouges',
    image: 'panna-cotta',
    description: 'Crème cuite à la vanille, servie avec un coulis de fruits rouges.',
    instructions: [
      "1. Faire ramollir la gélatine dans un bol d'eau froide.",
      '2. Chauffer la crème avec le sucre et la gousse de vanille fendue, sans faire bouillir.',
      '3. Hors du feu, ajouter la gélatine essorée et bien mélanger.',
      '4. Verser dans des verrines et laisser prendre 4 h au frigo.',
      '5. Mixer les fruits rouges avec un peu de sucre et napper les panna cotta avant de servir.',
    ].join('\n'),
    prep_time: 20, servings: 6, is_public: false,
  }, [
    ['Crème liquide', 500, 'ml'], ['Sucre', 60, 'g'], ['Gousse de vanille', 1, 'pièce'],
    ['Gélatine', 3, 'feuille'], ['Fruits rouges', 250, 'g'],
  ]);

  ajouterRecette(joeId, {
    title: 'Torta caprese',
    image: 'torta-caprese',
    description: 'Gâteau de Capri au chocolat et aux amandes, sans farine.',
    instructions: [
      '1. Faire fondre le chocolat et le beurre au bain-marie.',
      "2. Fouetter les jaunes d'oeufs avec le sucre, puis ajouter le chocolat fondu.",
      "3. Incorporer la poudre d'amande.",
      '4. Monter les blancs en neige et les incorporer délicatement.',
      '5. Cuire 40 min à 170 °C, laisser refroidir et saupoudrer de sucre glace.',
    ].join('\n'),
    prep_time: 25, servings: 8, is_public: true,
  }, [
    ['Chocolat noir', 200, 'g'], ['Beurre', 150, 'g'], ['Sucre', 150, 'g'],
    ['Oeuf', 4, 'pièce'], ["Poudre d'amande", 200, 'g'], ['Sucre glace', 10, 'g'],
  ]);
});

// Sur une base neuve, les tables n'existent pas encore : on les crée d'abord
creerTables();
seed();
console.log('Données de démo insérées :');
console.log('  joe@test.com (admin) / william@test.com / mathis@test.com (mot de passe : ' + DEMO_PASSWORD + ')');
