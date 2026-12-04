// Tests de sécurité de Joe : limites d'essais, temps de réponse du login, tokens falsifiés.
//
// À lancer sur une API qu'on VIENT de démarrer (les compteurs des limites sont
// en mémoire) et une base remise à zéro :
//   npm run db:seed
//   npm start                              (dans un autre terminal)
//   node tests/tests-securite-joe.mjs      (dans backend/)
// Option : node tests/tests-securite-joe.mjs http://localhost:3002/api
//
// Attention : à la fin, l'adresse locale est bloquée une minute sur toute l'API
// et 15 minutes sur la connexion. Redémarrer l'API pour s'en servir tout de suite.
import jwt from 'jsonwebtoken';

const API = process.argv[2] || 'http://localhost:3001/api';
let ok = 0;
let ko = 0;

function verifier(test, action, attendu, obtenu, reussi) {
  if (reussi) ok++;
  else ko++;
  console.log(`${reussi ? 'OK' : 'KO'}  ${test}  ${action} : attendu ${attendu}, obtenu ${obtenu}`);
}

async function appel(chemin, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const debut = performance.now();
  const res = await fetch(API + chemin, { method, headers, body: body ? JSON.stringify(body) : undefined });
  const duree = performance.now() - debut;
  const data = await res.json().catch(() => null);
  return { status: res.status, data, duree, headers: res.headers };
}

const connexion = (email, password) => appel('/auth/login', { method: 'POST', body: { email, password } });

// ---------- S1 : les connexions réussies ne comptent pas dans la limite ----------
let toutesOk = true;
for (let i = 0; i < 12; i++) {
  const r = await connexion('william@test.com', 'password123');
  if (r.status !== 200) toutesOk = false;
}
verifier('S1', '12 connexions réussies de suite', '200 à chaque fois', toutesOk ? '200 à chaque fois' : 'refus', toutesOk);
const tokenWilliam = (await connexion('william@test.com', 'password123')).data.token;

// ---------- S2 : même temps de réponse que l'email existe ou non ----------
// (3 essais chacun = 6 échecs sur les 10 autorisés)
const moyenne = (l) => l.reduce((a, b) => a + b, 0) / l.length;
const tempsInconnu = [];
const tempsConnu = [];
for (let i = 0; i < 3; i++) {
  tempsInconnu.push((await connexion('personne@test.com', 'mauvais-mdp')).duree);
  tempsConnu.push((await connexion('william@test.com', 'mauvais-mdp')).duree);
}
const ecart = Math.abs(moyenne(tempsInconnu) - moyenne(tempsConnu));
const rapport = moyenne(tempsInconnu) / moyenne(tempsConnu);
verifier(
  'S2',
  'Login : email inconnu vs mauvais mot de passe',
  'temps proches (rapport entre 0,5 et 2)',
  `${Math.round(moyenne(tempsInconnu))} ms vs ${Math.round(moyenne(tempsConnu))} ms (écart ${Math.round(ecart)} ms)`,
  rapport > 0.5 && rapport < 2
);

// ---------- S3 : 10 échecs puis blocage ----------
let r;
for (let i = 0; i < 4; i++) r = await connexion('william@test.com', 'essai-' + i); // 7e à 10e échec
verifier('S3', '10e mot de passe faux', 401, r.status, r.status === 401);
r = await connexion('william@test.com', 'essai-11');
verifier('S3', '11e essai', 429, r.status, r.status === 429);
verifier('S3', 'Message du 429', 'message lisible', r.data?.error, /Réessaie dans 15 minutes/.test(r.data?.error ?? ''));
verifier('S3', 'En-tête RateLimit', 'présent', r.headers.get('ratelimit') ?? 'absent', r.headers.has('ratelimit'));
r = await connexion('william@test.com', 'password123');
verifier('S3', 'Bon mot de passe pendant le blocage', 429, r.status, r.status === 429);
r = await appel('/auth/me', { token: tokenWilliam });
verifier('S3', 'William déjà connecté continue à utiliser le site', 200, r.status, r.status === 200);

// ---------- S4 : inscriptions en masse ----------
// Corps invalide (400) : on ne crée aucun compte, mais chaque essai compte
for (let i = 0; i < 10; i++) {
  r = await appel('/auth/register', { method: 'POST', body: { username: 'robot' + i, email: 'pas-un-email', password: 'x' } });
}
verifier('S4', '10e inscription', 400, r.status, r.status === 400);
r = await appel('/auth/register', { method: 'POST', body: { username: 'robot', email: 'robot@test.com', password: 'password123' } });
verifier('S4', '11e inscription dans l\'heure', 429, r.status, r.status === 429);

// ---------- S5 : tokens falsifiés ----------
const payload = JSON.parse(Buffer.from(tokenWilliam.split('.')[1], 'base64url'));
const fauxSecret = jwt.sign({ id: 1 }, 'un-secret-devine-au-hasard-mais-pas-le-bon');
r = await appel('/admin/users', { token: fauxSecret });
verifier('S5', 'Token signé avec un autre secret (id de Joe)', 401, r.status, r.status === 401);
const sansSignature =
  Buffer.from(JSON.stringify({ alg: 'none', typ: 'JWT' })).toString('base64url') +
  '.' +
  Buffer.from(JSON.stringify({ ...payload, id: 1 })).toString('base64url') +
  '.';
r = await appel('/admin/users', { token: sansSignature });
verifier('S5', 'Token « alg: none » sans signature', 401, r.status, r.status === 401);
const [entete, , signature] = tokenWilliam.split('.');
const modifie = `${entete}.${Buffer.from(JSON.stringify({ ...payload, id: 1 })).toString('base64url')}.${signature}`;
r = await appel('/admin/users', { token: modifie });
verifier('S5', 'Token de William modifié pour devenir Joe', 401, r.status, r.status === 401);

// ---------- S6 : limite générale de l'API ----------
// Les tests d'avant ont déjà utilisé une partie des 300 requêtes de la minute :
// l'en-tête RateLimit (« ...; r=255; ... ») dit combien il en reste
const premiere = await fetch(API + '/health');
const restantes = Number(/"300-in-1min"; r=(\d+)/.exec(premiere.headers.get('ratelimit'))?.[1]);
let premier429 = null;
for (let i = 1; i <= restantes + 5 && !premier429; i++) {
  const res = await fetch(API + '/health');
  if (res.status === 429) premier429 = i;
}
verifier(
  'S6',
  `Requêtes en rafale (il en restait ${restantes} sur 300 dans la minute)`,
  `429 à la ${restantes + 1}e`,
  premier429 ? `429 à la ${premier429}e` : 'jamais',
  premier429 === restantes + 1
);

console.log(`\n${ok}/${ok + ko} OK`);
process.exit(ko === 0 ? 0 : 1);
