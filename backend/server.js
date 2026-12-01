import 'dotenv/config';
import app from './src/app.js';

const PORT = process.env.PORT || 3001;

if (!process.env.JWT_SECRET) {
  console.error('Erreur : JWT_SECRET manquant dans le fichier .env');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`);
});
