# ROADMAP v2 — Gestion de recettes, d'ingrédients et de listes de courses

Projet de groupe **React (Frontend) + Node.js (Backend)** — Thème 2
Équipe : **Joe et Mathis** (le groupe est passé de 3 à 2 personnes)
Période : **dimanche 29/11/2026 → vendredi 04/12/2026 (rendu max)**

Cette version remplace la précédente (prévue pour 3 personnes). Les deux membres sont **Joe** et **Mathis** : chaque bloc de la section 14 est écrit à leur nom.

---

## Sommaire

0. Comment utiliser ce fichier
1. Hypothèses de planning
2. Rappel des consignes du professeur
3. Périmètre fonctionnel (obligatoire / facultatif)
4. Technologies choisies et pourquoi
5. Architecture et arborescence
6. Modèle de base de données
7. Routes de l'API REST
8. Pages React et composant générique
9. Authentification et permissions
10. Sécurité : exigences et comment les prouver
11. Répartition du travail et tableau des contributions
12. Calendrier général
13. Guide Git et GitHub
14. Planning détaillé jour par jour et par personne
15. Plan de tests
16. Scénario de la vidéo de démonstration
17. Modèle de README
18. Checklists (quotidienne, finale)
19. Plan B si on a du retard
20. Utiliser l'IA sans se piéger

---

## 0. Comment utiliser ce fichier

