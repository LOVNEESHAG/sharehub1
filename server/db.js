import { DatabaseSync } from 'node:sqlite';
import { fileURLToPath } from 'url';
import fs from 'fs';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DB_PATH
  ? path.resolve(process.env.DB_PATH)
  : path.join(__dirname, 'sharehub.db');

fs.mkdirSync(path.dirname(dbPath), { recursive: true });
const db = new DatabaseSync(dbPath);

// Pragmas
db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

// Helper for transaction wrapper (matching better-sqlite3 API)
db.transaction = (fn) => {
  return (...args) => {
    db.exec('BEGIN;');
    try {
      const result = fn(...args);
      db.exec('COMMIT;');
      return result;
    } catch (err) {
      try {
        db.exec('ROLLBACK;');
      } catch (rollbackErr) {
        // ignore rollback error if already rolled back
      }
      throw err;
    }
  };
};

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    phone TEXT DEFAULT '',
    password_hash TEXT NOT NULL,
    location TEXT DEFAULT '',
    is_verified INTEGER DEFAULT 0,
    verification_code TEXT,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    owner_id INTEGER NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('books','tools','electronics','sports','kitchen','garden','other')),
    image_url TEXT DEFAULT '',
    rental_fee REAL DEFAULT 0,
    deposit_amount REAL DEFAULT 0,
    deposit_note TEXT DEFAULT '',
    status TEXT DEFAULT 'available' CHECK(status IN ('available','borrowed','unavailable')),
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS item_conditions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL UNIQUE REFERENCES items(id) ON DELETE CASCADE,
    overall_condition TEXT NOT NULL,
    cleanliness TEXT NOT NULL,
    completeness TEXT NOT NULL,
    completeness_note TEXT DEFAULT '',
    has_visible_damage INTEGER DEFAULT 0,
    damage_description TEXT DEFAULT '',
    functional_status TEXT NOT NULL,
    additional_notes TEXT DEFAULT '',
    category_fields TEXT DEFAULT '{}'
  );

  CREATE TABLE IF NOT EXISTS borrow_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    item_id INTEGER NOT NULL REFERENCES items(id),
    borrower_id INTEGER NOT NULL REFERENCES users(id),
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    message TEXT DEFAULT '',
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','approved','committed','handed_over','returned','confirmed','declined','cancelled')),
    return_commitment_signed INTEGER DEFAULT 0,
    commitment_signed_at TEXT,
    handed_over_at TEXT,
    returned_at TEXT,
    confirmed_at TEXT,
    has_damage INTEGER DEFAULT 0,
    damage_fee REAL DEFAULT 0,
    damage_notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS checklists (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    request_id INTEGER NOT NULL REFERENCES borrow_requests(id),
    type TEXT NOT NULL CHECK(type IN ('handover','return')),
    overall_condition TEXT NOT NULL,
    cleanliness TEXT NOT NULL,
    completeness TEXT NOT NULL,
    completeness_note TEXT DEFAULT '',
    has_visible_damage INTEGER DEFAULT 0,
    damage_description TEXT DEFAULT '',
    functional_status TEXT NOT NULL,
    additional_notes TEXT DEFAULT '',
    category_fields TEXT DEFAULT '{}',
    owner_notes TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS need_posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL REFERENCES users(id),
    title TEXT NOT NULL,
    description TEXT NOT NULL,
    category TEXT NOT NULL CHECK(category IN ('books','tools','electronics','sports','kitchen','garden','other')),
    urgency TEXT DEFAULT 'medium' CHECK(urgency IN ('low','medium','high')),
    status TEXT DEFAULT 'open' CHECK(status IN ('open','fulfilled','closed')),
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS need_offers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    need_id INTEGER NOT NULL REFERENCES need_posts(id),
    offerer_id INTEGER NOT NULL REFERENCES users(id),
    message TEXT NOT NULL,
    offered_fee REAL DEFAULT 0,
    item_id INTEGER REFERENCES items(id),
    status TEXT DEFAULT 'pending' CHECK(status IN ('pending','accepted','declined')),
    created_at TEXT DEFAULT (datetime('now'))
  );
`);

export function getDb() {
  return db;
}

export default db;
