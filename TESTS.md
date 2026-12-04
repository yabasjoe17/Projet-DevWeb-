# Tests croisés

Chacun teste le code d'un autre : **Joe → Mathis**, **William → Joe**, **Mathis → William**.
Tests faits avec Thunder Client ou un script (API) et dans le navigateur (UI).

Dans les tests, **Alice** et **Bob** sont deux utilisateurs simples. Avec les comptes de démo du seed :

| Rôle dans les tests | Compte |
|---|---|
| Alice | `william@test.com` |
| Bob | `mathis@test.com` |
| Admin | `joe@test.com` |

Résultat : **OK** ou **KO** avec la date. Un KO = une issue GitHub assignée à l'auteur du code.

## Tableau des tests

| # | Test | Résultat attendu | Qui teste | Résultat |
|---|---|---|---|---|
| T1 | `POST /api/auth/register` valide | 201, utilisateur renvoyé sans `password_hash` | William | |
| T2 | `register` avec un email déjà utilisé | 409 | William | |
| T3 | `register` avec `"role":"admin"` dans le body | Compte créé avec le rôle `user` | William | |
| T4 | Route privée (ex. `GET /api/recipes`) sans token | 401 | William | |
| T5 | Token modifié ou invalide ; login avec un mauvais mot de passe et avec un email inconnu | 401, même message « Identifiants invalides » | William | |
| T6 | Ouvrir la base ; regarder toutes les réponses de l'API | Mots de passe hachés ; aucun `password_hash` dans les réponses | William | |
| T7 | `POST` avec un corps invalide (titre vide, email sans @…) | 400 avec un message | William | |
| T8 | Bob lit une recette privée d'Alice | 404 | William | |
| T9 | Bob fait `PUT` sur une recette d'Alice | 404, recette inchangée | William | |
| T10 | Bob fait `DELETE` sur une recette d'Alice | 404, recette toujours présente | William | |
| T11 | Bob lit, modifie ou supprime une liste d'Alice ou un de ses articles | 404 | Joe | **OK** 04/12 (9/9) |
| T12 | Alice (user) appelle `GET /api/admin/users`, `/api/admin/stats`, `GET /api/recipes?scope=all` | 403 | Mathis | **OK** 04/12 (3/3) |
| T13 | L'admin appelle `GET /api/admin/users` et change le rôle de Bob | 200 ; Bob devient admin, puis on le remet user | Mathis | **OK** 04/12 (3/3) |
| T14 | Injection : login avec `' OR 1=1 --` ; recherche avec `%' OR '1'='1` | 400/401 ou aucun résultat anormal, pas d'erreur SQL | William | |
| T15 | Réponses de `/api/ingredients`, `/api/recipes?scope=public` et `/api/admin/users` | Pas de hash ; l'auteur d'une recette ou d'un ingrédient apparaît par son pseudo, jamais par son email | Mathis | **OK** 04/12 (3/3) |
| T16 | Bob supprime un ingrédient créé par Alice | 403 ; l'admin peut | Mathis | **OK** 04/12 (3/3) |
| T17 | Quantité négative, nom vide, texte de 10 000 caractères | 400 (413 au-delà de 100 ko) | Joe (listes), William (recettes) | Listes : **OK** 04/12 (14/14) · Recettes : |
| T18 | `PUT /api/recipes/:id` avec `"user_id": <autre>` dans le body | Champ ignoré, propriétaire inchangé | William | |
| T19 | Titre de recette `<script>alert(1)</script>` | Affiché comme du texte, pas d'alerte | William | |
| T20 | Toutes les routes appelées sans token | 401 partout sauf health, register, login | Joe (listes), Mathis (ingrédients, admin), William (recettes) | Listes : **OK** 04/12 (9/9) · Ingrédients, admin : **OK** 04/12 (7/7) · Recettes : |
| T21 | UI : Alice tape `/admin` dans l'URL ; puis appelle `/api/admin/users` avec son token | Redirigée ; 403 | Mathis | **OK** 04/12 (API : 403 · UI : redirigée vers /recipes) |
| T22 | L'admin supprime son propre compte | 400 | Mathis | **OK** 04/12 (2/2) |
| T23 | Supprimer un ingrédient utilisé dans une recette | 409 avec un message lisible | Mathis | **OK** 04/12 (1/1) |
| T24 | Deux navigateurs, Alice et Bob en même temps, chacun crée une liste et une recette | Aucune fuite de l'un vers l'autre | Joe | En attente des pages listes |
| T25 | Parcours complet dans l'interface en user (inscription → recette → liste), puis en admin | Aucune erreur console, aucune page blanche | Les trois | |
| T26 | Bob appelle `PATCH /api/recipes/<recette publique d'Alice>/visibility` ; puis l'admin fait la même chose | Bob : 404, recette toujours publique ; admin : 200, recette devenue privée | William | |

## Détail des tests de Joe (API des listes, 04/12)

