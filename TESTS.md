# Tests croisés

Chacun teste le code d'un autre : **Joe → Mathis**, **William → Joe**, **Mathis → William**.
Tests faits avec Thunder Client ou un script (API) et dans le navigateur (UI).

Les tests utilisent les comptes de démo du seed (mot de passe `password123`) :

| Compte | Rôle |
|---|---|
| Joe — `joe@test.com` | admin |
| William — `william@test.com` | utilisateur simple |
| Mathis — `mathis@test.com` | utilisateur simple |

Résultat : **OK** ou **KO** avec la date. Un KO = une issue GitHub assignée à l'auteur du code.

## Tableau des tests

| # | Test | Résultat attendu | Qui teste | Résultat |
|---|---|---|---|---|
| T1 | `POST /api/auth/register` valide | 201, utilisateur renvoyé sans `password_hash` | William | **OK** 05/12 (1/1) |
| T2 | `register` avec un email déjà utilisé | 409 | William | **OK** 05/12 (1/1) |
| T3 | `register` avec `"role":"admin"` dans le body | Compte créé avec le rôle `user` | William | **OK** 05/12 (1/1) |
| T4 | Route privée (ex. `GET /api/recipes`) sans token | 401 | William | **OK** 05/12 (1/1) |
| T5 | Token modifié ou invalide ; login avec un mauvais mot de passe et avec un email inconnu | 401, même message « Identifiants invalides » | William | **OK** 05/12 (2/2) |
| T6 | Ouvrir la base ; regarder toutes les réponses de l'API | Mots de passe hachés ; aucun `password_hash` dans les réponses | William | **OK** 05/12 (2/2) |
| T7 | `POST` avec un corps invalide (titre vide, email sans @…) | 400 avec un message | William | **OK** 05/12 (2/2) |
| T8 | Mathis lit une recette privée de William | 404 | William | **OK** 05/12 (1/1) |
| T9 | Mathis fait `PUT` sur une recette de William | 404, recette inchangée | William | **OK** 05/12 (2/2) |
| T10 | Mathis fait `DELETE` sur une recette de William | 404, recette toujours présente | William | **OK** 05/12 (1/1) |
| T11 | Mathis lit, modifie ou supprime une liste de William ou un de ses articles | 404 | Joe | **OK** 04/12 (9/9) |
| T12 | William (user) appelle `GET /api/admin/users`, `/api/admin/stats`, `GET /api/recipes?scope=all` | 403 | Mathis | **OK** 04/12 (3/3) |
| T13 | Joe (admin) appelle `GET /api/admin/users` et change le rôle de Mathis | 200 ; Mathis devient admin, puis on le remet user | Mathis | **OK** 04/12 (3/3) |
| T14 | Injection : login avec `' OR 1=1 --` ; recherche avec `%' OR '1'='1` | 400/401 ou aucun résultat anormal, pas d'erreur SQL | William | **OK** 05/12 (4/4) |
| T15 | Réponses de `/api/ingredients`, `/api/recipes?scope=public` et `/api/admin/users` | Pas de hash ; l'auteur d'une recette ou d'un ingrédient apparaît par son pseudo, jamais par son email | Mathis | **OK** 04/12 (3/3) |
| T16 | Mathis supprime un ingrédient créé par William | 403 ; Joe (admin) peut | Mathis | **OK** 04/12 (3/3) |
| T17 | Quantité négative, nom vide, texte de 10 000 caractères | 400 (413 au-delà de 100 ko) | Joe (listes), William (recettes) | Listes : **OK** 04/12 (14/14) · Recettes : **OK** 05/12 (7/7) |
| T18 | `PUT /api/recipes/:id` avec `"user_id": <autre>` dans le body | Champ ignoré, propriétaire inchangé | William | **OK** 05/12 (1/1) |
| T19 | Titre de recette `<script>alert(1)</script>` | Affiché comme du texte, pas d'alerte | William | **OK** 05/12 (navigateur : texte affiché, aucune alerte) |
| T20 | Toutes les routes appelées sans token | 401 partout sauf health, register, login | Joe (listes), Mathis (ingrédients, admin), William (recettes) | Listes : **OK** 04/12 (9/9) · Ingrédients, admin : **OK** 04/12 (7/7) · Recettes : **OK** 05/12 (6/6) |
| T21 | UI : William tape `/admin` dans l'URL ; puis appelle `/api/admin/users` avec son token | Redirigé ; 403 | Mathis | **OK** 04/12 (API : 403 · UI : redirigé vers /recipes ; depuis la PR #21, redirigé vers l'accueil) |
| T22 | Joe (admin) supprime son propre compte | 400 | Mathis | **OK** 04/12 (2/2) |
| T23 | Supprimer un ingrédient utilisé dans une recette | 409 avec un message lisible | Mathis | **OK** 04/12 (1/1) |
| T24 | Deux navigateurs, William et Mathis en même temps, chacun crée une liste et une recette | Aucune fuite de l'un vers l'autre | Joe | **OK** 04/12 |
| T25 | Parcours complet dans l'interface en user (inscription → recette → liste), puis en admin | Aucune erreur console, aucune page blanche | Les trois | William (utilisateur : inscription, recette avec 2 ingrédients, liste avec articles cochés) : **OK** 05/12. Joe (admin) : onglet « Toutes » avec les recettes privées des autres, recette privée de Mathis rendue publique puis supprimée (sans bouton Modifier, réservé à l'auteur), William passé admin depuis la page Admin (accès à `/admin/stats` : 200) puis remis utilisateur : **OK** 05/12 |
| T26 | Mathis appelle `PATCH /api/recipes/<recette publique de William>/visibility` ; puis Joe (admin) fait la même chose | Mathis : 404, recette toujours publique ; Joe (admin) : 200, recette devenue privée | William | **OK** 05/12 (2/2) |

