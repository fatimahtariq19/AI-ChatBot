import Database from "better-sqlite3";
import dotenv from "dotenv";
import fs from "node:fs";
import path from "node:path";

dotenv.config();

const dbPath = path.resolve(
  process.env.DB_PATH || "./database/chatbot.db"
);

// Create database directory
fs.mkdirSync(path.dirname(dbPath), {
  recursive: true,
});

// Connect SQLite database
const db = new Database(dbPath);

// Enable foreign keys
db.pragma("foreign_keys = ON");

// Enable WAL mode
db.pragma("journal_mode = WAL");

// Create database tables
db.exec(`
  CREATE TABLE IF NOT EXISTS chats (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL DEFAULT 'New Conversation',
    createdAt TEXT NOT NULL,
    updatedAt TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    chat_id TEXT NOT NULL,
    role TEXT NOT NULL
      CHECK(role IN ('user', 'assistant')),
    content TEXT NOT NULL,
    timestamp TEXT NOT NULL,

    FOREIGN KEY (chat_id)
      REFERENCES chats(id)
      ON DELETE CASCADE
  );

  CREATE INDEX IF NOT EXISTS idx_messages_chat_id
  ON messages(chat_id);
`);

console.log("SQLite Database Connected");
console.log(`Database Path: ${dbPath}`);

export default db;