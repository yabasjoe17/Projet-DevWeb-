// Crée les tables à partir de schema.sql, sans rien effacer.
// Utilisé par "npm run db:init" et au début de "npm run db:seed".
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import db from '../config/db.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function creerTables() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

  // exec() lance plusieurs requêtes SQL d'un coup
  db.exec(schema);

  // "CREATE TABLE IF NOT EXISTS" ne modifie pas une table qui existe déjà :
  // on ajoute à la main les colonnes arrivées après coup dans schema.sql
  const colonnesRecettes = db.prepare('PRAGMA table_info(recipes)').all().map((c) => c.name);
  if (!colonnesRecettes.includes('image_url')) {
    db.exec('ALTER TABLE recipes ADD COLUMN image_url TEXT');
    console.log('Colonne recipes.image_url ajoutée.');
  }
}
