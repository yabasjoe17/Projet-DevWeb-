# Recettes & Listes de courses

Application web de gestion de recettes, d'ingrédients et de listes de courses.
Projet de groupe ESILV (React + Node.js) — Joe, William et Mathis.

## Prérequis

- Node.js 22.5 ou plus récent : la base utilise le module SQLite intégré à Node (`node:sqlite`)

## Installation

### 1. Backend (API Express, port 3001)

```bash
cd backend
npm install
cp .env.example .env     # puis remplacer JWT_SECRET par une longue valeur aléatoire (voir plus bas)
npm run db:seed          # crée les tables et ajoute les données de démo
npm run dev
```

Pour générer une valeur de `JWT_SECRET` :

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 2. Frontend (React + Vite, port 5173)

Dans un autre terminal :

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

L'application est alors sur http://localhost:5173.

> Sous Windows, `cp` marche dans PowerShell et Git Bash. Dans l'invite de commandes (cmd), utiliser `copy .env.example .env`.

## Variables d'environnement

Les fichiers `.env` contiennent la configuration locale. Ils ne sont **jamais** envoyés sur GitHub (ils sont dans `.gitignore`) : chacun crée les siens à partir des fichiers `.env.example`.

### `backend/.env`

| Variable | Exemple | Rôle |
|---|---|---|
| `PORT` | `3001` | Port de l'API. Par défaut : 3001. |
| `JWT_SECRET` | longue chaîne aléatoire | Clé qui signe les tokens de connexion. **Obligatoire** : le serveur refuse de démarrer sans elle. Si on la change, tous les utilisateurs doivent se reconnecter. |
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
| `Erreur : JWT_SECRET manquant dans le fichier .env` | Le fichier `backend/.env` n'existe pas ou n'a pas de `JWT_SECRET`. Refaire `cp .env.example .env` dans `backend/`. |
| `No such built-in module: node:sqlite` | Version de Node trop ancienne. Vérifier avec `node -v` : il faut 22.5 ou plus. |
| `ExperimentalWarning: SQLite is an experimental feature` | Simple avertissement de Node, sans conséquence. |
| Le site affiche « Failed to fetch » ou une erreur réseau | Le backend n'est pas lancé, ou `VITE_API_URL` ne correspond pas à son port. |
| Erreur CORS dans la console du navigateur | `CLIENT_URL` dans `backend/.env` ne correspond pas à l'adresse du frontend (par exemple si Vite a pris le port 5174). |
| `EADDRINUSE` au démarrage | Le port est déjà pris : un autre serveur tourne encore. Le fermer, ou changer `PORT`. |
| `no such column: image_url` | Base créée avant l'ajout des photos. Lancer `npm run db:init` (garde les données) ou `npm run db:seed`. |
| Connexion refusée avec les comptes de démo | Le seed n'a pas été lancé sur cette base. Lancer `npm run db:seed` dans `backend/`. |

## Structure du projet

```
Recette-APP/
├── backend/                     API REST (Node.js + Express)
│   ├── server.js                démarrage du serveur (port 3001)
│   ├── src/
│   │   ├── app.js               middlewares (helmet, CORS, JSON) et montage des routes /api/...
│   │   ├── config/db.js         connexion SQLite (node:sqlite), clés étrangères activées
│   │   ├── db/                  schema.sql, init (npm run db:init), seed (npm run db:seed)
│   │   ├── middleware/          auth (JWT), requireRole, validate (zod), gestion des erreurs
│   │   ├── schemas/             validation des corps de requête (zod)
│   │   ├── routes/              une route par entité : auth, recipes, ingredients, lists, admin
│   │   └── controllers/         la logique de chaque route (requêtes SQL paramétrées)
│   └── tests/                   scripts de tests croisés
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
| Joe | [yabasjoe17](https://github.com/yabasjoe17/Recette-APP/commits/main?author=yabasjoe17) | serveur Express, middlewares, authentification JWT, API recettes | pages connexion / inscription, recettes (liste, détail, formulaire), style shadcn/ui | [#1](https://github.com/yabasjoe17/Recette-APP/pull/1), [#2](https://github.com/yabasjoe17/Recette-APP/pull/2), [#7](https://github.com/yabasjoe17/Recette-APP/pull/7), [#13](https://github.com/yabasjoe17/Recette-APP/pull/13), [#16](https://github.com/yabasjoe17/Recette-APP/pull/16), [#17](https://github.com/yabasjoe17/Recette-APP/pull/17), [#20](https://github.com/yabasjoe17/Recette-APP/pull/20) |
| William | [Zarak-coder](https://github.com/yabasjoe17/Recette-APP/commits/main?author=Zarak-coder) | API ingrédients, API admin | page ingrédients, page admin, ConfirmModal | [#6](https://github.com/yabasjoe17/Recette-APP/pull/6), [#10](https://github.com/yabasjoe17/Recette-APP/pull/10), [#11](https://github.com/yabasjoe17/Recette-APP/pull/11), [#14](https://github.com/yabasjoe17/Recette-APP/pull/14), [#15](https://github.com/yabasjoe17/Recette-APP/pull/15) |
| Mathis | [mathisdebarros1-sys](https://github.com/yabasjoe17/Recette-APP/commits/main?author=mathisdebarros1-sys) | base de données (schéma, connexion, seed), API listes de courses | socle React (Vite, routing, client API, Navbar), composant générique DataTable, pages listes | [#4](https://github.com/yabasjoe17/Recette-APP/pull/4), [#5](https://github.com/yabasjoe17/Recette-APP/pull/5), [#8](https://github.com/yabasjoe17/Recette-APP/pull/8), [#9](https://github.com/yabasjoe17/Recette-APP/pull/9), [#12](https://github.com/yabasjoe17/Recette-APP/pull/12), [#18](https://github.com/yabasjoe17/Recette-APP/pull/18), [#19](https://github.com/yabasjoe17/Recette-APP/pull/19) |

Tests croisés (voir [TESTS.md](TESTS.md)) : Joe a testé le code de Mathis, William celui de Joe, Mathis celui de William.
