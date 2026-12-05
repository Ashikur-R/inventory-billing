// Singleton (creational): the whole application shares one database connection.
const Database = require('better-sqlite3');
const { hashPassword } = require('../services/password');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY, username TEXT UNIQUE NOT NULL, password TEXT NOT NULL, role TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS products (id INTEGER PRIMARY KEY, name TEXT NOT NULL, sku TEXT UNIQUE NOT NULL, price REAL NOT NULL, stock INTEGER NOT NULL DEFAULT 0, reorder_level INTEGER NOT NULL DEFAULT 5);
CREATE TABLE IF NOT EXISTS customers (id INTEGER PRIMARY KEY, name TEXT NOT NULL, phone TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS invoices (id INTEGER PRIMARY KEY, customer_id INTEGER NOT NULL REFERENCES customers(id), type TEXT NOT NULL, subtotal REAL, discount REAL, tax REAL, total REAL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS invoice_items (id INTEGER PRIMARY KEY, invoice_id INTEGER NOT NULL REFERENCES invoices(id), product_id INTEGER NOT NULL, name TEXT NOT NULL, quantity INTEGER NOT NULL, unit_price REAL NOT NULL);
CREATE TABLE IF NOT EXISTS stock_movements (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, change INTEGER NOT NULL, reason TEXT NOT NULL, created_at TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS alerts (id INTEGER PRIMARY KEY, product_id INTEGER NOT NULL, message TEXT NOT NULL, created_at TEXT NOT NULL);
`;

let instance = null;

function createDatabase(file) {
  const db = new Database(file);
  db.pragma('foreign_keys = ON');
  db.exec(SCHEMA);
  if (!db.prepare('SELECT 1 FROM users').get()) {
    const add = db.prepare('INSERT INTO users (username, password, role) VALUES (?, ?, ?)');
    add.run('admin', hashPassword('admin123'), 'admin');
    add.run('cashier', hashPassword('cashier123'), 'cashier');
  }
  return db;
}

function getDatabase(file = process.env.DB_FILE || 'inventory.db') {
  if (!instance) instance = createDatabase(file);
  return instance;
}

function closeDatabase() {
  if (instance) instance.close();
  instance = null;
}

module.exports = { getDatabase, closeDatabase };
