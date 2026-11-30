import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import ingredientsRoutes from './routes/ingredients.routes.js'; // AJOUT

const app = express();

// helmet ajoute des en-têtes HTTP de sécurité à toutes les réponses
app.use(helmet());

// On autorise uniquement notre frontend React à appeler l'API
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));

// Permet de lire le JSON envoyé dans le body (limité à 100 ko)
app.use(express.json({ limit: '100kb' }));

// Route de test : vérifie que le serveur répond
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Routes des ingrédients (toutes protégées par auth)
app.use('/api/ingredients', ingredientsRoutes); // AJOUT

// Ces deux middlewares doivent rester en dernier, après toutes les routes
app.use(notFound);
app.use(errorHandler);

export default app;