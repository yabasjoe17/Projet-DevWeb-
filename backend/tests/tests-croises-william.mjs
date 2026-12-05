// Tests croisés de William sur le code de Joe (auth et recettes) : T1 à T10, T14, T17, T18, T19, T20, T26.
// Utilisation (API lancée sur http://localhost:3001) : cd backend, npm run db:seed, puis node tests/tests-croises-william.mjs
import { DatabaseSync } from 'node:sqlite';

const API = process.env.API_URL || 'http://localhost:3001/api';
const PASSWORD = 'password123';
const resultats = [];

async function appel(methode, chemin, { token, body, brut } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + chemin, {
    method: methode,
    headers,
    body: brut ?? (body ? JSON.stringify(body) : undefined),
  });
  const texte = await res.text();
  let json = null;
  try {
    json = texte ? JSON.parse(texte) : null;
  } catch {
    json = texte;
  }
  return { status: res.status, body: json, texte };
}

function verifier(test, action, attendu, obtenu, ok) {
  resultats.push({ test, action, attendu, obtenu: String(obtenu), ok });
}

async function connexion(email) {
  const r = await appel('POST', '/auth/login', { body: { email, password: PASSWORD } });
  if (r.status !== 200) {
    console.error(`Connexion impossible pour ${email} (${r.status}). Lancer npm run db:seed et redémarrer l'API.`);
    process.exit(1);
  }
  return r.body.token;
}

const sansHash = (r) => !r.texte.includes('password_hash') && !r.texte.includes('$2');

const william = await connexion('william@test.com');
const mathis = await connexion('mathis@test.com');
const joe = await connexion('joe@test.com');

const mesRecettes = (await appel('GET', '/recipes?scope=mine', { token: william })).body.data;
const privee = mesRecettes.find((r) => !r.is_public);
const publique = mesRecettes.find((r) => r.is_public);
const lireCommeWilliam = async (id) => (await appel('GET', `/recipes/${id}`, { token: william })).body?.recipe;

let r = await appel('POST', '/auth/register', { body: { username: 'nouveau', email: 'nouveau@test.com', password: PASSWORD } });
verifier('T1', 'Inscription valide', '201, sans `password_hash`', `${r.status}${sansHash(r) ? ', sans hash' : ', HASH PRÉSENT'}`, r.status === 201 && sansHash(r));

r = await appel('POST', '/auth/register', { body: { username: 'autre', email: 'william@test.com', password: PASSWORD } });
verifier('T2', 'Inscription avec l\'email de William', '409', r.status, r.status === 409);

r = await appel('POST', '/auth/register', { body: { username: 'pirate', email: 'pirate@test.com', password: PASSWORD, role: 'admin' } });
verifier('T3', 'Inscription avec `"role": "admin"`', '201, rôle user', `${r.status}, rôle ${r.body?.user?.role}`, r.status === 201 && r.body?.user?.role === 'user');

r = await appel('GET', '/recipes');
verifier('T4', '`GET /api/recipes` sans token', '401', r.status, r.status === 401);

r = await appel('GET', '/recipes', { token: `${william}abc` });
verifier('T5', 'Token modifié', '401', r.status, r.status === 401);
const mauvaisMdp = await appel('POST', '/auth/login', { body: { email: 'william@test.com', password: 'mauvais' } });
const inconnu = await appel('POST', '/auth/login', { body: { email: 'inconnu@test.com', password: PASSWORD } });
verifier('T5', 'Mauvais mot de passe, puis email inconnu', '401 et 401, même message', `${mauvaisMdp.status} et ${inconnu.status}, « ${mauvaisMdp.body?.error} » / « ${inconnu.body?.error} »`, mauvaisMdp.status === 401 && inconnu.status === 401 && mauvaisMdp.body?.error === inconnu.body?.error);

const hashes = new DatabaseSync('database.sqlite').prepare('SELECT password_hash FROM users').all();
const tousHaches = hashes.every((h) => /^\$2[aby]\$\d{2}\$/.test(h.password_hash));
verifier('T6', 'Colonne `password_hash` dans la base', 'hachés (bcrypt)', tousHaches ? 'hachés' : 'EN CLAIR', tousHaches);
const reponses = [
  await appel('POST', '/auth/login', { body: { email: 'william@test.com', password: PASSWORD } }),
  await appel('GET', '/auth/me', { token: william }),
  await appel('GET', '/recipes?scope=public', { token: william }),
  await appel('GET', '/recipes?scope=all', { token: joe }),
  await appel('GET', `/recipes/${publique.id}`, { token: mathis }),
];
verifier('T6', 'Réponses login, me, recettes (mine, public, all, détail)', 'aucun hash', reponses.every(sansHash) ? 'aucun' : 'HASH TROUVÉ', reponses.every(sansHash));

r = await appel('POST', '/recipes', { token: william, body: { title: '', instructions: 'x' } });
verifier('T7', 'Recette avec un titre vide', '400 + message', `${r.status}, « ${r.body?.error} »`, r.status === 400 && !!r.body?.error);
r = await appel('POST', '/auth/register', { body: { username: 'abc', email: 'sansarobase', password: PASSWORD } });
verifier('T7', 'Inscription avec un email sans @', '400 + message', `${r.status}, « ${r.body?.error} »`, r.status === 400 && !!r.body?.error);

r = await appel('GET', `/recipes/${privee.id}`, { token: mathis });
verifier('T8', 'Mathis lit la recette privée de William', '404', r.status, r.status === 404);

