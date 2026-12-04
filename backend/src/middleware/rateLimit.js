import { rateLimit } from 'express-rate-limit';

// Limites par adresse IP, pour empêcher qu'un script essaie des milliers de
// mots de passe ou crée des comptes en masse. Les compteurs sont en mémoire :
// ils repartent de zéro quand l'API redémarre.
// Au-delà de la limite, l'API répond 429 avec un message lisible par le site.
function limite({ minutes, max, message, ...options }) {
  return rateLimit({
    windowMs: minutes * 60 * 1000,
    limit: max,
    standardHeaders: 'draft-8', // en-tête RateLimit : le client sait quand réessayer
    legacyHeaders: false,
    message: { error: message },
    ...options,
  });
}

// Connexion : 10 essais ratés par quart d'heure (les connexions réussies ne comptent pas)
export const limiteConnexion = limite({
  minutes: 15,
  max: 10,
  skipSuccessfulRequests: true,
  message: 'Trop de tentatives de connexion. Réessaie dans 15 minutes.',
});

// Inscription : 10 essais par heure depuis la même adresse
export const limiteInscription = limite({
  minutes: 60,
  max: 10,
  message: "Trop d'inscriptions depuis cet appareil. Réessaie dans une heure.",
});

// Toute l'API : 300 requêtes par minute, largement assez pour un vrai utilisateur
export const limiteGenerale = limite({
  minutes: 1,
  max: 300,
  message: 'Trop de requêtes. Attends une minute avant de réessayer.',
});
