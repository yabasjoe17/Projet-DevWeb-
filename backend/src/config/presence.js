// Qui est sur le site en ce moment ?
// À chaque requête authentifiée, on note l'heure de la dernière activité de
// l'utilisateur (en mémoire : remis à zéro au redémarrage de l'API, et rien
// n'est enregistré dans la base). Le frontend envoie un petit signal toutes
// les minutes tant que l'onglet est ouvert et visible.
const derniereActivite = new Map(); // id utilisateur -> horodatage (ms)

// Au-delà de 2 minutes sans signal, on considère que la personne est partie
export const DELAI_EN_LIGNE_MS = 2 * 60 * 1000;

export function marquerActif(userId) {
  derniereActivite.set(userId, Date.now());
}

export function marquerParti(userId) {
  derniereActivite.delete(userId);
}

// Ids des utilisateurs actifs récemment (on en profite pour oublier les autres)
export function idsEnLigne() {
  const limite = Date.now() - DELAI_EN_LIGNE_MS;
  const ids = [];
  for (const [id, heure] of derniereActivite) {
    if (heure >= limite) ids.push(id);
    else derniereActivite.delete(id);
  }
  return ids;
}
