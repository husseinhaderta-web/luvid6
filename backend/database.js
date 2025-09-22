const sqlite3 = require("sqlite3").verbose();
const db = new sqlite3.Database("users.db");

// إنشاء جدول المستخدمين إذا لم يكن موجوداً
db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT UNIQUE,
    password TEXT,
    balance REAL DEFAULT 0
  )`);
});

module.exports = db;