Testé sur la branche `feature/lists-back` (PR #12) fusionnée avec `main`, base remise à zéro avec `npm run db:seed`. **32/32 OK.**

### T11 — Bob touche aux listes d'Alice

| Action de Bob | Attendu | Obtenu |
|---|---|---|
| `GET /api/lists/:id` sur la liste d'Alice | 404 | 404 |
| La liste d'Alice dans son `GET /api/lists` | absente | absente |
| `POST /api/lists/:id/items` sur la liste d'Alice | 404 | 404 |
| `PATCH /api/lists/:id/items/:itemId` (cocher un article d'Alice) | 404 | 404 |
| Cocher l'article d'Alice en passant par **sa propre** liste | 404 | 404 |
| `DELETE /api/lists/:id/items/:itemId` (article d'Alice) | 404 | 404 |
| Supprimer l'article d'Alice en passant par **sa propre** liste | 404 | 404 |
| `DELETE /api/lists/:id` sur la liste d'Alice | 404 | 404 |
| Ensuite, côté Alice : liste et article intacts, article toujours non coché | oui | oui |

### T17 — Données invalides (listes)

| Requête | Attendu | Obtenu |
|---|---|---|
| Nom de liste vide | 400 | 400 |
| Nom de liste avec seulement des espaces | 400 | 400 |
| Nom de liste absent | 400 | 400 |
| Nom de liste de 10 000 caractères | 400 | 400 |
| Nom de liste qui n'est pas du texte (`123`) | 400 | 400 |
| Quantité négative | 400 | 400 |
| Quantité à 0 | 400 | 400 |
| Quantité en texte | 400 | 400 |
| Ingrédient absent | 400 | 400 |
| Unité de 10 000 caractères | 400 | 400 |
| `is_checked` en texte | 400 | 400 |
| JSON cassé | 400 | 400 |
| Corps de plus de 100 ko | 413 | 413 |
| Aucune de ces requêtes n'a créé de liste | 1 liste | 1 liste |

### T20 — Routes des listes sans token

| Requête | Attendu | Obtenu |
|---|---|---|
| `GET /api/lists` | 401 | 401 |
| `POST /api/lists` | 401 | 401 |
| `GET /api/lists/:id` | 401 | 401 |
| `DELETE /api/lists/:id` | 401 | 401 |
| `POST /api/lists/:id/items` | 401 | 401 |
| `PATCH /api/lists/:id/items/:itemId` | 401 | 401 |
| `DELETE /api/lists/:id/items/:itemId` | 401 | 401 |
| `GET /api/lists` avec un token modifié | 401 | 401 |
| Contrôle : `GET /api/health` et `POST /api/auth/login` sans token | 200 | 200 |

## Détail des tests de Mathis (ingrédients et admin, code de William, 04/12)

Script : `backend/tests/tests-croises-mathis.mjs` (API lancée, base remise à zéro avec `npm run db:seed`, puis `node tests/tests-croises-mathis.mjs` dans `backend/`). **23/23 OK.**

| Test | Action | Attendu | Obtenu |
|---|---|---|---|
| T12 | Alice : `GET /api/admin/users` | 403 | 403 |
| T12 | Alice : `GET /api/admin/stats` | 403 | 403 |
| T12 | Alice : `GET /api/recipes?scope=all` | 403 | 403 |
| T13 | Admin : `GET /api/admin/users` | 200 | 200 |
| T13 | Admin passe Bob en admin | 200, rôle admin | 200, rôle admin |
| T13 | Admin remet Bob en user | 200, rôle user | 200, rôle user |
| T15 | `GET /api/ingredients` : ni hash ni e-mail | aucun | aucun |
| T15 | `GET /api/recipes?scope=public` : ni hash ni e-mail | aucun | aucun |
| T15 | `GET /api/admin/users` : pas de `password_hash` | aucun | aucun |
| T16 | Alice crée un ingrédient | 201 | 201 |
| T16 | Bob supprime l'ingrédient d'Alice | 403 | 403 |
| T16 | L'admin supprime l'ingrédient d'Alice | 204 | 204 |
| T20 | Sans token : `GET /api/ingredients` | 401 | 401 |
| T20 | Sans token : `POST /api/ingredients` | 401 | 401 |
| T20 | Sans token : `DELETE /api/ingredients/1` | 401 | 401 |
| T20 | Sans token : `GET /api/admin/users` | 401 | 401 |
| T20 | Sans token : `PATCH /api/admin/users/3/role` | 401 | 401 |
| T20 | Sans token : `DELETE /api/admin/users/3` | 401 | 401 |
| T20 | Sans token : `GET /api/admin/stats` | 401 | 401 |
| T21 | Alice : `GET /api/admin/users` avec son token | 403 | 403 |
| T22 | L'admin supprime son propre compte | 400 | 400 |
| T22 | Le compte admin existe toujours | oui | oui |
| T23 | Admin supprime « Farine » (utilisée dans des recettes) | 409 + message | 409, « Ingrédient utilisé dans une recette ou une liste de courses » |

## Test d'installation (samedi, Joe)

Cloner le dépôt dans un dossier vide d'un autre ordinateur, suivre le README à la lettre (`db:seed`, backend, frontend) et se connecter avec un compte de démo.

| Date | Ordinateur | Résultat | Problèmes trouvés |
|---|---|---|---|
| | | | |
