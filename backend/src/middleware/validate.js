// Vérifie le body de la requête avec un schéma zod avant d'arriver au contrôleur
export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      // On renvoie le premier problème trouvé, avec le nom du champ concerné
      const probleme = result.error.issues[0];
      const champ = probleme.path.join('.');
      const message = champ ? `${champ} : ${probleme.message}` : probleme.message;
      return res.status(400).json({ error: message });
    }

    // On remplace le body par les données validées :
    // les champs non prévus dans le schéma (ex. "role") sont supprimés
    req.body = result.data;
    next();
  };
}