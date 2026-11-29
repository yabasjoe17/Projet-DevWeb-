// Appelé quand aucune route ne correspond à l'URL demandée
export function notFound(req, res) {
  res.status(404).json({ error: 'Route introuvable' });
}

// Gestion centralisée des erreurs (Express le reconnaît grâce aux 4 paramètres)
export function errorHandler(err, req, res, next) {
  // Le body envoyé n'est pas du JSON valide
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON invalide' });
  }

  // Le body dépasse la taille autorisée (100 ko)
  if (err.type === 'entity.too.large') {
    return res.status(413).json({ error: 'Données trop volumineuses' });
  }

  // Erreur imprévue : on la garde dans la console du serveur,
  // mais on ne renvoie jamais le détail au client (pas de fuite d'infos)
  console.error(err);
  res.status(500).json({ error: 'Erreur serveur' });
}