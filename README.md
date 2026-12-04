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
