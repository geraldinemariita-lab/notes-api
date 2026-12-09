const { DatabaseSync } = require("node:sqlite");

// Opens the database file, or creates it the first time
const db = new DatabaseSync(process.env.DB_FILE || "notes.db");

// Creates the notes table if it doesn't exist yet
db.exec(`
  CREATE TABLE IF NOT EXISTS notes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    created_at TEXT NOT NULL
  )
`);

module.exports = db;