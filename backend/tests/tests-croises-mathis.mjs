// Tests croisés de Mathis sur le code de William (ingrédients et admin)
// Tests T12, T13, T15, T16, T20 (ingrédients, admin), T21 (partie API), T22, T23 de TESTS.md
//
// Utilisation (l'API doit tourner sur http://localhost:3001) :
//   cd backend
//   npm run db:seed        <- repartir des données de démo
//   node tests/tests-croises-mathis.mjs
//
// Comptes du seed : william et mathis (users), joe (admin).
const API = process.env.API_URL || 'http://localhost:3001/api';
const PASSWORD = 'password123';

const resultats = []; // { test, action, attendu, obtenu, ok }

// Appelle l'API et renvoie { status, body }
async function appel(methode, chemin, { token, body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(API + chemin, {
    method: methode,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const texte = await res.text();
  let json = null;
  try {
    json = texte ? JSON.parse(texte) : null;
  } catch {
    json = texte;
  }
  return { status: res.status, body: json };
}

function verifier(test, action, attendu, obtenu, ok) {
  resultats.push({ test, action, attendu, obtenu: String(obtenu), ok });
}

async function connexion(email) {
  const r = await appel('POST', '/auth/login', { body: { email, password: PASSWORD } });
  if (r.status !== 200) {
    throw new Error(`Connexion impossible avec ${email} (${r.status}). As-tu lancé npm run db:seed ?`);
  }
  return r.body;
}

const william = await connexion('william@test.com');
const mathis = await connexion('mathis@test.com');
const admin = await connexion('joe@test.com');

// ---------- T12 : un user n'a pas accès à l'admin ----------
for (const chemin of ['/admin/users', '/admin/stats', '/recipes?scope=all']) {
  const r = await appel('GET', chemin, { token: william.token });
  verifier('T12', `William : GET ${chemin}`, 403, r.status, r.status === 403);
}

// ---------- T13 : l'admin gère les rôles ----------
{
  const r = await appel('GET', '/admin/users', { token: admin.token });
  verifier('T13', 'Joe (admin) : GET /admin/users', 200, r.status, r.status === 200);
  const r2 = await appel('PATCH', `/admin/users/${mathis.user.id}/role`, { token: admin.token, body: { role: 'admin' } });
  verifier('T13', 'Joe (admin) passe Mathis en admin', '200, role admin', `${r2.status}, role ${r2.body?.user?.role}`,
    r2.status === 200 && r2.body?.user?.role === 'admin');
  const r3 = await appel('PATCH', `/admin/users/${mathis.user.id}/role`, { token: admin.token, body: { role: 'user' } });
  verifier('T13', 'Joe (admin) remet Mathis en user', '200, role user', `${r3.status}, role ${r3.body?.user?.role}`,
    r3.status === 200 && r3.body?.user?.role === 'user');
}

// ---------- T15 : pas de données sensibles dans les réponses ----------
{
  const ing = await appel('GET', '/ingredients?limit=50', { token: william.token });
  const txtIng = JSON.stringify(ing.body);
  verifier('T15', 'GET /ingredients : ni hash ni e-mail', 'aucun', ing.status,
    ing.status === 200 && !txtIng.includes('password_hash') && !txtIng.includes('@'));

  const rec = await appel('GET', '/recipes?scope=public', { token: william.token });
  const txtRec = JSON.stringify(rec.body);
  verifier('T15', 'GET /recipes?scope=public : ni hash ni e-mail', 'aucun', rec.status,
    rec.status === 200 && !txtRec.includes('password_hash') && !txtRec.includes('@'));

  const users = await appel('GET', '/admin/users', { token: admin.token });
  verifier('T15', 'GET /admin/users : pas de password_hash', 'aucun', users.status,
    users.status === 200 && !JSON.stringify(users.body).includes('password_hash'));
}

// ---------- T16 : seul le créateur (ou l'admin) supprime un ingrédient ----------
{
  const nom = `Test T16 ${Date.now()}`;
  const cree = await appel('POST', '/ingredients', { token: william.token, body: { name: nom } });
  const id = cree.body?.ingredient?.id;
  verifier('T16', 'William crée un ingrédient', 201, cree.status, cree.status === 201);
  const r = await appel('DELETE', `/ingredients/${id}`, { token: mathis.token });
  verifier('T16', "Mathis supprime l'ingrédient de William", 403, r.status, r.status === 403);
  const r2 = await appel('DELETE', `/ingredients/${id}`, { token: admin.token });
  verifier('T16', "Joe (admin) supprime l'ingrédient de William", 204, r2.status, r2.status === 204);
}

// ---------- T20 : routes ingrédients et admin sans token ----------
for (const [methode, chemin, body] of [
  ['GET', '/ingredients'],
  ['POST', '/ingredients', { name: 'Sans token' }],
  ['DELETE', '/ingredients/1'],
  ['GET', '/admin/users'],
  ['PATCH', `/admin/users/${mathis.user.id}/role`, { role: 'admin' }],
  ['DELETE', `/admin/users/${mathis.user.id}`],
  ['GET', '/admin/stats'],
]) {
  const r = await appel(methode, chemin, { body });
  verifier('T20', `Sans token : ${methode} ${chemin}`, 401, r.status, r.status === 401);
}

// ---------- T21 (partie API) : William appelle l'admin avec son token ----------
{
  const r = await appel('GET', '/admin/users', { token: william.token });
  verifier('T21', "William : GET /admin/users avec son token", 403, r.status, r.status === 403);
}

// ---------- T22 : l'admin ne peut pas supprimer son propre compte ----------
{
  const r = await appel('DELETE', `/admin/users/${admin.user.id}`, { token: admin.token });
  verifier('T22', "Joe (admin) supprime son propre compte", 400, r.status, r.status === 400);
  const encore = await connexion('joe@test.com').then(() => true).catch(() => false);
  verifier('T22', "Le compte admin existe toujours", 'oui', encore ? 'oui' : 'non', encore);
}

// ---------- T23 : supprimer un ingrédient utilisé dans une recette ----------
{
  const liste = await appel('GET', '/ingredients?search=Farine', { token: admin.token });
  const farine = liste.body?.data?.find((i) => i.name === 'Farine');
  const r = await appel('DELETE', `/ingredients/${farine?.id}`, { token: admin.token });
  verifier('T23', 'Joe (admin) supprime « Farine » (utilisée dans des recettes)', '409 + message',
    `${r.status}, « ${r.body?.error} »`, r.status === 409 && typeof r.body?.error === 'string');
}

// ---------- Résultat ----------
const nbOk = resultats.filter((r) => r.ok).length;
console.log('\n| Test | Action | Attendu | Obtenu | |');
console.log('|---|---|---|---|---|');
for (const r of resultats) {
  console.log(`| ${r.test} | ${r.action} | ${r.attendu} | ${r.obtenu} | ${r.ok ? 'OK' : '**KO**'} |`);
}
console.log(`\n${nbOk}/${resultats.length} OK`);
process.exitCode = nbOk === resultats.length ? 0 : 1;
