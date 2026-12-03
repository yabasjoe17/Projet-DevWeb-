// Crée les tables en exécutant schema.sql (commande : npm run db:init)
import { creerTables } from './creerTables.js';

creerTables();

console.log('Base de données initialisée (tables créées).');
