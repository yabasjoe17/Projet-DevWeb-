// Connexion unique à la base SQLite, partagée par tout le backend.
// On utilise le module SQLite intégré à Node (node:sqlite) : aucune installation
// ni compilation nécessaire (better-sqlite3 ne s'installait pas sous Windows).
import path from 'path';
import { fileURLToPath } from 'url';
import { DatabaseSync } from 'node:sqlite';

// En module ES, __dirname n'existe pas : on le recalcule
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Le fichier est créé automatiquement s'il n'existe pas (backend/database.sqlite)
const dbPath = path.join(__dirname, '..', '..', 'database.sqlite');
const db = new DatabaseSync(dbPath);

// Sans cette ligne, SQLite IGNORE les clés étrangères (CASCADE, RESTRICT...)
db.exec('PRAGMA foreign_keys = ON;');

// Petit utilitaire pour faire une transaction (tout passe, ou rien n'est enregistré).
// Utilisation : const save = db.transaction(() => { ...plusieurs requêtes... }); save();
db.transaction = (fn) => (...args) => {
  db.exec('BEGIN');
  try {
    const result = fn(...args);
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
};

export default db;