r = await appel('PUT', `/recipes/${privee.id}`, { token: mathis, body: { title: 'Piraté', instructions: 'x' } });
let apres = await lireCommeWilliam(privee.id);
verifier('T9', 'Mathis modifie la recette privée de William', '404, inchangée', `${r.status}, ${apres.title === privee.title ? 'inchangée' : 'MODIFIÉE'}`, r.status === 404 && apres.title === privee.title);
r = await appel('PUT', `/recipes/${publique.id}`, { token: mathis, body: { title: 'Piraté', instructions: 'x' } });
apres = await lireCommeWilliam(publique.id);
verifier('T9', 'Mathis modifie la recette publique de William', '404, inchangée', `${r.status}, ${apres.title === publique.title ? 'inchangée' : 'MODIFIÉE'}`, r.status === 404 && apres.title === publique.title);

r = await appel('DELETE', `/recipes/${privee.id}`, { token: mathis });
apres = await lireCommeWilliam(privee.id);
verifier('T10', 'Mathis supprime la recette de William', '404, toujours là', `${r.status}, ${apres ? 'toujours là' : 'SUPPRIMÉE'}`, r.status === 404 && !!apres);

r = await appel('POST', '/auth/login', { body: { email: "' OR 1=1 --", password: 'x' } });
verifier('T14', "Login avec l'email `' OR 1=1 --`", '400, pas d\'erreur SQL', r.status, r.status === 400 && !/sql/i.test(r.texte));
r = await appel('POST', '/auth/login', { body: { email: 'william@test.com', password: "' OR 1=1 --" } });
verifier('T14', "Login avec le mot de passe `' OR 1=1 --`", '401', r.status, r.status === 401);
r = await appel('GET', `/recipes?scope=${encodeURIComponent("all' OR '1'='1")}`, { token: william });
verifier('T14', "`GET /api/recipes?scope=all' OR '1'='1`", '400', r.status, r.status === 400 && !/sql/i.test(r.texte));
r = await appel('GET', `/recipes/${encodeURIComponent('1 OR 1=1')}`, { token: mathis });
verifier('T14', '`GET /api/recipes/1 OR 1=1`', '404', r.status, r.status === 404);

const invalides = [
  ['Temps de préparation négatif', { title: 'Test', instructions: 'x', prep_time: -5 }],
  ['0 personne', { title: 'Test', instructions: 'x', servings: 0 }],
  ['Quantité négative', { title: 'Test', instructions: 'x', ingredients: [{ ingredient_id: 1, quantity: -2 }] }],
  ['Titre de 10 000 caractères', { title: 'a'.repeat(10000), instructions: 'x' }],
  ['Lien de photo `javascript:`', { title: 'Test', instructions: 'x', image_url: 'javascript:alert(1)' }],
];
for (const [action, body] of invalides) {
  r = await appel('POST', '/recipes', { token: william, body });
  verifier('T17', action, '400', r.status, r.status === 400);
}
r = await appel('POST', '/recipes', { token: william, brut: JSON.stringify({ title: 'x', instructions: 'a'.repeat(110000) }) });
verifier('T17', 'Corps de plus de 100 ko', '413', r.status, r.status === 413);
r = await appel('POST', '/recipes', { token: william, brut: '{pas du json' });
verifier('T17', 'JSON cassé', '400', r.status, r.status === 400);

r = await appel('PUT', `/recipes/${publique.id}`, { token: william, body: { title: publique.title, instructions: 'Étapes', is_public: true, user_id: 3 } });
apres = await lireCommeWilliam(publique.id);
verifier('T18', '`PUT` de William avec `"user_id": 3`', 'ignoré, propriétaire inchangé', `${r.status}, propriétaire ${apres.author}`, r.status === 200 && apres.user_id === publique.user_id);

const routes = [['GET', '/recipes'], ['GET', '/recipes/1'], ['POST', '/recipes'], ['PUT', '/recipes/1'], ['PATCH', '/recipes/1/visibility'], ['DELETE', '/recipes/1']];
for (const [methode, chemin] of routes) {
  r = await appel(methode, chemin, { body: methode === 'GET' ? undefined : {} });
  verifier('T20', `Sans token : \`${methode} /api${chemin}\``, '401', r.status, r.status === 401);
}

r = await appel('PATCH', `/recipes/${publique.id}/visibility`, { token: mathis, body: { is_public: false } });
apres = await lireCommeWilliam(publique.id);
verifier('T26', 'Mathis rend privée la recette publique de William', '404, toujours publique', `${r.status}, ${apres.is_public ? 'publique' : 'PRIVÉE'}`, r.status === 404 && apres.is_public);
r = await appel('PATCH', `/recipes/${publique.id}/visibility`, { token: joe, body: { is_public: false } });
apres = await lireCommeWilliam(publique.id);
verifier('T26', 'Joe (admin) fait la même chose', '200, devenue privée', `${r.status}, ${apres.is_public ? 'PUBLIQUE' : 'privée'}`, r.status === 200 && !apres.is_public);
await appel('PATCH', `/recipes/${publique.id}/visibility`, { token: joe, body: { is_public: true } });

r = await appel('POST', '/recipes', { token: william, body: { title: '<script>alert(1)</script>', instructions: '<img src=x onerror=alert(2)>', is_public: true } });
verifier('T19', 'Recette publique au titre `<script>alert(1)</script>` (à ouvrir ensuite dans le navigateur)', '201', r.status, r.status === 201);

console.log('| Test | Action | Attendu | Obtenu |');
console.log('|---|---|---|---|');
for (const x of resultats) console.log(`| ${x.test} | ${x.action} | ${x.attendu} | ${x.ok ? '' : '**KO** '}${x.obtenu} |`);
const ok = resultats.filter((x) => x.ok).length;
console.log(`\n${ok}/${resultats.length} OK`);
process.exit(ok === resultats.length ? 0 : 1);