- Le matin : aller dans la section 14, trouver le **jour** puis **son prénom**. Tout est écrit : objectif, tâches, durée, fichiers, commandes, tests, commits.
- **Règle n°1 : Joe ET Mathis commit sur GitHub, tous les jours, depuis leur propre PC et leur propre compte.** Un membre sans commit = 0 pour lui. Minimum quotidien et contrôle du soir : section 13.1 bis.
- Vue d'ensemble « qui fait quoi » : tableau jour par jour dans la section 11.
- Le soir : cocher la checklist du jour (section 18) et vérifier que le résultat attendu est atteint **pour de vrai** (on lance l'appli, on teste, on ne suppose pas).
- Chaque soir il y a un **point d'étape** (go / no-go) : si on est en retard, on applique le plan B de la section 19 **tout de suite**, pas le lendemain.
- Cocher des cases = modifier ce fichier. Pour éviter les conflits Git : `git pull` avant d'éditer, ne cocher que **ses propres lignes**, commit direct `docs: avancement roadmap`.
- Si un truc bloque plus de 30 minutes : le dire à l'autre, ne pas rester seul dessus.
- Un projet qui marche avec peu de fonctionnalités vaut mieux qu'un projet ambitieux qui plante. On finit d'abord l'obligatoire.

---

## 1. Hypothèses de planning

À corriger dans ce fichier si elles sont fausses.

| Hypothèse | Valeur retenue |
|---|---|
| Membres | 2 (Joe + Mathis) |
| Début | dimanche 29/11/2026 (aujourd'hui) |
| Rendu | vendredi 04/12/2026 au plus tard. **Objectif réel : rendre le jeudi 03/12 au soir**, le vendredi sert de marge |
| Temps par jour | dim 29/11 : **5h** · lun 30/11, mar 01/12, mer 02/12 : **3h30** · jeu 03/12 : **4h** |
| Total | ≈ **19h par personne**, soit ≈ 38h pour le groupe |
| Niveau | Débutants en React, Node.js et Git, avec aide de l'IA |
| Déjà réalisé | Inconnu : voir le tableau « Si vous avez déjà du code » en section 14 |

Soyons clairs : le planning précédent représentait ≈ 70h de travail réparti sur 3 personnes. Pour tenir à deux, **le périmètre a été réduit** (section 3) et le planning est **tendu**. Il tient si personne ne reste bloqué longtemps et si on respecte les points d'étape. Si vos heures réelles sont plus faibles que celles ci-dessus, dites-le tout de suite et on coupe davantage (plan B).

À propos du départ d'un membre : vérifiez auprès du professeur s'il faut déclarer le changement de groupe. Les commits déjà faits par la personne partie restent dans l'historique, ne les supprimez pas.

---

## 2. Rappel des consignes du professeur

| Consigne | Comment on la respecte | Section |
|---|---|---|
| Thème 2 : recettes, ingrédients, listes de courses | 3 entités : Recipe, Ingredient, ShoppingList | 3, 6 |
| API RESTful claire | Routes `/api/...`, verbes HTTP, codes de statut cohérents | 7 |
| 3 entités minimum hors User et tables de relation | Recipe, Ingredient, ShoppingList | 6 |
| 2 rôles minimum (User/Admin) | Champ `role` dans `users`, vérifié côté serveur | 9 |
| Un user n'accède qu'à ses données ou aux éléments publics | Vérification de propriété sur chaque route | 10 |
| Pas de fuite de données, pas de modification des données d'autrui | Colonnes explicites dans les SELECT, tests multi-comptes | 10, 15 |
| 1 composant React générique réutilisable | `DataTable` (recherche + pagination) utilisé sur 3 pages minimum | 8 |
| Interface adaptée au rôle | Lien/pages admin visibles seulement pour Admin (+ blocage serveur) | 9 |
| Chacun travaille sur le front ET le back | Répartition par fonctionnalité complète | 11 |
| Commits individuels visibles, 0 si aucun commit | Chacun commit depuis son propre compte et son propre PC | 13 |
| Aucun upload via l'interface GitHub | Tout passe par `git push` | 13 |
| Repo public | Créé dès le jour 1 | 13 |
| README avec procédure de lancement complète | Section 17, testée sur un autre ordinateur | 17 |
| Vidéo : parcours user, parcours admin, restrictions, composant générique | Scénario section 16 | 16 |
| Lien vidéo public non expirable (pas WeTransfer) | YouTube « non répertoriée » ou Drive « tous les utilisateurs avec le lien » | 16 |
| Pas d'excuse type pair-programming ou visio | Chacun code et commit sur sa machine | 13 |

---

## 3. Périmètre fonctionnel

### Obligatoire (MVP)

**Utilisateur connecté (rôle `user`)**
- S'inscrire, se connecter, se déconnecter
- Créer, modifier, supprimer **ses** recettes (titre, description, étapes, temps, nombre de personnes) avec leurs ingrédients (quantité + unité)
- Rendre une recette **publique ou privée** (c'est notre façon de « partager ou non »), voir les recettes publiques des autres en lecture seule
- Consulter et créer des ingrédients ; modifier/supprimer seulement ceux qu'on a créés
- Créer, renommer, supprimer **ses** listes de courses ; y ajouter/retirer des ingrédients, cocher/décocher un article

**Administrateur (rôle `admin`)**
- Tout ce que fait un user
- Voir tous les utilisateurs, changer leur rôle, supprimer un utilisateur (sauf soi-même)
- Voir **toutes** les recettes (même privées) et supprimer n'importe laquelle
- Modifier/supprimer n'importe quel ingrédient

### Retiré par rapport à la version à 3 (pour tenir le délai)

- Page d'accueil séparée (`/` redirige vers `/recipes`, onglet « publiques »)
- Page 404 dédiée (route inconnue → redirection)
- Statistiques admin
- Routes API imbriquées pour les ingrédients d'une recette : on envoie la liste dans le body du `POST`/`PUT` de la recette
- Recherche et pagination partout : elles existent dans **`DataTable`** et sont branchées sur les ingrédients et la liste des utilisateurs (admin) ; ailleurs, liste simple

### Facultatif : gelé, on n'y touche pas sauf s'il reste du temps le jeudi

Bouton « Ajouter les ingrédients d'une recette à une liste », limitation des tentatives de connexion, catégories, tests automatisés, favoris.

---

## 4. Technologies choisies et pourquoi

| Besoin | Choix | Pourquoi |
|---|---|---|
| Backend | **Node.js (version LTS) + Express** | Le plus répandu, beaucoup de doc, simple à comprendre |
| Base de données | **SQLite** avec `better-sqlite3` | Aucune installation de serveur, un seul fichier, le SQL reste le vrai SQL (pertinent en cybersécurité pour parler d'injections) |
| Mots de passe | **bcryptjs** | Hachage avec sel, pas de compilation native donc moins de bugs d'installation |
| Authentification | **JWT** (`jsonwebtoken`) | Classique, sans session serveur, facile à tester |
| Validation | **zod** | Schémas lisibles, messages d'erreur clairs |
| Sécurité HTTP | **helmet**, **cors** | En-têtes sécurisés, autoriser seulement notre front |
| Config | **dotenv** | Variables d'environnement hors du code |
| Frontend | **React + Vite** | Démarrage rapide, hot reload |
| Navigation | **react-router-dom** | Standard |
| Appels API | **fetch** natif | Pas de lib en plus à apprendre |
| Style | **CSS simple** (un fichier par composant ou un `index.css`) | Pas de temps pour apprendre un framework CSS |
| Tests API | **Thunder Client** (extension VS Code) ou Postman | Visuel, on garde les requêtes en collection |
| Versioning | **Git + GitHub** | Imposé |

Le token JWT sera stocké dans `localStorage` pour simplifier. C'est un compromis connu (sensible au XSS, mais React échappe déjà le contenu). On pourra l'expliquer au prof : l'alternative est un cookie `httpOnly`.

---

## 5. Architecture et arborescence

```
Navigateur (React, port 5173)
        │  fetch + header Authorization: Bearer <token>
        ▼
API Express (port 3001)  →  middlewares : helmet, cors, json, auth, rôle, validation
        │
        ▼
SQLite (fichier backend/database.sqlite)
```

```
recettes-app/
├── README.md
├── ROADMAP.md
├── .gitignore
├── backend/
│   ├── package.json
│   ├── .env.example
│   ├── server.js                  # démarre le serveur
│   ├── src/
│   │   ├── app.js                 # config Express, routes, erreurs
│   │   ├── config/db.js           # connexion SQLite + PRAGMA foreign_keys
│   │   ├── db/
│   │   │   ├── schema.sql         # création des tables
│   │   │   ├── init.js            # lance schema.sql
│   │   │   └── seed.js            # données de démo
│   │   ├── middleware/
│   │   │   ├── auth.js            # vérifie le token, charge req.user
│   │   │   ├── requireRole.js     # vérifie le rôle
│   │   │   ├── validate.js        # applique un schéma zod
│   │   │   └── errorHandler.js    # réponses d'erreur JSON
│   │   ├── schemas/               # schémas zod (auth, recipe, ingredient, list)
│   │   ├── controllers/           # auth, recipes, ingredients, lists, admin
│   │   └── routes/                # auth, recipes, ingredients, lists, admin
│   └── tests/
│       └── security.http          # requêtes de test sauvegardées
└── frontend/
    ├── package.json
    ├── .env.example
    ├── index.html
    └── src/
        ├── main.jsx
        ├── App.jsx                # routes React Router
        ├── index.css
        ├── api/client.js          # fonction fetch commune (ajoute le token)
        ├── context/AuthContext.jsx
        ├── components/
        │   ├── Navbar.jsx
        │   ├── ProtectedRoute.jsx
        │   ├── AdminRoute.jsx
        │   ├── DataTable.jsx      # composant générique
        │   ├── ConfirmModal.jsx
        │   └── ErrorMessage.jsx
        └── pages/
            ├── Login.jsx
            ├── Register.jsx
            ├── Recipes.jsx        # mes recettes
            ├── RecipeDetail.jsx
            ├── RecipeForm.jsx     # création + édition
            ├── Ingredients.jsx
            ├── Lists.jsx
            ├── ListDetail.jsx
            ├── Admin.jsx
```

Fichiers à **ne jamais** commit : `.env`, `node_modules/`, `backend/database.sqlite`.

---

## 6. Modèle de base de données

Mathis écrit `schema.sql` à partir de ce tableau (jour 1). Il faut activer `PRAGMA foreign_keys = ON;` à chaque connexion, sinon SQLite ignore les clés étrangères.

### Entités et attributs

**users**
| Attribut | Type | Contraintes |
|---|---|---|
| id | INTEGER | clé primaire, auto-incrément |
| username | TEXT | obligatoire, unique |
| email | TEXT | obligatoire, unique |
| password_hash | TEXT | obligatoire (jamais renvoyé par l'API) |
| role | TEXT | `'user'` ou `'admin'`, défaut `'user'` (CHECK) |
| created_at | TEXT | défaut date courante |

**recipes**
| Attribut | Type | Contraintes |
|---|---|---|
| id | INTEGER | clé primaire |
| user_id | INTEGER | clé étrangère → users(id), ON DELETE CASCADE |
| title | TEXT | obligatoire |
| description | TEXT | facultatif |
| instructions | TEXT | obligatoire |
| prep_time | INTEGER | minutes, ≥ 0 |
| servings | INTEGER | nombre de personnes, ≥ 1 |
| is_public | INTEGER | 0 ou 1, défaut 0 |
| created_at | TEXT | défaut date courante |

**ingredients**
| Attribut | Type | Contraintes |
|---|---|---|
| id | INTEGER | clé primaire |
| name | TEXT | obligatoire, unique (insensible à la casse : `COLLATE NOCASE`) |
| default_unit | TEXT | ex. g, ml, pièce (facultatif) |
| created_by | INTEGER | clé étrangère → users(id), ON DELETE SET NULL |
| created_at | TEXT | défaut date courante |

**recipe_ingredients** (table de relation Recipe ↔ Ingredient)
| Attribut | Type | Contraintes |
|---|---|---|
| id | INTEGER | clé primaire |
| recipe_id | INTEGER | → recipes(id), ON DELETE CASCADE |
| ingredient_id | INTEGER | → ingredients(id), ON DELETE RESTRICT |
| quantity | REAL | > 0 |
| unit | TEXT | facultatif |
| | | UNIQUE (recipe_id, ingredient_id) |

**shopping_lists**
| Attribut | Type | Contraintes |
|---|---|---|
| id | INTEGER | clé primaire |
| user_id | INTEGER | → users(id), ON DELETE CASCADE |
| name | TEXT | obligatoire |
| created_at | TEXT | défaut date courante |

**shopping_list_items** (table de relation ShoppingList ↔ Ingredient)
| Attribut | Type | Contraintes |
|---|---|---|
| id | INTEGER | clé primaire |
| list_id | INTEGER | → shopping_lists(id), ON DELETE CASCADE |
| ingredient_id | INTEGER | → ingredients(id), ON DELETE RESTRICT |
| quantity | REAL | > 0 |
| unit | TEXT | facultatif |
| is_checked | INTEGER | 0 ou 1, défaut 0 |
| | | UNIQUE (list_id, ingredient_id) |

### Relations

- Un **User** a plusieurs **Recipes** (1—N) et plusieurs **ShoppingLists** (1—N)
- Un **User** crée plusieurs **Ingredients** (1—N, `created_by`)
- Une **Recipe** contient plusieurs **Ingredients** et un **Ingredient** apparaît dans plusieurs **Recipes** (N—N via `recipe_ingredients`)
- Une **ShoppingList** contient plusieurs **Ingredients** et un **Ingredient** apparaît dans plusieurs **ShoppingLists** (N—N via `shopping_list_items`)

Conséquence de `RESTRICT` : on ne peut pas supprimer un ingrédient utilisé dans une recette ou une liste. L'API doit alors répondre **409** avec un message clair.

---

## 7. Routes de l'API REST

Préfixe : `/api`. Format de réponse d'erreur : `{ "error": "message lisible" }`.
Listes paginées : `{ "data": [...], "page": 1, "limit": 10, "total": 42 }`.

Codes utilisés : 200 OK, 201 créé, 204 supprimé (sans contenu), 400 données invalides, 401 non authentifié, 403 interdit, 404 introuvable, 409 conflit, 500 erreur serveur.

Règle : pour une ressource **privée d'un autre utilisateur**, on répond **404** (pas 403) afin de ne pas révéler qu'elle existe.

### Santé
| Méthode | URL | Accès | Description |
|---|---|---|---|
| GET | `/api/health` | public | Vérifie que le serveur tourne |

### Authentification (Joe)
| Méthode | URL | Accès | Description | Codes |
|---|---|---|---|---|
| POST | `/api/auth/register` | public | Inscription (rôle forcé à `user`) | 201, 400, 409 |
| POST | `/api/auth/login` | public | Connexion, renvoie `{ token, user }` | 200, 400, 401 |
| GET | `/api/auth/me` | connecté | Infos de l'utilisateur courant | 200, 401 |

### Recettes (Joe)
| Méthode | URL | Accès | Description | Codes |
|---|---|---|---|---|
| GET | `/api/recipes?scope=mine\|public\|all` | connecté (`all` : admin) | Mes recettes, recettes publiques, ou toutes (admin seulement) | 200, 401, 403 |
| GET | `/api/recipes/:id` | connecté | Détail + ingrédients. Autorisé si propriétaire, recette publique, ou admin | 200, 401, 404 |
| POST | `/api/recipes` | connecté | Créer. Body : champs de la recette + `ingredients: [{ ingredient_id, quantity, unit }]`. Le `user_id` vient du token | 201, 400, 401 |
| PUT | `/api/recipes/:id` | propriétaire | Modifier (y compris `is_public`) et **remplacer** la liste d'ingrédients | 200, 400, 401, 404 |
| DELETE | `/api/recipes/:id` | propriétaire ou admin | Supprimer | 204, 401, 404 |

### Ingrédients (Mathis)
| Méthode | URL | Accès | Description | Codes |
|---|---|---|---|---|
| GET | `/api/ingredients?search=&page=&limit=` | connecté | Catalogue paginé | 200, 401 |
| POST | `/api/ingredients` | connecté | Créer | 201, 400, 409 (nom déjà pris) |
| PUT | `/api/ingredients/:id` | créateur ou admin | Modifier | 200, 400, 403, 404, 409 |
| DELETE | `/api/ingredients/:id` | créateur ou admin | Supprimer | 204, 403, 404, 409 (utilisé ailleurs) |

### Listes de courses (Mathis)
| Méthode | URL | Accès | Description | Codes |
|---|---|---|---|---|
| GET | `/api/lists` | connecté | Mes listes | 200, 401 |
| GET | `/api/lists/:id` | propriétaire | Détail + articles | 200, 401, 404 |
| POST | `/api/lists` | connecté | Créer | 201, 400 |
| PUT | `/api/lists/:id` | propriétaire | Renommer | 200, 400, 404 |
| DELETE | `/api/lists/:id` | propriétaire | Supprimer | 204, 404 |
| POST | `/api/lists/:id/items` | propriétaire | Ajouter un article | 201, 400, 404, 409 |
| PUT | `/api/lists/:id/items/:itemId` | propriétaire | Quantité / coché | 200, 400, 404 |
| DELETE | `/api/lists/:id/items/:itemId` | propriétaire | Retirer l'article | 204, 404 |

### Administration (Joe, toutes protégées par `auth` + `requireRole('admin')`)
| Méthode | URL | Description | Codes |
|---|---|---|---|
| GET | `/api/admin/users?search=&page=&limit=` | Liste des utilisateurs (sans `password_hash`) | 200, 401, 403 |
| PATCH | `/api/admin/users/:id/role` | Changer le rôle (`user` / `admin`) | 200, 400, 403, 404 |
| DELETE | `/api/admin/users/:id` | Supprimer (interdit sur soi-même) | 204, 400, 403, 404 |

Pour l'admin : voir toutes les recettes = `GET /api/recipes?scope=all` ; les supprimer = `DELETE /api/recipes/:id` ; modifier/supprimer un ingrédient = routes `/api/ingredients/:id`.

**Total : 11 routes pour Joe, 12 pour Mathis** (plus `health`).

---

## 8. Pages React et composant générique

| Route | Accès | Page | Responsable |
|---|---|---|---|
| `/` | tous | redirige vers `/recipes` | Mathis |
| `/login` | public | Connexion | Joe |
| `/register` | public | Inscription | Joe |
| `/recipes` | connecté | Onglets : mes recettes (`DataTable`), recettes publiques (cartes), toutes les recettes (admin seulement) | Joe |
| `/recipes/new` | connecté | Créer une recette | Joe |
| `/recipes/:id` | connecté | Détail d'une recette | Joe |
| `/recipes/:id/edit` | propriétaire | Modifier une recette | Joe |
| `/ingredients` | connecté | Catalogue d'ingrédients | Mathis |
| `/lists` | connecté | Mes listes | Mathis |
| `/lists/:id` | propriétaire | Détail d'une liste | Mathis |
| `/admin` | admin | Utilisateurs (rôle, suppression) | Joe |
| `*` | tous | redirige vers `/` | Mathis |

### Composant générique : `DataTable`

Écrit par **Mathis**, utilisé par les deux membres. Props :

| Prop | Rôle |
|---|---|
| `columns` | liste `{ key, label, render? }` pour décrire les colonnes |
| `data` | tableau de lignes à afficher |
| `total`, `page`, `limit`, `onPageChange` | pagination pilotée par le serveur |
| `onSearch` | callback appelé quand on tape dans la barre de recherche |
| `renderActions(row)` | boutons de la dernière colonne (modifier, supprimer…) |
| `emptyMessage` | texte quand il n'y a aucune ligne |

Réutilisé dans : `Ingredients` (Mathis), `Recipes` — onglet « mes recettes » (Joe), `Admin` — utilisateurs (Joe). C'est ce qu'on montre dans la vidéo.

`ConfirmModal` (Mathis) : fenêtre « Êtes-vous sûr ? » réutilisée pour toutes les suppressions.

---

## 9. Authentification et permissions

**Inscription** : validation zod (username 3–30 caractères, email valide, mot de passe ≥ 8 caractères) → vérifier que l'email n'existe pas → `bcrypt.hash(password, 10)` → INSERT avec `role = 'user'` forcé côté serveur (on ignore tout `role` envoyé dans le body).

**Connexion** : chercher l'utilisateur par email → `bcrypt.compare` → si échec, message **identique** dans les deux cas (email inconnu ou mauvais mot de passe) : « Identifiants invalides » → sinon `jwt.sign({ id }, JWT_SECRET, { expiresIn: '24h' })`.

**Middleware `auth`** : lit `Authorization: Bearer <token>` → `jwt.verify` → **recharge l'utilisateur depuis la base** (id + rôle) et le met dans `req.user`. Ainsi, si un admin est rétrogradé ou un compte supprimé, l'effet est immédiat.

**Middleware `requireRole('admin')`** : renvoie 403 si `req.user.role` n'est pas le bon.

**Propriété** : dans chaque contrôleur qui touche à une ressource, on compare `resource.user_id` avec `req.user.id`. Ce contrôle est écrit **à la main dans le contrôleur**, ce n'est pas un détail à oublier.

**Côté React** : `AuthContext` garde `user` et `token` ; `ProtectedRoute` redirige vers `/login` ; `AdminRoute` redirige si `user.role !== 'admin'`. Ça sert uniquement à l'ergonomie : la vraie protection est dans l'API.

---

## 10. Sécurité : exigences et comment les prouver

| Exigence | Mise en œuvre | Test (section 15) |
|---|---|---|
| Inscription et connexion | Routes `/api/auth/*` | T1 à T5 |
| Hachage des mots de passe | `bcryptjs`, jamais de mot de passe en clair en base | T6 (ouvrir la base : colonne illisible) |
| Authentification sécurisée | JWT signé, expiration 24h, secret long dans `.env` | T4, T5 |
| Rôles User/Admin | Colonne `role` + `requireRole` | T12, T13 |
| Permissions côté backend | Contrôles dans les routes, pas seulement dans React | T12, T21 |
| Propriété des données | Comparaison `user_id` / `req.user.id` partout | T8 à T11, T16 |
| Validation des données | zod sur chaque POST/PUT/PATCH | T7, T17 |
| Routes privées protégées | Middleware `auth` sur tout sauf register/login/health | T4, T20 |
| Variables d'environnement | `.env` ignoré par Git, `.env.example` commité | revue du repo |
| Injections SQL | Requêtes préparées (`?`) uniquement, jamais de concaténation | T14 |
| Pas de fuite de données | SELECT avec colonnes explicites, pas de `SELECT *` sur `users` | T6, T15 |
| Impossible de modifier les données d'un autre | Tests avec 2 comptes | T9, T10, T11, T16 |
| Élévation de privilèges (mass assignment) | `role` et `user_id` ignorés dans les body | T3, T18 |
| En-têtes HTTP | `helmet` | vérif. DevTools |
| CORS | Autorisé seulement `http://localhost:5173` | vérif. manuelle |
| XSS | React échappe le texte, interdit d'utiliser `dangerouslySetInnerHTML` | T19 |

Règle d'or à répéter : **tout ce qui vient du client est suspect** (body, params, query, headers).

---

## 11. Répartition du travail et tableau des contributions

Répartition **par fonctionnalité complète** : chacun a des routes API et des écrans React. Les rôles Joe / Mathis peuvent être échangés tant que le tableau reste équilibré.

| Fonctionnalité | Joe | Mathis |
|---|---|---|
| Init serveur Express, middlewares erreurs/validation | Back | |
| Base de données (schéma, connexion, seed) | | Back |
| Authentification | Back + Front | |
| Recettes (API + pages) | Back + Front | |
| Administration | Back + Front | |
| Ingrédients (API + page) | | Back + Front |
| Listes de courses (API + pages) | | Back + Front |
| Init React, router, client API, Navbar | | Front |
| Composant générique `DataTable` + `ConfirmModal` | | Front |
| Tests croisés, README, vidéo | ✔ | ✔ |

### Qui fait quoi, jour par jour (vue d'ensemble)

| Jour | Joe | Mathis |
|---|---|---|
| **J1** Dim 29/11 (5h) | Repo GitHub, backend Express de base, **authentification complète** : API (inscription, connexion, `me`, middlewares auth et rôle) + front (AuthContext, pages Login et Register, routes protégées) | **Base de données** (`schema.sql`, `db.js`, seed), **init React** (Vite, router, client API, Navbar), squelette de `DataTable` |
| **J2** Lun 30/11 (3h30) | **API recettes** (5 routes) avec ingrédients, droits d'accès et tests à 2 comptes | `DataTable` terminé (recherche, pagination), `ConfirmModal`, **API ingrédients** (4 routes), début **API listes** (3 routes) |
| **J3** Mar 01/12 (3h30) | **API admin** (3 routes), pages **Recettes** (liste avec onglets) et **détail d'une recette** | Fin de l'**API listes** (articles), page **Ingrédients** avec `DataTable` |
| **J4** Mer 02/12 (3h30) | **Formulaire de recette** + éditeur d'ingrédients, **page Admin**. Gel des fonctionnalités | Pages **Listes** et **détail d'une liste**, états de chargement/erreur, redirections, CSS minimal. Gel des fonctionnalités |
| **J5** Jeu 03/12 (4h) | Tests croisés sur le code de Mathis, README (installation), test d'installation sur un autre PC, vidéo (auth, recettes, admin) | Tests croisés sur le code de Joe, README (API, structure, sécurité, contributions), lead de la vidéo, envoi du lien et dépôt du rendu |
| **J6** Ven 04/12 | Marge : corrections critiques seulement | Marge : corrections critiques seulement |

Le détail heure par heure de chacun (tâches, fichiers, commandes, tests, commits) est dans la section 14.

### Récapitulatif des contributions (à vérifier le jeudi)

| | Joe | Mathis |
|---|---|---|
| **Backend** | Init Express, middlewares (erreurs, validation, auth, rôle), auth register/login/me, CRUD recettes (+ ingrédients), routes admin (3) | Schéma SQL, connexion DB, seed, CRUD ingrédients (4 routes), CRUD listes + articles (8 routes) |
| **Frontend** | AuthContext, Login, Register, ProtectedRoute, AdminRoute, pages recettes (liste, détail, formulaire + éditeur d'ingrédients), page Admin | Init Vite/router, client API, Navbar, `DataTable`, `ConfirmModal`, pages ingrédients, listes, détail d'une liste |
| **Tests** | Teste le code de Mathis | Teste le code de Joe |
| **Docs** | README : installation + variables | README : API, structure, contributions |
| Routes API écrites | 11 | 12 |
| Pages/composants React | ≈ 9 | ≈ 9 |

Chacun a donc au moins **11 routes Node** et **9 pages/composants React**, plus ses propres commits front et back.

---

## 12. Calendrier général

| Jour | Date | Temps | Objectif de la journée | Point d'étape (go / no-go) |
|---|---|---|---|---|
| J1 | Dim 29/11 | 5h | Socle (repo, Express, DB, Vite) + authentification complète front + back + squelette `DataTable` | Inscription et connexion marchent depuis l'interface |
| J2 | Lun 30/11 | 3h30 | API recettes, API ingrédients, début API listes, `DataTable` + `ConfirmModal` terminés | Recettes et ingrédients testés avec 2 comptes |
| J3 | Mar 01/12 | 3h30 | API listes et admin terminées, pages recettes (liste, détail) et ingrédients | Toute l'API existe |
| J4 | Mer 02/12 | 3h30 | Formulaire recette, page admin, pages listes → **gel des fonctionnalités** | Tout le MVP est utilisable depuis l'interface |
| J5 | Jeu 03/12 | 4h | Tests croisés, README, installation sur un autre PC, vidéo, **rendu** | Rendu envoyé |
| J6 | Ven 04/12 | — | Journée de marge (corrections critiques uniquement) | — |

---

## 13. Guide Git et GitHub

### 13.1 Règles du jeu

- Chacun travaille **sur sa propre machine, avec son propre compte GitHub**. Aucune excuse type « on était en visio » ou « on a codé à deux » n'est acceptée.
- Aucun fichier n'est envoyé via l'interface web de GitHub (« Add file > Upload files » interdit). Tout passe par `git push`. L'interface web sert uniquement pour les pull requests, les reviews et les merges.
- Les commits reflètent le travail réellement fait par la personne. On ne fabrique pas de commits, on ne commit pas pour « faire du chiffre ».
- Commits **petits et fréquents** : une idée = un commit. Objectif : 3 à 6 commits par personne et par jour.
- Un projet où une personne n'a aucun commit = 0 pour cette personne : chacun vérifie son propre historique **chaque soir**.

### 13.1 bis Commits obligatoires : le minimum chaque jour

Les deux membres commit **tous les jours**, du travail qu'ils ont réellement fait (les messages d'exemple de chaque journée, section 14, servent de repère). Les deux doivent avoir poussé un premier commit **dès le dimanche 29/11 avant la fin de la première heure** : c'est le test que Git, le compte GitHub et l'e-mail sont bien configurés.

| Jour | Joe (minimum) | Mathis (minimum) |
|---|---|---|
| J1 Dim 29/11 | 6 commits | 5 commits |
| J2 Lun 30/11 | 5 commits | 5 commits |
| J3 Mar 01/12 | 5 commits | 5 commits |
| J4 Mer 02/12 | 4 commits | 4 commits |
| J5 Jeu 03/12 | 3 commits | 3 commits |
| **Total** | **≥ 23 commits** | **≥ 22 commits** |

À la fin du projet, chacun doit avoir **au moins 15 commits dans `main`** (après les merges), répartis sur plusieurs jours, avec du code **frontend ET backend**.

**Contrôle du soir (2 minutes, à deux, avant de fermer l'ordinateur)** :
1. Chacun fait `git push` : rien ne reste en local.
2. `git shortlog -sne --since="midnight"` : les deux noms apparaissent, avec le bon e-mail et le nombre de commits du jour.
3. Sur GitHub : Insights → Contributors, les deux apparaissent.
4. Si l'un des deux a moins que le minimum : il fait un vrai commit utile avant de dormir (une fonctionnalité terminée, un test, un fix, un bout de README), **jamais un commit vide ou artificiel**.

Si Mathis n'arrive pas à pousser (accès refusé) : vérifier qu'il a bien accepté l'invitation de collaborateur, qu'il est connecté au bon compte GitHub, et que l'URL du `git remote -v` est correcte. À régler **avant** de coder.

### 13.2 Création du repository (Joe, jour 1 — ou réutiliser le repo existant)

1. GitHub → **New repository** → nom `recettes-app` → **Public**.
2. Ne **pas** cocher « Add a README », « .gitignore » ni « license » : on pousse tout depuis le terminal.
3. Settings → Collaborators → **Add people** : Mathis (il accepte l'invitation par mail). Si un repo existe déjà avec un troisième membre, c'est ici qu'on le retire (ses commits restent dans l'historique, c'est normal).
4. En local :

```bash
mkdir recettes-app
cd recettes-app
git init -b main
# créer .gitignore, README.md (court) et copier ROADMAP.md
git add .
git commit -m "chore: initialisation du repository"
git remote add origin https://github.com/<compte-de-joe>/recettes-app.git
git push -u origin main
```

### 13.3 Configuration Git individuelle (tout le monde, jour 1)

```bash
git config --global user.name "Prénom Nom"
git config --global user.email "adresse-utilisée-sur-GitHub@exemple.com"
git config --global init.defaultBranch main
git config --global pull.rebase false
```

**Point critique** : l'e-mail doit être **l'un de ceux enregistrés dans votre compte GitHub** (Settings → Emails). Sinon vos commits n'apparaissent pas comme les vôtres. Si vous cochez « Keep my email address private », utilisez l'adresse `ID+pseudo@users.noreply.github.com` affichée sur cette page.

Authentification : la première fois que vous faites `git push`, Git Credential Manager ouvre le navigateur pour vous connecter. Sinon, créer un *Personal Access Token* (Settings → Developer settings) et l'utiliser comme mot de passe.

### 13.4 Clonage (Mathis, jour 1)

```bash
git clone https://github.com/<compte-de-joe>/recettes-app.git
cd recettes-app
git log --oneline            # on doit voir le commit d'initialisation
```

### 13.5 Organisation des branches

- `main` : toujours dans un état qui **démarre et fonctionne**. On ne pousse jamais directement dessus (sauf commit `docs:` sur le ROADMAP).
- Une branche **par fonctionnalité**, courte (1 à 2 jours max), créée depuis `main` à jour :
  `feature/auth-back`, `feature/auth-front`, `feature/recipes-back`, `feature/recipes-front`, `feature/ingredients-back`, `feature/ingredients-front`, `feature/lists-back`, `feature/lists-front`, `feature/admin-back`, `feature/admin-front`, `feature/datatable`, `fix/nom-du-bug`, `docs/readme`.
- Facultatif mais conseillé : GitHub → Settings → Branches → règle sur `main` « Require a pull request before merging ».

### 13.6 Routine quotidienne (à faire tous les jours)

```bash
# 1. Début de journée : récupérer le travail des autres
git switch main
git pull

# 2. Créer sa branche (ou revenir dessus et la mettre à jour)
git switch -c feature/recipes-back          # nouvelle branche
# ou
git switch feature/recipes-back
git merge main                              # intégrer les nouveautés de main

# 3. Travailler, puis commit régulièrement
git status                                  # TOUJOURS regarder ce qui va partir
git add backend/src/controllers/recipes.controller.js
git commit -m "feat(recipes): route GET /api/recipes avec pagination"

# 4. Envoyer sa branche
git push -u origin feature/recipes-back     # la 1re fois
git push                                    # ensuite
```

Éviter `git add .` sans avoir lu `git status` : c'est comme ça qu'un `.env` ou une base de données se retrouve sur GitHub.

### 13.7 Pull request, review et merge

1. Sur GitHub, bouton **Compare & pull request** après un push. Titre clair, description courte (ce qui a été fait + comment tester).
2. **L'autre membre** relit (même rapidement), lance la branche si possible, commente. Le but n'est pas de bloquer, c'est que tout le monde comprenne le code des autres.
3. Choisir **Create a merge commit** (pas « Squash ») pour conserver tous les commits individuels dans l'historique.
4. Après merge : tout le monde fait `git switch main && git pull`.
5. Supprimer la branche (bouton sur GitHub) et en local : `git branch -d feature/recipes-back`.

### 13.8 Résoudre un conflit

Un conflit arrive quand deux personnes modifient les mêmes lignes.

```bash
git switch feature/ma-branche
git merge main
# Git dit : CONFLICT (content): Merge conflict in <fichier>
```

1. Ouvrir le fichier : repérer les marqueurs
   ```
   <<<<<<< HEAD
   (ma version)
   =======
   (version de main)
   >>>>>>> main
   ```
2. Décider ensemble de ce qui reste (souvent : garder les deux), puis **supprimer les trois lignes de marqueurs**.
3. `git add <fichier>` puis `git commit` (le message par défaut convient).
4. Relancer le projet pour vérifier que ça marche, puis `git push`.

En cas de panne : `git merge --abort` annule la fusion. Prévenir pour éviter les conflits : annoncer dans le groupe quand on touche un fichier partagé (`app.js`, `App.jsx`, `index.css`, `package.json`).

### 13.9 Fichier `.gitignore` (à la racine)

```
# dépendances
node_modules/

# secrets et configuration locale
.env
.env.local

# base de données locale
backend/*.sqlite
backend/*.db

# build
frontend/dist/
dist/

# logs et système
*.log
npm-debug.log*
.DS_Store
Thumbs.db

# éditeur
.vscode/
.idea/
```

Si un secret a été poussé par erreur : changer le secret (le supprimer du dépôt ne suffit pas, il reste dans l'historique) et prévenir le groupe.

### 13.10 Convention des messages de commit

Format : `type(zone): ce qui a été fait`, au présent, en français.

| Type | Usage |
|---|---|
| `feat` | nouvelle fonctionnalité |
| `fix` | correction de bug |
| `docs` | README, ROADMAP |
| `test` | tests |
| `refactor` | nettoyage sans changer le comportement |
| `chore` | configuration, dépendances |

Exemples : `feat(auth): hachage du mot de passe avec bcryptjs`, `fix(recipes): renvoyer 404 pour une recette privée d'un autre`, `chore(frontend): ajout de react-router-dom`.

### 13.11 Vérifier que les contributions sont bien visibles

À faire **dès le jour 1 puis chaque soir** :

1. **GitHub → Insights → Contributors** : chaque membre doit apparaître avec ses commits (le graphe se base sur `main`, donc il se remplit après les merges).
2. **Sur le profil GitHub** (carré de contributions) : les commits mergés dans `main` y apparaissent.
3. En terminal :
   ```bash
   git shortlog -sne --all           # nombre de commits par auteur (nom + e-mail)
   git log --format="%an | %ae | %s" -15
   git log --author="Mathis" --oneline
   ```
4. Sur GitHub, ouvrir un de ses commits : l'avatar et le pseudo doivent être affichés. Si le commit n'a **pas d'avatar** (juste un nom grisé), c'est que l'e-mail Git n'est pas lié au compte : corriger l'e-mail (13.3) et refaire un commit. Les anciens commits mal attribués ne se corrigent pas facilement, d'où l'intérêt de vérifier dès le jour 1.
5. Le soir du jour 4 : remplir le tableau de contributions (section 11) avec les liens réels vers des commits de chacun.

---

## 14. Planning détaillé jour par jour et par personne

Légende : **Dépend de** = ce qu'il faut avoir reçu de l'autre. **Tests** = comment vérifier que ça marche vraiment. Les durées sont des estimations avec l'aide de l'IA, pas des quotas : si une tâche dépasse de 30 minutes, on prévient l'autre et on applique le plan B si besoin.

Outils à avoir avant J1 : Node.js LTS, Git, VS Code (extension **Thunder Client**), **DB Browser for SQLite**.

### Si vous avez déjà du code (à vérifier les 10 premières minutes de J1)

Vous avez travaillé quelques jours à trois : une partie du squelette existe peut-être. Lancez `git log --oneline` et essayez de démarrer ce qui existe. Puis :

| Ce qui existe et **fonctionne** | Ce qu'on fait |
|---|---|
| Repo GitHub + `.gitignore` | Le réutiliser, ne pas le recréer |
| Backend Express qui démarre | Sauter « Backend de base » (Joe, J1) |
| Frontend Vite + routes | Sauter « Init React » (Mathis, J1) |
| Schéma SQL + `db.js` | Sauter « Base de données » (Mathis, J1) |
| Auth (inscription/connexion) | Sauter les blocs auth, mais **refaire les tests T1 à T6** |
| Code d'un autre bloc | Le relire en entier, le tester, puis l'intégrer : on doit pouvoir l'expliquer |

Le temps gagné est reporté sur le bloc suivant du même jour (pas de tâche en plus : on avance l'échéance). Si du code a été écrit par le membre parti, il reste dans l'historique ; le reprendre est possible, mais **uniquement si vous le comprenez**.

---

### JOUR 1 — Dimanche 29/11 — Socle et authentification (5h)

**Objectif commun** : le backend et le frontend démarrent, la base existe, on peut s'inscrire et se connecter depuis React. Les deux ont poussé des commits.

#### Joe — branches `main`, `feature/backend-init`, `feature/auth-back`, `feature/auth-front`
- **Tâches**
  - (10 min) Inventaire (tableau ci-dessus)
  - (20 min) Repo public (le créer **vide**, sans README, si pas déjà fait), inviter Mathis (section 13.2), config Git (13.3), `.gitignore`, README court, `ROADMAP.md`, premier push
  - (50 min) **Backend de base** : `backend/`, `npm init`, paquets, `server.js` + `src/app.js` avec `GET /api/health`, `.env.example` (`PORT`, `JWT_SECRET`, `CLIENT_URL`), scripts `dev` et `start`, `errorHandler.js` (réponse `{ error }`, route 404 JSON), `validate.js` (reçoit un schéma zod, renvoie 400)
  - (70 min) **Auth back** : `schemas/auth.schema.js` + `controllers/auth.controller.js` : `register` (email unique → 409, hachage bcrypt, `role = 'user'` forcé, réponse **sans** `password_hash`), `login` (message unique « Identifiants invalides », JWT 24h), `me`
  - (35 min) `middleware/auth.js` (lit `Bearer`, `jwt.verify`, recharge l'utilisateur en base, remplit `req.user`) + `middleware/requireRole.js`
  - (25 min) `routes/auth.routes.js`, branchement dans `app.js`, tests Thunder Client, PR
  - (45 min) **Auth front** : `context/AuthContext.jsx` (état `user`/`token`, `login`, `register`, `logout`, au chargement : `/api/auth/me` si un token existe)
  - (30 min) `Login.jsx` et `Register.jsx` branchés sur l'API, messages d'erreur du serveur
  - (15 min) `ProtectedRoute.jsx` et `AdminRoute.jsx`
- **Notions** : middleware Express (`req, res, next`), variables d'environnement, hash vs chiffrement, sel, structure d'un JWT, `useContext`, `localStorage`, redirection avec `<Navigate>`, pourquoi cacher un lien n'est **pas** de la sécurité
- **Fichiers** : `.gitignore`, `README.md`, `backend/package.json`, `server.js`, `src/app.js`, `middleware/errorHandler.js`, `validate.js`, `auth.js`, `requireRole.js`, `schemas/auth.schema.js`, `controllers/auth.controller.js`, `routes/auth.routes.js`, `context/AuthContext.jsx`, `pages/Login.jsx`, `pages/Register.jsx`, `components/ProtectedRoute.jsx`, `components/AdminRoute.jsx`
- **Commandes**
  ```bash
  cd backend && npm init -y
  npm install express cors dotenv better-sqlite3 bcryptjs jsonwebtoken zod helmet
  npm install -D nodemon
  npm run dev
  ```
  Générer un secret : `node -p "require('crypto').randomBytes(32).toString('hex')"` puis le mettre dans son `.env` local.
- **Dépend de** : le schéma + `db.js` de Mathis (vers la 90ᵉ minute) pour tester l'auth ; le routeur et `client.js` de Mathis (vers la 160ᵉ minute) pour l'auth front. En attendant : zod, contrôleurs, contexte React.
- **Tests**
  - `http://localhost:3001/api/health` → `{"status":"ok"}` ; URL inconnue → JSON 404
  - register valide → 201 sans `password_hash` ; même email → 409 ; email invalide → 400 ; `"role":"admin"` dans le body → utilisateur créé en `user`
  - login correct → token ; mauvais mot de passe → 401 « Identifiants invalides » ; `/api/auth/me` sans token → 401, avec token → 200
  - base ouverte : colonne `password_hash` illisible (`$2a$`/`$2b$`)
  - UI : inscription, connexion, rafraîchir la page (reste connecté), déconnexion, `/recipes` déconnecté → redirigé vers `/login`
- **Résultat attendu** : repo en ligne avec 2 personnes, auth complète testée de bout en bout.
- **Commits** : `chore: initialisation du repository` · `feat(backend): serveur Express avec route /api/health` · `feat(backend): middlewares d'erreurs et de validation zod` · `feat(auth): inscription avec hachage bcrypt` · `feat(auth): connexion et génération du JWT` · `feat(auth): middlewares d'authentification et de rôle` · `feat(auth): contexte d'authentification React` · `feat(auth): pages de connexion et d'inscription` · `feat(auth): ProtectedRoute et AdminRoute`

#### Mathis — branches `feature/database`, `feature/frontend-init`, `feature/datatable`
- **Tâches**
  - (15 min) Config Git (13.3), clone, inventaire
  - (60 min) **`schema.sql`** : les 6 tables du modèle (section 6), avec `CHECK`, `UNIQUE`, `FOREIGN KEY`, `IF NOT EXISTS`
  - (25 min) `config/db.js` (ouvre `database.sqlite`, `PRAGMA foreign_keys = ON`) et `db/init.js`, script `npm run db:init`. **PR en priorité** (Joe en a besoin)
  - (60 min) **Init React** : projet Vite dans `frontend/`, dossiers `pages`, `components`, `context`, `api`, `react-router-dom`, `App.jsx` (routes vides), `Navbar` simple, `api/client.js` (`apiFetch` : URL de base, JSON, token, erreur lisible), `.env.example`. **PR en priorité**
  - (40 min) `db/seed.js` : admin (`admin@test.com`), deux users (`alice@test.com`, `bob@test.com`) avec mots de passe hachés, ~8 ingrédients, 2 recettes d'Alice dont une publique. Script `npm run db:seed` (efface les données de démo avant de recréer)
  - (100 min) **Squelette de `DataTable.jsx`** : colonnes en props, données en props, colonne d'actions (`renderActions`), `emptyMessage`, CSS minimal
- **Notions** : `CREATE TABLE`, clés étrangères, `ON DELETE CASCADE / RESTRICT`, pourquoi `foreign_keys = ON` est nécessaire, composant, props, `useState`, routes React Router, composant piloté par des props
- **Fichiers** : `backend/src/db/schema.sql`, `init.js`, `seed.js`, `config/db.js`, `frontend/` (squelette), `src/App.jsx`, `components/Navbar.jsx`, `api/client.js`, `components/DataTable.jsx`
- **Commandes**
  ```bash
  npm run db:init && npm run db:seed
  npm create vite@latest frontend -- --template react
  cd frontend && npm install && npm install react-router-dom && npm run dev
  ```
- **Dépend de** : `package.json` de Joe (pour `better-sqlite3` et `bcryptjs`). En attendant, écrire `schema.sql` en local.
- **Tests**
  - `npm run db:init` deux fois de suite sans erreur ; dans DB Browser : 6 tables ; insérer une recette avec un `user_id` inexistant → erreur de clé étrangère
  - `npm run db:seed` : 3 utilisateurs, mots de passe hachés
  - `http://localhost:5173` s'affiche sans erreur rouge en console, la Navbar navigue
  - `DataTable` affiche 3 lignes de fausses données avec des boutons d'action
- **Résultat attendu** : base de démo utilisable, frontend qui démarre, base du composant générique.
- **Commits** : `feat(db): schéma SQL des tables` · `feat(db): connexion SQLite avec clés étrangères activées` · `chore(frontend): création du projet Vite React` · `feat(frontend): routing, Navbar et client API` · `feat(db): seed avec admin, utilisateurs et ingrédients de démo` · `feat(frontend): squelette du composant DataTable`

**Point d'étape J1** : inscription et connexion fonctionnent depuis l'interface (tests T1 à T5 passent), `git shortlog -sne` montre 2 auteurs. Sinon : avant de dormir, décider qui finit quoi demain matin. **Contrôle des commits** : `git shortlog -sne --since="midnight"` → au moins 6 commits pour Joe et 5 pour Mathis, tous poussés sur GitHub.

---

### JOUR 2 — Lundi 30/11 — API recettes et ingrédients, `DataTable` finalisé (3h30)

**Objectif commun** : recettes et ingrédients fonctionnent côté API, testés avec 2 comptes ; `DataTable` et `ConfirmModal` mergés avant la fin de la séance.

#### Joe — branche `feature/recipes-back`
- **Tâches**
  - (25 min) `schemas/recipe.schema.js` : titre, instructions obligatoires, `prep_time` ≥ 0, `servings` ≥ 1, `is_public` booléen, `ingredients` tableau d'objets `{ ingredient_id, quantity > 0, unit }`
  - (40 min) `GET /api/recipes` : `scope=mine` → `user_id = ?`, `scope=public` → `is_public = 1`, `scope=all` → admin seulement (sinon 403)
  - (30 min) `GET /api/recipes/:id` avec les ingrédients (jointure) et la règle : propriétaire OU publique OU admin, sinon 404
  - (35 min) `POST /api/recipes` : `user_id` vient de `req.user.id` ; insertion de la recette **et** des lignes `recipe_ingredients` dans une transaction (`db.transaction`)
  - (30 min) `PUT /api/recipes/:id` (propriétaire seulement) : met à jour la recette, supprime puis recrée les lignes d'ingrédients dans une transaction
  - (15 min) `DELETE /api/recipes/:id` (propriétaire ou admin)
  - (35 min) Tests avec Alice et Bob, PR
- **Notions** : jointures SQL, transaction, `LIKE ?` avec la valeur passée en paramètre (jamais collée dans la requête), 404 vs 403
- **Fichiers** : `schemas/recipe.schema.js`, `controllers/recipes.controller.js`, `routes/recipes.routes.js`, `app.js`
- **Dépend de** : seed de Mathis (J1), `auth` (à lui).
- **Tests** (Alice = `alice@test.com`, Bob = `bob@test.com`)
  - Alice crée une recette privée avec 2 ingrédients → 201 ; Bob ne la voit ni en `scope=public` ni via `GET /api/recipes/:id` (404)
  - Alice la passe en publique → Bob peut la lire mais `PUT` et `DELETE` donnent 404 ou 403
  - `scope=all` avec Alice → 403 ; avec l'admin → 200 et toutes les recettes
  - body invalide (titre vide, `servings: -3`, quantité négative) → 400
  - `"user_id": 2` dans le body d'un `POST` → ignoré
  - `PUT` avec une nouvelle liste d'ingrédients → l'ancienne est bien remplacée
- **Résultat attendu** : 5 routes recettes complètes et testées avec 2 comptes.
- **Commits** : `feat(recipes): validation des recettes et de leurs ingrédients` · `feat(recipes): liste par scope mine, public et all` · `feat(recipes): détail avec ingrédients et contrôle d'accès` · `feat(recipes): création avec ingrédients en transaction` · `feat(recipes): modification réservée au propriétaire` · `feat(recipes): suppression propriétaire ou admin`

#### Mathis — branches `feature/datatable`, `feature/ingredients-back`, `feature/lists-back`
- **Tâches**
  - (35 min) **Finir `DataTable`** : barre de recherche (`onSearch` avec un petit délai), pagination (précédent/suivant + « page X sur Y »)
  - (25 min) `components/ConfirmModal.jsx` (`open`, `message`, `onConfirm`, `onCancel`). **PR prioritaire** pour Joe
  - (15 min) `schemas/ingredient.schema.js`
  - (30 min) `GET /api/ingredients` (recherche sur le nom, pagination, format `{ data, page, limit, total }`)
  - (20 min) `POST /api/ingredients` (409 si le nom existe, `created_by = req.user.id`)
  - (25 min) `PUT` et `DELETE /api/ingredients/:id` : créateur ou admin, sinon 403 ; 409 « ingrédient utilisé » si contrainte de clé étrangère
  - (45 min) **Listes (début)** : `schemas/list.schema.js`, `GET /api/lists` (**uniquement** `WHERE user_id = req.user.id`), `POST /api/lists`, `GET /api/lists/:id` (404 si pas à soi)
  - (15 min) Tests rapides Alice/Bob, PR
- **Notions** : `debounce`, composant contrôlé, `COLLATE NOCASE`, erreurs SQLite (`SQLITE_CONSTRAINT_UNIQUE`, `SQLITE_CONSTRAINT_FOREIGNKEY`), `req.user` rempli par le middleware
- **Fichiers** : `components/DataTable.jsx`, `components/ConfirmModal.jsx`, `schemas/ingredient.schema.js`, `controllers/ingredients.controller.js`, `routes/ingredients.routes.js`, `schemas/list.schema.js`, `controllers/lists.controller.js`, `routes/lists.routes.js`
- **Dépend de** : `auth` de Joe (J1).
- **Tests**
  - `DataTable` : recherche qui filtre, pagination qui change de page ; `ConfirmModal` s'ouvre, confirme, annule
  - Alice crée « Farine » → 201 ; « farine » → 409 ; Bob `PUT`/`DELETE` dessus → 403 ; Alice et l'admin peuvent ; ingrédient utilisé dans une recette → 409
  - Alice crée une liste ; Bob fait `GET /api/lists` → vide ; Bob `GET /api/lists/<id d'Alice>` → 404
- **Résultat attendu** : composant générique terminé, 4 routes ingrédients complètes, 3 routes listes faites.
- **Commits** : `feat(frontend): DataTable avec recherche et pagination` · `feat(frontend): composant ConfirmModal` · `feat(ingredients): liste paginée avec recherche` · `feat(ingredients): création avec détection des doublons` · `feat(ingredients): modification et suppression selon le créateur` · `feat(lists): création et lecture limitées au propriétaire`

**Point d'étape J2** : recettes et ingrédients testés avec 2 comptes, `DataTable` utilisable. Sinon : plan B n°1 et 2 (section 19). **Contrôle des commits** : `git shortlog -sne --since="midnight"` → au moins 5 commits pour Joe et 5 pour Mathis, tous poussés sur GitHub.

---

### JOUR 3 — Mardi 01/12 — Fin de l'API, premières pages (3h30)

**Objectif commun** : toute l'API existe. Les pages recettes (liste, détail) et ingrédients sont utilisables.

#### Joe — branches `feature/admin-back`, `feature/recipes-front`
- **Tâches**
  - (15 min) `routes/admin.routes.js` avec `router.use(auth, requireRole('admin'))` en tête
  - (30 min) `GET /api/admin/users` (colonnes explicites **sans** `password_hash`, recherche, pagination)
  - (20 min) `PATCH /api/admin/users/:id/role` (valeurs `user`/`admin` seulement)
  - (20 min) `DELETE /api/admin/users/:id` (400 si on se supprime soi-même)
  - (20 min) Tests : Alice → 403 partout, admin → 200, aucun `password_hash` ; PR
  - (60 min) `pages/Recipes.jsx` : onglets « Mes recettes » (`DataTable`), « Publiques » (cartes simples), « Toutes » (visible seulement pour l'admin)
  - (45 min) `pages/RecipeDetail.jsx` : titre, description, étapes, ingrédients avec quantités, public/privé ; boutons Modifier/Supprimer **seulement** pour le propriétaire (suppression : aussi admin), avec `ConfirmModal`
- **Notions** : `router.use`, `useEffect` pour charger des données, états de chargement et d'erreur, `useParams`, rendu conditionnel
- **Fichiers** : `routes/admin.routes.js`, `controllers/admin.controller.js`, `pages/Recipes.jsx`, `pages/RecipeDetail.jsx`, `App.jsx`
- **Dépend de** : `DataTable` et `ConfirmModal` de Mathis (J2).
- **Tests** : API admin : T12, T13, T21, T22. Alice voit « Mes recettes » et « Publiques » mais pas « Toutes » ; admin voit les trois. Bob voit une recette publique d'Alice sans boutons de modification.
- **Résultat attendu** : 3 routes admin terminées, deux pages recettes fonctionnelles.
- **Commits** : `feat(admin): routes protégées par le rôle admin` · `feat(admin): liste des utilisateurs sans données sensibles` · `feat(admin): changement de rôle et suppression d'un utilisateur` · `feat(recipes): page liste avec onglets` · `feat(recipes): page détail avec boutons selon le propriétaire`

#### Mathis — branches `feature/lists-back`, `feature/ingredients-front`
- **Tâches**
  - (20 min) `PUT /api/lists/:id` (renommer) et `DELETE /api/lists/:id`
  - (40 min) Articles : `POST /api/lists/:id/items` (liste à soi, ingrédient existant, 409 si déjà présent), `PUT /api/lists/:id/items/:itemId` (quantité, `is_checked`), `DELETE`
  - (20 min) Tests Alice/Bob, PR
  - (50 min) `pages/Ingredients.jsx` avec `DataTable` : liste, recherche, pagination
  - (25 min) Formulaire d'ajout d'ingrédient
  - (55 min) Boutons « Modifier » et « Supprimer » **visibles seulement pour le créateur ou l'admin**, modale de modification, `ConfirmModal`, affichage du message 409
- **Notions** : jointures, composition de composants, réutilisation d'un composant générique avec des colonnes différentes
- **Fichiers** : `controllers/lists.controller.js`, `routes/lists.routes.js`, `pages/Ingredients.jsx`
- **Dépend de** : `DataTable` et `ConfirmModal` (à lui).
- **Tests**
  - API : Bob `GET`/`PUT`/`DELETE` sur la liste d'Alice → 404 ; même ingrédient ajouté deux fois → 409 ; article coché visible au `GET` suivant
  - UI : un ingrédient créé par Alice a les boutons pour Alice et l'admin, pas pour Bob ; supprimer un ingrédient utilisé affiche l'erreur
- **Résultat attendu** : API listes complète (8 routes), page ingrédients complète avec le composant générique.
- **Commits** : `feat(lists): renommage et suppression d'une liste` · `feat(lists): ajout d'articles avec contrôle de propriété` · `feat(lists): cocher et supprimer un article` · `feat(ingredients): page avec DataTable` · `feat(ingredients): modification et suppression avec confirmation`

**Point d'étape J3** : toute l'API existe, `GET` sur chaque route répond. Sinon : plan B n°3 à 5. **Contrôle des commits** : `git shortlog -sne --since="midnight"` → au moins 5 commits pour Joe et 5 pour Mathis, tous poussés sur GitHub.

---

### JOUR 4 — Mercredi 02/12 — Fin des pages, gel des fonctionnalités (3h30)

**Objectif commun** : tout le MVP est utilisable depuis l'interface. **À la fin de la séance : gel des fonctionnalités** (plus aucune nouvelle branche `feature/*`).

#### Joe — branche `feature/recipes-form` puis `feature/admin-front`
- **Tâches**
  - (60 min) `pages/RecipeForm.jsx` (création + édition) : champs de la recette, case « publique » ; en édition, charger la recette existante
  - (45 min) `components/RecipeIngredientsEditor.jsx` : choisir dans le catalogue (`GET /api/ingredients`), quantité, unité, ajouter/retirer des lignes ; envoyer le tableau dans le body
  - (15 min) Brancher les routes `/recipes/new` et `/recipes/:id/edit` dans `App.jsx`, redirection après sauvegarde
  - (70 min) `pages/Admin.jsx` : `DataTable` des utilisateurs (recherche, pagination, sélecteur de rôle, suppression avec `ConfirmModal`, **pas** de bouton supprimer sur son propre compte) ; le lien « Admin » dans la Navbar visible seulement pour un admin (prévenir Mathis : il touche `Navbar.jsx`)
  - (20 min) Tests UI et corrections, PR
- **Notions** : formulaire contrôlé avec tableau de lignes, `map` / `filter` pour mettre à jour un état tableau, `useNavigate`, composition de composants
- **Fichiers** : `pages/RecipeForm.jsx`, `components/RecipeIngredientsEditor.jsx`, `pages/Admin.jsx`, `App.jsx`, `components/Navbar.jsx`
- **Dépend de** : `GET /api/ingredients` et `DataTable` de Mathis (déjà faits), ses propres routes admin (J3).
- **Tests** : Alice crée une recette avec 2 ingrédients, la modifie (change un ingrédient), la rend publique, la supprime. Admin : page Admin, change le rôle de Bob puis le remet, supprime un utilisateur de test. Alice sur `/admin` → redirection ; avec son token sur `/api/admin/users` (Thunder Client) → 403.
- **Résultat attendu** : cycle complet « créer → lire → modifier → supprimer » d'une recette et administration des utilisateurs depuis l'interface.
- **Commits** : `feat(recipes): formulaire de création et d'édition` · `feat(recipes): éditeur d'ingrédients dans le formulaire` · `feat(admin): page admin avec liste des utilisateurs` · `feat(admin): changement de rôle et suppression avec confirmation` · `feat(navbar): lien admin visible selon le rôle`

#### Mathis — branche `feature/lists-front`
- **Tâches**
  - (50 min) `pages/Lists.jsx` : mes listes, créer, renommer, supprimer avec `ConfirmModal`
  - (85 min) `pages/ListDetail.jsx` : articles avec cases à cocher, ajout (choix dans le catalogue + quantité), modification de la quantité, suppression
  - (25 min) États de chargement, d'erreur et « vide » communs (composant `ErrorMessage` + messages « Aucune liste pour l'instant »)
  - (10 min) Route `*` : redirection vers `/` ; `/` redirige vers `/recipes`
  - (40 min) Tests UI avec Alice et Bob dans 2 navigateurs (un en navigation privée), corrections, CSS minimal pour que ce soit lisible
- **Notions** : `useState` avec tableaux, mise à jour optimiste ou rechargement, états de chargement, redirections
- **Fichiers** : `pages/Lists.jsx`, `pages/ListDetail.jsx`, `components/ErrorMessage.jsx`, `App.jsx`, `index.css`
- **Dépend de** : API listes (à lui), `ConfirmModal` (à lui).
- **Tests** : Alice crée « Courses du week-end », y ajoute 3 ingrédients, en coche un, supprime un article. Bob ne voit pas la liste. Bob sur `/lists/<id d'Alice>` → message « introuvable ». Aucune page blanche : un backend éteint affiche un message d'erreur.
- **Résultat attendu** : gestion complète des listes depuis l'interface, application lisible.
- **Commits** : `feat(lists): page des listes avec création et suppression` · `feat(lists): page détail avec articles cochables` · `feat(lists): ajout et modification des articles` · `feat(frontend): états de chargement, d'erreur et vide` · `style: mise en page des formulaires et tableaux`

**Point d'étape J4 (gel)** : les deux parcours (user, admin) se déroulent du début à la fin sans erreur. On merge ce qui est terminé, on ferme ce qui ne l'est pas. Ce soir : `main` démarre depuis un clone neuf. **Contrôle des commits** : `git shortlog -sne --since="midnight"` → au moins 4 commits pour Joe et 4 pour Mathis, tous poussés sur GitHub.

---

### JOUR 5 — Jeudi 03/12 — Tests croisés, README, vidéo, rendu (4h)

**Objectif commun** : rendre le projet ce soir. **Aucune nouvelle fonctionnalité** : tests, corrections de bugs, README, installation vérifiée, vidéo, liens publics, dépôt du rendu.

Tests croisés : **Joe teste le code de Mathis, Mathis teste le code de Joe**. On teste comme un utilisateur qui n'a pas écrit le code : champs vides, très longs, caractères spéciaux, suppression d'éléments utilisés ailleurs. Chaque bug = une **issue GitHub** (titre + comment le reproduire) assignée au propriétaire du code.

#### Joe — branches `fix/...`, `docs/readme`
- **Tâches**
  - (60 min) Tests croisés : T11, T15, T16, T17 (ingrédients et listes), T20, T23, T24 (section 15), résultats notés dans le tableau
  - (30 min) Corriger les bugs qui lui sont assignés
  - (40 min) README : titre, description, prérequis, **installation pas à pas** (section 17), variables d'environnement, comptes de démo
  - (30 min) **Test d'installation sur un autre ordinateur** : clone neuf dans un dossier vide, README suivi à la lettre ; corriger le README là où ça coince
  - (50 min) Enregistrement de la vidéo : il présente auth, recettes, admin (section 16)
  - (30 min) Dernière passe sur la checklist finale (section 18.2), repo vérifié en navigation privée, `.env` et base absents du repo
- **Fichiers** : `README.md`, correctifs ponctuels, tableau de tests
- **Tests** : le README permet à quelqu'un d'autre de lancer le projet en moins de 10 minutes.
- **Résultat attendu** : tests croisés remplis, README fiable, vidéo enregistrée avec lui.
- **Commits** : `test: campagne de tests croisés sur les ingrédients et les listes` · `docs: README avec procédure d'installation` · `docs: corrections de la procédure après test sur un autre PC` · `fix(<zone>): <bug réellement corrigé>`

#### Mathis — branches `fix/...`, `docs/api`
- **Tâches**
  - (75 min) Tests croisés : T1 à T10, T12 à T14, T18, T19, T21, T22 (section 15), résultats notés dans le tableau
  - (30 min) Corriger les bugs qui lui sont assignés
  - (40 min) README : sections « API » (résumé de la section 7), « Structure du projet », « Sécurité » (version courte du tableau section 10), « Équipe et contributions » (qui a fait quoi, avec des liens vers des commits réels)
  - (60 min) **Lead de l'enregistrement vidéo** : jeu de données propre (`db:init` + `db:seed`), 2 navigateurs (un normal, un privé), une répétition + la prise finale ; il présente `DataTable`, ingrédients, listes, restrictions d'accès
  - (35 min) Envoi de la vidéo (YouTube « non répertoriée » ou Drive « Tous les utilisateurs disposant du lien »), **test du lien en navigation privée**, ajout du lien dans le README, dépôt du rendu avec capture de la confirmation
- **Fichiers** : `README.md`, correctifs ponctuels, tableau de tests
- **Tests** : tous les liens du README fonctionnent ; vidéo ouverte sans être connecté à un compte.
- **Résultat attendu** : vidéo en ligne, README complet, rendu déposé.
- **Commits** : `test: campagne de tests croisés sur l'auth, les recettes et l'admin` · `docs: résumé des routes de l'API, structure et sécurité` · `docs: contributions de chaque membre` · `docs: ajout du lien de la vidéo de démonstration` · `fix(<zone>): <bug réellement corrigé>`

**Point d'étape J5** : rendu envoyé ce soir. Si un test bloquant échoue, on corrige **ce soir** ce bug seulement, avec test avant/après. **Contrôle des commits** : `git shortlog -sne --since="midnight"` → au moins 3 commits pour Joe et 3 pour Mathis, tous poussés sur GitHub.

---

### JOUR 6 — Vendredi 04/12 — Journée de marge (rendu max)

- Si le rendu est fait : **ne plus rien modifier** (sauf bug bloquant, à deux, avec test avant/après).
- Si quelque chose a échoué hier (lien vidéo, installation, dépôt) : le corriger **le matin**, jamais à la dernière minute.
- Dernières vérifications : repo public, vidéo accessible sans compte, README à jour, au moins un commit de chacun dans `main` (`git shortlog -sne`).
- Pas de nouvelle fonctionnalité, pas de refactorisation, pas de mise à jour de dépendances.

---

## 15. Plan de tests

Chaque test est exécuté avec Thunder Client (API) ou dans le navigateur (UI). La colonne « Résultat » se remplit avec OK/KO et la date. Ces tests servent aussi de **preuves** pour la vidéo. Règle : **on teste le code de l'autre**.

| # | Test | Résultat attendu | Qui teste | Résultat |
|---|---|---|---|---|
| T1 | `POST /api/auth/register` valide | 201, utilisateur renvoyé **sans** `password_hash` | Mathis | |
| T2 | `register` avec un email déjà utilisé | 409 | Mathis | |
| T3 | `register` avec `"role":"admin"` dans le body | compte créé avec le rôle `user` | Mathis | |
| T4 | Route privée (ex. `GET /api/recipes`) sans token | 401 | Mathis | |
| T5 | Token modifié/invalide ; login avec mauvais mot de passe et email inconnu | 401, même message « Identifiants invalides » | Mathis | |
| T6 | Ouvrir la base ; regarder toute réponse API | mots de passe hachés ; aucun `password_hash` dans les réponses | Mathis | |
| T7 | `POST` avec corps invalide (titre vide, email sans `@`…) | 400 avec message | Mathis | |
| T8 | Bob lit une recette **privée** d'Alice | 404 | Mathis | |
| T9 | Bob fait `PUT` sur une recette d'Alice | 404 (ou 403) et recette inchangée | Mathis | |
| T10 | Bob fait `DELETE` sur une recette d'Alice | 404 (ou 403) et recette toujours présente | Mathis | |
| T11 | Bob lit/modifie/supprime une **liste** d'Alice | 404 | Joe | |
| T12 | Alice (user) appelle `GET /api/admin/users` | 403 | Mathis | |
| T13 | Admin appelle `GET /api/admin/users`, change le rôle de Bob | 200 ; Bob devient admin, puis on le remet user | Mathis | |
| T14 | Injection : login avec `' OR 1=1 --` ; recherche avec `%' OR '1'='1` | 401 / aucun résultat anormal, pas d'erreur SQL | Mathis | |
| T15 | Réponses de `/api/ingredients` et `/api/recipes` | aucune donnée sensible (pas d'e-mail ni de hash d'un autre utilisateur) | Joe | |
| T16 | Bob modifie/supprime un ingrédient créé par Alice | 403 ; l'admin peut | Joe | |
| T17 | Quantité négative, `servings: 0`, texte de 10 000 caractères | 400 | Joe (ingrédients/listes), Mathis (recettes) | |
| T18 | `PUT /api/recipes/:id` avec `"user_id": <autre>` dans le body | champ ignoré, propriétaire inchangé | Mathis | |
| T19 | Titre de recette `<script>alert(1)</script>` | affiché comme du texte, pas d'alerte | Mathis | |
| T20 | Boucle sur **toutes** les routes sans token | 401 partout sauf `health`, `register`, `login` | Joe | |
| T21 | UI : Alice tape `/admin` dans l'URL ; puis avec son token appelle `/api/admin/users` | redirigée ; 403 | Mathis | |
| T22 | Admin supprime son propre compte | 400 | Mathis | |
| T23 | Supprimer un ingrédient utilisé dans une recette | 409 avec message lisible | Joe | |
| T24 | Deux navigateurs, Alice et Bob en simultané, chacun crée liste et recette | aucune fuite de l'un vers l'autre | Joe | |
| T25 | Parcours complet UI en user (inscription → recette → liste) puis en admin | aucune erreur console, aucune page blanche | les deux | |

Chacun fait aussi ses **tests rapides** en développant (colonne « Tests » de la section 14) : les tests croisés du jeudi ne remplacent pas ça.

**Test d'installation propre** (jeudi) : cloner le repo dans un dossier vide d'un autre ordinateur, suivre le README, lancer `db:init`, `db:seed`, backend, frontend, se connecter avec un compte de démo.

---

## 16. Scénario de la vidéo de démonstration

Durée visée : **5 à 7 minutes**. Un seul enregistrement d'écran (OBS Studio, ou Win+G sous Windows, ou capture intégrée de macOS), micro actif, résolution lisible (zoom navigateur à 125 % si besoin). Chacun commente la partie qu'il a codée.

Préparer avant : base remise à zéro (`db:init` + `db:seed`), 2 fenêtres de navigateur (une normale, une privée), tous les onglets utiles ouverts, notifications coupées. Faire une répétition.

| Temps | Partie | Ce qu'on montre | Qui parle |
|---|---|---|---|
| 0:00–0:30 | Introduction | Nom du projet, thème, stack (React, Express, SQLite), les 2 membres, le repo GitHub avec les commits de chacun (Insights → Contributors) | Mathis |
| 0:30–2:30 | **Parcours utilisateur** | Inscription d'Alice, connexion, création d'un ingrédient, création d'une recette avec 2 ingrédients, passage en public, création d'une liste de courses, ajout d'articles, case cochée, suppression avec modale de confirmation | Joe (auth + recettes), Mathis (ingrédients + listes) |
| 2:30–3:30 | **Composant générique** | `DataTable` sur la page Ingrédients : recherche, pagination, actions. Puis le **même composant** dans « Mes recettes » et dans l'admin, avec d'autres colonnes. Ouvrir rapidement `DataTable.jsx` pour montrer les props | Mathis |
| 3:30–5:00 | **Restrictions d'accès** | Dans la fenêtre privée : connexion en Bob. Bob voit la recette publique d'Alice sans boutons de modification. `/admin` en tant que Bob : redirection. **Preuve côté serveur**, dans Thunder Client avec le token de Bob : `PUT` sur la recette d'Alice (404), `GET /api/admin/users` (403), liste d'Alice (404), requête sans token (401). Montrer que la base contient des mots de passe hachés | Joe, Mathis |
| 5:00–6:30 | **Parcours administrateur** | Connexion en admin : page Admin, liste des utilisateurs, changement de rôle de Bob, onglet « Toutes » des recettes, suppression d'une recette privée d'Alice, modification d'un ingrédient créé par un autre ; l'admin ne peut pas se supprimer lui-même | Joe |
| 6:30–7:00 | Conclusion | Rappel : README, procédure d'installation, comptes de démo, ce qui n'a pas été fait (honnêteté) | les deux |

**Hébergement** : YouTube en « Non répertoriée » ou Drive en « Tous les utilisateurs disposant du lien — Lecteur ». **Pas** de WeTransfer ni de lien qui expire. Tester le lien en navigation privée.

---

## 17. Modèle de README

À créer dès le jour 1 (court) puis à compléter le jeudi 03/12.

```markdown
# Recettes & Listes de courses

Application web de gestion de recettes, d'ingrédients et de listes de courses.
Projet de groupe (React + Node.js) — Joe et Mathis.

## Fonctionnalités
- Utilisateur : inscription/connexion, recettes (publiques ou privées), ingrédients, listes de courses
- Administrateur : gestion des utilisateurs et des recettes, statistiques

## Technologies
React (Vite), react-router-dom, Node.js, Express, SQLite (better-sqlite3), JWT, bcryptjs, zod, helmet

## Prérequis
- Node.js (version LTS) et npm
- Git

## Installation

### 1. Récupérer le projet
git clone https://github.com/<compte>/recettes-app.git
cd recettes-app

### 2. Backend
cd backend
npm install
cp .env.example .env        # puis éditer .env et mettre un JWT_SECRET long et aléatoire
npm run db:init             # crée la base SQLite
npm run db:seed             # données de démonstration
npm run dev                 # API sur http://localhost:3001

### 3. Frontend (autre terminal)
cd frontend
npm install
cp .env.example .env        # VITE_API_URL=http://localhost:3001/api
npm run dev                 # application sur http://localhost:5173

## Comptes de démonstration
| Rôle  | Email           | Mot de passe |
|-------|-----------------|--------------|
| Admin | admin@test.com  | (indiquer)   |
| User  | alice@test.com  | (indiquer)   |
| User  | bob@test.com    | (indiquer)   |

## Variables d'environnement
Backend : PORT, JWT_SECRET, CLIENT_URL — Frontend : VITE_API_URL

## API (résumé)
(tableau des routes de la section 7)

## Sécurité
(mots de passe hachés, JWT, rôles vérifiés côté serveur, propriété des données, validation zod, requêtes préparées)

## Structure du projet
(arborescence de la section 5)

## Équipe et contributions
(qui a fait quoi, avec des liens vers des commits)

## Vidéo de démonstration
<lien public>
```

Sous Windows (PowerShell), remplacer `cp` par `copy`. Les mots de passe de démo sont **uniquement** pour les données de test, jamais pour un vrai compte.

---

## 18. Checklists

### 18.1 Checklist quotidienne (copier-coller dans son message du soir)

**Matin**
- [ ] `git switch main` puis `git pull`
- [ ] Je sais quelle branche j'utilise aujourd'hui et je l'ai mise à jour (`git merge main`)
- [ ] J'ai lu mon bloc du jour dans la section 14
- [ ] Le projet démarre avant que je commence (backend + frontend)

**Soir**
- [ ] Mes tests du jour (colonne « Tests ») sont faits et passent
- [ ] J'ai fait au moins 3 commits **de mon propre travail**, avec des messages clairs
- [ ] J'ai fait `git status` : pas de `.env`, pas de base de données, pas de `node_modules`
- [ ] J'ai poussé ma branche (`git push`) et ouvert ou mis à jour ma PR
- [ ] Une autre personne a relu ma PR ou je lui ai demandé
- [ ] `git shortlog -sne` : mon nom et mon bon e-mail apparaissent
- [ ] Je peux **expliquer** chaque fichier que j'ai écrit ou modifié aujourd'hui
- [ ] J'ai prévenu le groupe de ce qui bloque ou de ce que je dois recevoir demain

### 18.2 Checklist finale de conformité aux consignes du professeur

À cocher le jeudi 03/12, **après avoir réellement vérifié** (lancer, tester, ouvrir en navigation privée).

**Thème et API**
- [ ] Thème 2 : recettes, ingrédients, listes de courses
- [ ] Au moins 3 entités hors User et tables de relation : Recipe, Ingredient, ShoppingList
- [ ] API RESTful : bons verbes HTTP, URL cohérentes, codes de statut corrects (201, 204, 400, 401, 403, 404, 409)
- [ ] Les utilisateurs créent et gèrent leurs recettes et listes
- [ ] Le partage (recette publique/privée) fonctionne
- [ ] Les administrateurs supervisent les données globales (utilisateurs, recettes, stats)

**Sécurité**
- [ ] Deux rôles : User et Admin
- [ ] Mots de passe hachés (vérifié dans la base)
- [ ] JWT avec secret dans `.env`, `.env` absent du repo
- [ ] Toutes les routes privées exigent un token
- [ ] Les routes admin renvoient 403 à un simple user (testé avec le token, pas seulement en cachant le bouton)
- [ ] Un user ne peut ni lire (privé), ni modifier, ni supprimer les données d'un autre (testé avec 2 comptes)
- [ ] `role` et `user_id` jamais acceptés depuis le body
- [ ] Données validées avec zod sur toutes les routes d'écriture
- [ ] Requêtes SQL préparées, aucune concaténation
- [ ] Aucune fuite : pas de `password_hash`, pas d'e-mail d'autrui dans les réponses
- [ ] Les 25 tests de la section 15 sont à « OK »

**Frontend**
- [ ] Au moins un composant générique réutilisable (`DataTable`) utilisé sur plusieurs pages
- [ ] Interface adaptée selon le rôle (lien/pages admin visibles seulement pour un admin)
- [ ] Pas d'écran blanc : erreurs et états vides gérés
- [ ] Routes privées protégées côté React (en plus de l'API)

**Groupe et Git**
- [ ] Groupe de 3 personnes maximum : nous sommes 2 (Joe et Mathis)
- [ ] Chacun a du code **Frontend et Backend** (tableau section 11 vérifié avec de vrais commits, le jeudi)
- [ ] Joe et Mathis ont chacun **au moins 15 commits dans `main`**, visibles sur GitHub (Insights → Contributors), sur plusieurs jours
- [ ] Aucun fichier envoyé via l'interface web de GitHub
- [ ] Repo **public** (testé en navigation privée)
- [ ] Les commits correspondent au travail réellement effectué par chacun

**Rendu**
- [ ] README avec procédure complète de lancement, testée sur un autre ordinateur
- [ ] Comptes de démonstration indiqués dans le README
- [ ] Vidéo : parcours utilisateur
- [ ] Vidéo : parcours administrateur
- [ ] Vidéo : restrictions d'accès (avec preuve côté serveur)
- [ ] Vidéo : utilisation du composant générique
- [ ] Lien vidéo **public et non expirable** (pas WeTransfer), testé en navigation privée
- [ ] Lien du repo et lien de la vidéo envoyés selon les consignes de dépôt, confirmation conservée

---

## 19. Plan B si on a du retard

À deux, un jour de retard est difficile à rattraper. Dès qu'un point d'étape est raté, on coupe **dans cet ordre**, sans débat :

1. L'onglet « Toutes » (admin) dans `Recipes` (l'API `scope=all` reste, ou on retire aussi la route)
2. La recherche et la pagination dans `DataTable` pour les utilisateurs de l'admin (on les garde sur les ingrédients : c'est ce qu'on montre dans la vidéo)
3. La modification de la quantité d'un article dans `ListDetail` (on garde ajouter, cocher, supprimer)
4. Les cartes « publiques » (une liste simple suffit)
5. Le CSS soigné (un affichage lisible suffit) et la page admin « changer le rôle » (on garde « liste » et « supprimer »)

**Version minimale garantie** à avoir mercredi soir, quoi qu'il arrive :
- inscription, connexion, rôles User/Admin appliqués côté serveur
- CRUD des 3 entités (recettes avec ingrédients, ingrédients, listes avec articles)
- vérification de propriété sur toutes les routes
- `DataTable` utilisé sur au moins 2 pages
- au moins une action admin réelle (supprimer un utilisateur ou une recette)

**Ce qu'on ne coupe jamais** : auth + rôles, vérification de propriété côté serveur, les 3 entités, composant générique, README, vidéo, commits de chacun.

Si l'un des deux est bloqué plus de 30 minutes : l'autre le débloque par une explication, pas en faisant à sa place (chacun doit pouvoir expliquer son code et garder ses propres commits).

---

## 20. Utiliser l'IA sans se piéger

Vous allez vous aider de l'IA : c'est possible, mais le professeur peut demander d'expliquer n'importe quelle partie du code.

- Demander à l'IA **d'expliquer** avant de demander du code : « Explique-moi comment fonctionne un middleware Express, avec un exemple très court ».
- Coller le **message d'erreur exact** et le fichier concerné, pas juste « ça marche pas ».
- Ne copier que ce qu'on comprend. Après avoir collé un morceau de code, se demander : « qu'est-ce que fait chaque ligne ? ».
- Faire écrire du code **simple** : « écris-le au niveau d'un étudiant débutant, avec des commentaires courts ».
- Ne **jamais** donner à l'IA vos secrets (`.env`, `JWT_SECRET`, mots de passe).
- Relire le code généré avec la liste de la section 10 : l'IA propose parfois des `SELECT *`, des concaténations SQL ou un `user_id` lu dans le body.
- Chacun commit **son** travail depuis **son** PC, et peut le justifier. Les commits doivent représenter du travail réellement effectué par la personne.

**Question de contrôle à se poser chaque soir** : « Si le professeur ouvre mon fichier du jour, est-ce que je peux lui expliquer ce qu'il fait ? »

---

*Bon courage à tous les deux. Coche tes cases, commit souvent, et teste vraiment avant de dire que c'est fini.*
