import 'dotenv/config';
import app from './src/app.js';

const PORT = process.env.PORT || 3001;

if (!process.env.JWT_SECRET) {
  console.error('Erreur : JWT_SECRET manquant dans le fichier .env');
  process.exit(1);
}

// Avec un secret court ou celui de l'exemple (visible sur GitHub), n'importe qui
// pourrait fabriquer un token admin : on refuse de démarrer
if (process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('remplacer_par')) {
  console.error('Erreur : JWT_SECRET trop faible. Mets une longue valeur aléatoire (au moins 32 caractères) dans .env');
  console.error(`Pour en générer une : node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`);
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`);
});
