// Point d'entrée : charge le .env puis démarre le serveur
import 'dotenv/config';
import app from './src/app.js';

const PORT = process.env.PORT || 3001;

// Sans secret JWT, l'authentification ne serait pas sûre : on refuse de démarrer
if (!process.env.JWT_SECRET) {
  console.error('Erreur : JWT_SECRET manquant dans le fichier .env');
  process.exit(1);
}

app.listen(PORT, () => {
  console.log(`API démarrée sur http://localhost:${PORT}`);
});