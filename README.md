# Ma Cuisine — recettes et listes de courses

Application web de gestion de recettes, d'ingrédients et de listes de courses.
Projet de groupe ESILV (React + Node.js) — Joe, William et Mathis.

## Fonctionnalités

- **Accueil** : recette du jour, recettes avec filtres, compteurs (mes recettes, listes, ingrédients).
- **Recettes** : créer, modifier, supprimer ; privées ou publiques ; photo, ingrédients et étapes ; recherche.
- **Ingrédients** : catalogue commun ; chacun peut ajouter un ingrédient et supprimer les siens.
- **Listes de courses** : privées, avec des articles à cocher.
- **Compte** : inscription, connexion avec « Se souvenir de moi » (30 jours), mot de passe affichable.
- **Administration** (rôle admin) : chiffres du site, personnes en ligne, dernières nouveautés, gestion des rôles et des comptes.

## Prérequis

- [Node.js](https://nodejs.org) 22.5 ou plus récent : la base utilise le module SQLite intégré à Node (`node:sqlite`). Vérifier avec `node -v`.
- [Git](https://git-scm.com), pour récupérer le projet.

## Installation

### 0. Récupérer le projet

```bash
git clone https://github.com/yabasjoe17/Projet-DevWeb-.git
cd Projet-DevWeb-
```

### 1. Backend (API Express, port 3001)

```bash
cd backend
npm install
cp .env.example .env
```

Ouvrir `backend/.env` et remplacer la valeur de `JWT_SECRET` par une longue valeur aléatoire. **C'est obligatoire** : avec la valeur de l'exemple, le serveur refuse de démarrer (« JWT_SECRET trop faible »). Pour générer une valeur, la copier et la coller après `JWT_SECRET=` :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Puis :

```bash
npm run db:seed          # crée les tables et ajoute les données de démo
npm run dev              # « API démarrée sur http://localhost:3001 »
```

Pendant `npm install`, des avertissements `npm audit` peuvent s'afficher : ils sont sans conséquence pour faire tourner le projet.

### 2. Frontend (React + Vite, port 5173)

Dans un autre terminal, depuis le dossier `Projet-DevWeb-` (laisser le backend tourner dans le premier) :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

L'application est alors sur http://localhost:5173. Se connecter avec un des [comptes de démo](#comptes-de-démo).

> Sous Windows, `cp` marche dans PowerShell et Git Bash. Dans l'invite de commandes (cmd), utiliser `copy .env.example .env`.

## Variables d'environnement

Les fichiers `.env` contiennent la configuration locale. Ils ne sont **jamais** envoyés sur GitHub (ils sont dans `.gitignore`) : chacun crée les siens à partir des fichiers `.env.example`.

### `backend/.env`

| Variable | Exemple | Rôle |
|---|---|---|
| `PORT` | `3001` | Port de l'API. Par défaut : 3001. |
| `JWT_SECRET` | longue chaîne aléatoire | Clé qui signe les tokens de connexion. **Obligatoire** : le serveur refuse de démarrer sans elle, si elle fait moins de 32 caractères, ou si c'est encore la valeur de l'exemple. Si on la change, tous les utilisateurs doivent se reconnecter. |
| `CLIENT_URL` | `http://localhost:5173` | Adresse du frontend, seule origine autorisée à appeler l'API (CORS). |

### `frontend/.env`

| Variable | Exemple | Rôle |
|---|---|---|
| `VITE_API_URL` | `http://localhost:3001/api` | Adresse de l'API appelée par React. Vite ne lit que les variables qui commencent par `VITE_`. |

Si on change le port de l'API, il faut changer `PORT` dans `backend/.env` **et** `VITE_API_URL` dans `frontend/.env`, puis relancer les deux serveurs.

## Comptes de démo

Créés par `npm run db:seed`. Le mot de passe est `password123` pour tous :

| Email | Rôle |
|---|---|
| `joe@test.com` | admin |
| `william@test.com` | utilisateur |
| `mathis@test.com` | utilisateur |

Le seed ajoute aussi 39 ingrédients et 7 recettes italiennes avec leurs photos, dont 2 privées, pour tester la visibilité.

Avec `joe@test.com`, le lien **Admin** apparaît dans la barre de navigation : statistiques, changement de rôle et suppression des comptes. Les deux autres comptes ne voient que leurs propres recettes et listes, plus les recettes publiques.

On peut aussi créer son propre compte avec **Inscription** : il a toujours le rôle `user`.

## Commandes de la base

| Commande (dans `backend/`) | Effet |
|---|---|
| `npm run db:init` | Crée les tables manquantes, **sans rien effacer**. À lancer après un changement de `schema.sql`. |
| `npm run db:seed` | **Efface toutes les données**, puis remet les données de démo. |

La base est un simple fichier, `backend/database.sqlite`, créé automatiquement. On peut l'ouvrir avec DB Browser for SQLite. Pour repartir de zéro : arrêter le backend, supprimer ce fichier, puis relancer `npm run db:seed`.

## Problèmes fréquents

| Symptôme | Cause et solution |
|---|---|
| `git` n'est pas reconnu comme nom d'applet de commande | Git n'est pas installé. Le télécharger sur [git-scm.com](https://git-scm.com), garder les options par défaut, puis **fermer et rouvrir** le terminal. Sans Git, on peut aussi prendre le projet avec **Code > Download ZIP** sur GitHub (le dossier s'appelle alors `Projet-DevWeb--main`). |
| `npm : Impossible de charger le fichier ... npm.ps1, car l'exécution de scripts est désactivée sur ce système` | Réglage par défaut de PowerShell sous Windows. Taper `npm.cmd` au lieu de `npm` (`npm.cmd install`, `npm.cmd run dev`...), ou utiliser l'invite de commandes (cmd) ou Git Bash. |
| `Erreur : JWT_SECRET manquant dans le fichier .env` | Le fichier `backend/.env` n'existe pas ou n'a pas de `JWT_SECRET`. Refaire `cp .env.example .env` dans `backend/`. |
| `Erreur : JWT_SECRET trop faible` | `JWT_SECRET` fait moins de 32 caractères ou vaut encore `remplacer_par_...`. Générer une valeur avec la commande donnée dans l'installation. |
| `Cannot find package 'express-rate-limit'` ou `'@fontsource-variable/plus-jakarta-sans'` après un `git pull` | De nouvelles dépendances ont été ajoutées. Relancer `npm install` dans `backend/` et dans `frontend/`. |
| « Trop de tentatives de connexion. Réessaie dans 15 minutes. » | Plus de 10 mots de passe faux en 15 minutes depuis cet ordinateur (protection contre les attaques). Attendre, ou redémarrer le backend : les compteurs repartent de zéro. |
| `No such built-in module: node:sqlite` | Version de Node trop ancienne. Vérifier avec `node -v` : il faut 22.5 ou plus. |
| `ExperimentalWarning: SQLite is an experimental feature` | Simple avertissement de Node, sans conséquence. |
| Le site affiche « Failed to fetch » ou une erreur réseau | Le backend n'est pas lancé, ou `VITE_API_URL` ne correspond pas à son port. |
| Erreur CORS dans la console du navigateur | `CLIENT_URL` dans `backend/.env` ne correspond pas à l'adresse du frontend (par exemple si Vite a pris le port 5174). |
| `EADDRINUSE` au démarrage | Le port est déjà pris : un autre serveur tourne encore. Le fermer, ou changer `PORT`. |
| `no such column: image_url` | Base créée avant l'ajout des photos. Lancer `npm run db:init` (garde les données) ou `npm run db:seed`. |
| Connexion refusée avec les comptes de démo | Le seed n'a pas été lancé sur cette base. Lancer `npm run db:seed` dans `backend/`. |

## API

Toutes les routes commencent par `/api`. Une erreur renvoie toujours `{ "error": "message lisible" }`.
Il faut un token (`Authorization: Bearer <token>`) partout, sauf pour `/health`, `/auth/register` et `/auth/login`.

### Authentification

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| POST | `/auth/register` | public | Inscription (le rôle est toujours `user`) |
| POST | `/auth/login` | public | Connexion, renvoie `{ token, user }` |
| GET | `/auth/me` | connecté | Utilisateur connecté |
| POST | `/auth/logout` | connecté | Déconnexion |

### Recettes

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/recipes?scope=mine\|public\|all` | connecté (`all` : admin) | Mes recettes, recettes publiques, ou toutes |
| GET | `/recipes/:id` | propriétaire, recette publique ou admin | Détail avec les ingrédients |
| POST | `/recipes` | connecté | Créer une recette |
| PUT | `/recipes/:id` | propriétaire | Modifier une recette et ses ingrédients |
| PATCH | `/recipes/:id/visibility` | propriétaire ou admin | Rendre publique ou privée |
| DELETE | `/recipes/:id` | propriétaire ou admin | Supprimer |

### Ingrédients

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/ingredients?search=&page=&limit=` | connecté | Catalogue paginé : `{ data, page, limit, total }` |
| POST | `/ingredients` | connecté | Ajouter (409 si le nom existe déjà) |
| DELETE | `/ingredients/:id` | créateur ou admin | Supprimer (409 s'il est utilisé dans une recette ou une liste) |

### Listes de courses

| Méthode | Route | Accès | Rôle |
|---|---|---|---|
| GET | `/lists` | connecté | Mes listes |
| GET | `/lists/:id` | propriétaire | Détail avec les articles |
| POST | `/lists` | connecté | Créer une liste |
| DELETE | `/lists/:id` | propriétaire | Supprimer |
| POST | `/lists/:id/items` | propriétaire | Ajouter un article (409 s'il y est déjà) |
| PATCH | `/lists/:id/items/:itemId` | propriétaire | Cocher ou décocher |
| DELETE | `/lists/:id/items/:itemId` | propriétaire | Retirer un article |

### Administration (admin uniquement)

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/admin/users` | Liste des utilisateurs (sans mot de passe) |
| PATCH | `/admin/users/:id/role` | Changer le rôle (`user` ou `admin`), pas le sien |
| DELETE | `/admin/users/:id` | Supprimer un compte, pas le sien |
| GET | `/admin/stats` | Compteurs (utilisateurs, recettes, ingrédients, listes) et activité |

Codes : 200, 201 créé, 204 supprimé, 400 données invalides, 401 non connecté, 403 interdit, 404 introuvable, 409 conflit, 413 corps trop gros, 429 trop d'essais.
La ressource privée d'un autre utilisateur renvoie **404** et pas 403, pour ne pas révéler qu'elle existe.

## Sécurité

| Risque | Protection |
|---|---|
| Mots de passe volés dans la base | Hachés avec bcrypt (jamais stockés en clair, jamais renvoyés par l'API). |
| Deviner un mot de passe en essayant des milliers de fois | 10 essais ratés par quart d'heure et par adresse, puis 429. 10 inscriptions par heure, 300 requêtes par minute sur toute l'API. |
| Savoir si un email a un compte | Même message (« Identifiants invalides ») et même temps de réponse, que l'email existe ou non. |
| Fabriquer ou modifier un token | Tokens JWT signés (HS256 imposé) avec un secret d'au moins 32 caractères ; un token modifié, sans signature ou signé avec un autre secret est refusé (401). |
| Garder ses droits après un changement | À chaque requête, l'utilisateur et son rôle sont relus dans la base : un compte supprimé ou rétrogradé perd l'accès tout de suite. |
| Accéder aux données d'un autre | Chaque requête filtre sur l'utilisateur connecté : la recette privée ou la liste d'un autre renvoie 404. Routes admin protégées par le rôle (403). |
| Injection SQL | Requêtes préparées partout (`?`), jamais de texte du client collé dans le SQL. |
| Script injecté (XSS) | React échappe tout le texte affiché ; les liens de photo `javascript:` ou `data:` sont refusés par l'API. |
| Données invalides ou énormes | Validation zod sur chaque route (400), corps limité à 100 ko (413). |
| Appels depuis un autre site | CORS limité à l'adresse du frontend ; en-têtes de sécurité avec helmet. |

Tests : `backend/tests/tests-securite-joe.mjs` et les scripts de tests croisés dans `backend/tests/` (voir `TESTS.md`).

## Structure du projet

```
Projet-DevWeb-/
├── backend/                     API REST (Node.js + Express)
│   ├── server.js                démarrage du serveur (port 3001)
│   ├── src/
│   │   ├── app.js               middlewares (helmet, CORS, JSON) et montage des routes /api/...
│   │   ├── config/db.js         connexion SQLite (node:sqlite), clés étrangères activées
│   │   ├── db/                  schema.sql, init (npm run db:init), seed (npm run db:seed)
│   │   ├── middleware/          auth (JWT), requireRole, validate (zod), limites d'essais, gestion des erreurs
│   │   ├── schemas/             validation des corps de requête (zod)
│   │   ├── routes/              une route par entité : auth, recipes, ingredients, lists, admin
│   │   └── controllers/         la logique de chaque route (requêtes SQL paramétrées)
│   └── tests/                   scripts de tests croisés et de sécurité
├── frontend/                    interface (React + Vite, Tailwind CSS, shadcn/ui)
│   └── src/
│       ├── App.jsx              routes de l'application (react-router)
│       ├── api/client.js        apiFetch : appels à l'API avec le token
│       ├── context/             AuthContext (utilisateur connecté)
│       ├── components/          DataTable (composant générique), ConfirmModal, Navbar,
│       │                        ProtectedRoute, AdminRoute, IngredientPicker, ui/ (shadcn)
│       └── pages/               Login, Register, Recipes, RecipeDetail, RecipeForm,
│                                Ingredients, Lists, ListDetail, Admin
└── TESTS.md                     plan et résultats des tests croisés
```

## Équipe et contributions

Chacun a travaillé sur le backend **et** le frontend de ses fonctionnalités. Tout est passé par des branches et des pull requests.

| Membre | GitHub | Backend | Frontend | Pull requests |
|---|---|---|---|---|
| Joe | [yabasjoe17](https://github.com/yabasjoe17/Projet-DevWeb-/commits/main?author=yabasjoe17) | serveur Express, middlewares, authentification JWT, API recettes | pages connexion / inscription, recettes (liste, détail, formulaire), style shadcn/ui | [#1](https://github.com/yabasjoe17/Projet-DevWeb-/pull/1), [#2](https://github.com/yabasjoe17/Projet-DevWeb-/pull/2), [#7](https://github.com/yabasjoe17/Projet-DevWeb-/pull/7), [#13](https://github.com/yabasjoe17/Projet-DevWeb-/pull/13), [#16](https://github.com/yabasjoe17/Projet-DevWeb-/pull/16), [#17](https://github.com/yabasjoe17/Projet-DevWeb-/pull/17), [#20](https://github.com/yabasjoe17/Projet-DevWeb-/pull/20) |
| William | [Zarak-coder](https://github.com/yabasjoe17/Projet-DevWeb-/commits/main?author=Zarak-coder) | API ingrédients, API admin | page ingrédients, page admin, ConfirmModal | [#6](https://github.com/yabasjoe17/Projet-DevWeb-/pull/6), [#10](https://github.com/yabasjoe17/Projet-DevWeb-/pull/10), [#11](https://github.com/yabasjoe17/Projet-DevWeb-/pull/11), [#14](https://github.com/yabasjoe17/Projet-DevWeb-/pull/14), [#15](https://github.com/yabasjoe17/Projet-DevWeb-/pull/15) |
| Mathis | [mathisdebarros1-sys](https://github.com/yabasjoe17/Projet-DevWeb-/commits/main?author=mathisdebarros1-sys) | base de données (schéma, connexion, seed), API listes de courses | socle React (Vite, routing, client API, Navbar), composant générique DataTable, pages listes | [#4](https://github.com/yabasjoe17/Projet-DevWeb-/pull/4), [#5](https://github.com/yabasjoe17/Projet-DevWeb-/pull/5), [#8](https://github.com/yabasjoe17/Projet-DevWeb-/pull/8), [#9](https://github.com/yabasjoe17/Projet-DevWeb-/pull/9), [#12](https://github.com/yabasjoe17/Projet-DevWeb-/pull/12), [#18](https://github.com/yabasjoe17/Projet-DevWeb-/pull/18), [#19](https://github.com/yabasjoe17/Projet-DevWeb-/pull/19) |

Tests croisés (voir [TESTS.md](TESTS.md)) : Joe a testé le code de Mathis, William celui de Joe, Mathis celui de William.

## Utilisation de l'IA
Nous avons eu recours à l'assistant IA Claude pour des tests et de l'aide à la programmation. C'est pour cela qu'il apparaît dans les contributeurs du dépôt.
