// Crée les tables en exécutant schema.sql (commande : npm run db:init)
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

// exec() lance plusieurs requêtes SQL d'un coup
db.exec(schema);

console.log('Base de données initialisée (tables créées).');
