import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { limiteGenerale } from './middleware/rateLimit.js';
import authRoutes from './routes/auth.routes.js';
import recipesRoutes from './routes/recipes.routes.js';
import ingredientsRoutes from './routes/ingredients.routes.js';
import adminRoutes from './routes/admin.routes.js';
import listsRoutes from './routes/lists.routes.js';

const app = express();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json({ limit: '100kb' }));
app.use('/api', limiteGenerale);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/recipes', recipesRoutes);
app.use('/api/ingredients', ingredientsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/lists', listsRoutes);
app.use(notFound);
app.use(errorHandler);

export default app;