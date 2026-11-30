export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const probleme = result.error.issues[0];
      const champ = probleme.path.join('.');
      const message = champ ? `${champ} : ${probleme.message}` : probleme.message;
      return res.status(400).json({ error: message });
    }
    req.body = result.data;
    next();
  };
}
