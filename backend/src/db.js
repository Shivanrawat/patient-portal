const path = require('path');
const sqlite3 = require('sqlite3').verbose();
const fs = require('fs');

const DB_PATH = path.join(__dirname, '..', 'data.db');

const db = new sqlite3.Database(DB_PATH, (err) => {
  if (err) {
    console.error('Error opening database', err);
  } else {
    console.log('SQLite database connected at', DB_PATH);
    db.run(
      `CREATE TABLE IF NOT EXISTS documents (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        filename TEXT NOT NULL,
        filepath TEXT NOT NULL,
        filesize INTEGER NOT NULL,
        created_at TEXT NOT NULL
      )`,
      (err) => {
        if (err) {
          console.error('Error creating documents table', err);
        } else {
          console.log('Documents table is ready');
        }
      }
    );
  }
});

module.exports = db;
