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
cp .env.example .env     # puis remplacer JWT_SECRET par une longue valeur aléatoire
npm run db:seed          # crée les tables et ajoute les données de démo
npm run dev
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

## Comptes de démo

Créés par `npm run db:seed`. Le mot de passe est `password123` pour tous :

| Email | Rôle |
|---|---|
| `joe@test.com` | admin |
| `william@test.com` | utilisateur |
| `mathis@test.com` | utilisateur |

Le seed ajoute aussi 7 recettes italiennes avec leurs photos, dont 2 privées, pour tester la visibilité.

## Commandes de la base

| Commande (dans `backend/`) | Effet |
|---|---|
| `npm run db:init` | Crée les tables manquantes, **sans rien effacer**. À lancer après un changement de `schema.sql`. |
| `npm run db:seed` | **Efface toutes les données**, puis remet les données de démo. |