## Détail des tests de Joe (API des listes, 04/12)

Testé sur la branche `feature/lists-back` (PR #12) fusionnée avec `main`, base remise à zéro avec `npm run db:seed`. **32/32 OK.**

### T11 — Mathis touche aux listes de William

| Action de Mathis | Attendu | Obtenu |
|---|---|---|
| `GET /api/lists/:id` sur la liste de William | 404 | 404 |
| La liste de William dans son `GET /api/lists` | absente | absente |
| `POST /api/lists/:id/items` sur la liste de William | 404 | 404 |
| `PATCH /api/lists/:id/items/:itemId` (cocher un article de William) | 404 | 404 |
| Cocher l'article de William en passant par **sa propre** liste | 404 | 404 |
| `DELETE /api/lists/:id/items/:itemId` (article de William) | 404 | 404 |
| Supprimer l'article de William en passant par **sa propre** liste | 404 | 404 |
| `DELETE /api/lists/:id` sur la liste de William | 404 | 404 |
| Ensuite, côté William : liste et article intacts, article toujours non coché | oui | oui |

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

### T24 — William et Mathis en même temps (interface, 04/12)

Deux sessions séparées ouvertes en même temps sur la même base, avec les pages des listes (PR #18). Chacun crée une liste et une recette **privée**.

| Vérification | Résultat |
|---|---|
| William ne voit que sa liste dans « Mes listes », Mathis que la sienne | OK |
| Mathis ouvre l'URL de la liste de William → « Liste introuvable » | OK |
| La recette privée de Mathis n'apparaît pas dans les « Recettes publiques » de William, et inversement | OK |
| William ouvre l'URL de la recette privée de Mathis → « Recette introuvable », et inversement | OK |
| Chacun voit sa recette privée dans « Mes recettes », avec Modifier et Supprimer | OK |

Testé aussi sur les pages des listes : création, ajout de 3 articles, cocher (article barré et compteur « 1 / 3 »), ingrédient en double (message d'erreur), retrait d'un article, suppression d'une liste avec confirmation.

## Détail des tests de Mathis (ingrédients et admin, code de William, 04/12)

Script : `backend/tests/tests-croises-mathis.mjs` (API lancée, base remise à zéro avec `npm run db:seed`, puis `node tests/tests-croises-mathis.mjs` dans `backend/`). **23/23 OK.**

| Test | Action | Attendu | Obtenu |
|---|---|---|---|
| T12 | William : `GET /api/admin/users` | 403 | 403 |
| T12 | William : `GET /api/admin/stats` | 403 | 403 |
| T12 | William : `GET /api/recipes?scope=all` | 403 | 403 |
| T13 | Joe (admin) : `GET /api/admin/users` | 200 | 200 |
| T13 | Joe (admin) passe Mathis en admin | 200, rôle admin | 200, rôle admin |
| T13 | Joe (admin) remet Mathis en user | 200, rôle user | 200, rôle user |
| T15 | `GET /api/ingredients` : ni hash ni e-mail | aucun | aucun |
| T15 | `GET /api/recipes?scope=public` : ni hash ni e-mail | aucun | aucun |
| T15 | `GET /api/admin/users` : pas de `password_hash` | aucun | aucun |
| T16 | William crée un ingrédient | 201 | 201 |
| T16 | Mathis supprime l'ingrédient de William | 403 | 403 |
| T16 | Joe (admin) supprime l'ingrédient de William | 204 | 204 |
| T20 | Sans token : `GET /api/ingredients` | 401 | 401 |
| T20 | Sans token : `POST /api/ingredients` | 401 | 401 |
| T20 | Sans token : `DELETE /api/ingredients/1` | 401 | 401 |
| T20 | Sans token : `GET /api/admin/users` | 401 | 401 |
| T20 | Sans token : `PATCH /api/admin/users/3/role` | 401 | 401 |
| T20 | Sans token : `DELETE /api/admin/users/3` | 401 | 401 |
| T20 | Sans token : `GET /api/admin/stats` | 401 | 401 |
| T21 | William : `GET /api/admin/users` avec son token | 403 | 403 |
| T22 | Joe (admin) supprime son propre compte | 400 | 400 |
| T22 | Le compte admin existe toujours | oui | oui |
| T23 | Joe (admin) supprime « Farine » (utilisée dans des recettes) | 409 + message | 409, « Ingrédient utilisé dans une recette ou une liste de courses » |

## Détail des tests de William (auth et recettes, code de Joe, 05/12)

Script : `backend/tests/tests-croises-william.mjs` (API lancée, base remise à zéro avec `npm run db:seed`, puis `node tests/tests-croises-william.mjs` dans `backend/`). **35/35 OK**, testé avec les limites d'essais et le login à temps constant de la PR #24.

| Test | Action | Attendu | Obtenu |
|---|---|---|---|
| T1 | Inscription valide | 201, sans `password_hash` | 201, sans hash |
| T2 | Inscription avec l'email de William | 409 | 409 |
| T3 | Inscription avec `"role": "admin"` | 201, rôle user | 201, rôle user |
| T4 | `GET /api/recipes` sans token | 401 | 401 |
| T5 | Token modifié | 401 | 401 |
| T5 | Mauvais mot de passe, puis email inconnu | 401 et 401, même message | 401 et 401, « Identifiants invalides » / « Identifiants invalides » |
| T6 | Colonne `password_hash` dans la base | hachés (bcrypt) | hachés |
| T6 | Réponses login, me, recettes (mine, public, all, détail) | aucun hash | aucun |
| T7 | Recette avec un titre vide | 400 + message | 400, « title : Le titre est obligatoire » |
| T7 | Inscription avec un email sans @ | 400 + message | 400, « email : Email invalide » |
| T8 | Mathis lit la recette privée de William | 404 | 404 |
| T9 | Mathis modifie la recette privée de William | 404, inchangée | 404, inchangée |
| T9 | Mathis modifie la recette publique de William | 404, inchangée | 404, inchangée |
| T10 | Mathis supprime la recette de William | 404, toujours là | 404, toujours là |
| T14 | Login avec l'email `' OR 1=1 --` | 400, pas d'erreur SQL | 400 |
| T14 | Login avec le mot de passe `' OR 1=1 --` | 401 | 401 |
| T14 | `GET /api/recipes?scope=all' OR '1'='1` | 400 | 400 |
| T14 | `GET /api/recipes/1 OR 1=1` | 404 | 404 |
| T17 | Temps de préparation négatif | 400 | 400 |
| T17 | 0 personne | 400 | 400 |
| T17 | Quantité négative | 400 | 400 |
| T17 | Titre de 10 000 caractères | 400 | 400 |
| T17 | Lien de photo `javascript:` | 400 | 400 |
| T17 | Corps de plus de 100 ko | 413 | 413 |
| T17 | JSON cassé | 400 | 400 |
| T18 | `PUT` de William avec `"user_id": 3` | ignoré, propriétaire inchangé | 200, propriétaire william |
| T20 | Sans token : `GET /api/recipes` | 401 | 401 |
| T20 | Sans token : `GET /api/recipes/1` | 401 | 401 |
| T20 | Sans token : `POST /api/recipes` | 401 | 401 |
| T20 | Sans token : `PUT /api/recipes/1` | 401 | 401 |
| T20 | Sans token : `PATCH /api/recipes/1/visibility` | 401 | 401 |
| T20 | Sans token : `DELETE /api/recipes/1` | 401 | 401 |
| T26 | Mathis rend privée la recette publique de William | 404, toujours publique | 404, publique |
| T26 | Joe (admin) fait la même chose | 200, devenue privée | 200, privée |
| T19 | Recette publique au titre `<script>alert(1)</script>` (à ouvrir ensuite dans le navigateur) | 201 | 201 |

T19 dans le navigateur : connecté en Mathis, la recette `<script>alert(1)</script>` s'affiche comme du texte dans la liste et dans le détail, l'étape `<img src=x onerror=alert(2)>` aussi ; aucune alerte, aucune erreur dans la console.

## Tests de sécurité de Joe (04/12)

Script : `backend/tests/tests-securite-joe.mjs` (base remise à zéro avec `npm run db:seed`, API **qu'on vient de démarrer**, puis `node tests/tests-securite-joe.mjs` dans `backend/`). **14/14 OK.** Le script de Mathis passe toujours (23/23) avec les limites en place.

| # | Action | Attendu | Obtenu |
|---|---|---|---|
| S1 | 12 connexions réussies de suite | 200 à chaque fois (les réussites ne comptent pas) | 200 |
| S2 | Login avec un email inconnu, puis avec un email connu et un mauvais mot de passe | temps de réponse proches | 57 ms et 57 ms |
| S3 | 10 mots de passe faux | 401 | 401 |
| S3 | 11e essai | 429 « Trop de tentatives de connexion. Réessaie dans 15 minutes. » | 429, même message |
| S3 | En-tête `RateLimit` dans la réponse | présent | présent |
| S3 | Bon mot de passe pendant le blocage | 429 | 429 |
| S3 | William, déjà connecté, continue à utiliser le site | 200 | 200 |
| S4 | 10 inscriptions | 400 (corps invalide : aucun compte créé) | 400 |
| S4 | 11e inscription dans l'heure | 429 | 429 |
| S5 | Token signé avec un autre secret, avec l'id de Joe (admin) | 401 | 401 |
| S5 | Token `alg: none` sans signature | 401 | 401 |
| S5 | Token de William modifié pour prendre l'id de Joe | 401 | 401 |
| S6 | Requêtes en rafale sur l'API | 429 une fois les 300 requêtes de la minute utilisées | 429 pile à la limite |

Vérifié aussi à la main : le backend refuse de démarrer avec `JWT_SECRET=court` ou avec la valeur de `.env.example` (« JWT_SECRET trop faible »).

## Test d'installation (samedi, Joe)

Cloner le dépôt dans un dossier vide d'un autre ordinateur, suivre le README à la lettre (`db:seed`, backend, frontend) et se connecter avec un compte de démo.

| Date | Ordinateur | Résultat | Problèmes trouvés |
|---|---|---|---|
| 05/12 | PC portable Windows 11 (PowerShell 5.1), jamais utilisé pour le projet | OK : clone, `db:seed`, backend et frontend lancés ; connexion avec `joe@test.com` et `william@test.com`, recettes, création de recette, listes et page Admin vérifiées | 1. Git n'était pas installé (`winget` non plus) : installé depuis git-scm.com, puis PowerShell rouvert. 2. Le dossier Bureau n'existait pas (il était dans OneDrive) : projet cloné dans le dossier utilisateur. 3. `npm install` refusé (« l'exécution de scripts est désactivée sur ce système ») : `npm.cmd` utilisé à la place de `npm`. Node v25.9.0 déjà présent, aucun autre souci. Les solutions sont ajoutées au README. |
