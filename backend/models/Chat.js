import { randomUUID } from "node:crypto";
import db from "../config/db.js";

// Get messages of a conversation
const getMessages = (chatId) => {
  return db.prepare(`
    SELECT role, content, timestamp
    FROM messages
    WHERE chat_id = ?
    ORDER BY id ASC
  `).all(chatId);
};

// Get single conversation
const findById = (id) => {
  const chat = db.prepare(`
    SELECT *
    FROM chats
    WHERE id = ?
  `).get(id);

  if (!chat) {
    return null;
  }

  return {
    ...chat,
    messages: getMessages(id),
  };
};

// Create conversation
const create = () => {
  const id = randomUUID();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO chats (
      id,
      title,
      createdAt,
      updatedAt
    )
    VALUES (?, ?, ?, ?)
  `).run(
    id,
    "New Conversation",
    now,
    now
  );

  return findById(id);
};

// Get all conversations
const findAll = () => {
  const chats = db.prepare(`
    SELECT *
    FROM chats
    ORDER BY updatedAt DESC
  `).all();

  return chats.map((chat) => ({
    ...chat,
    messages: getMessages(chat.id),
  }));
};

// Save messages using a transaction
const saveMessages = db.transaction(
  (chatId, userText, aiText) => {
    const chat = findById(chatId);

    if (!chat) {
      return null;
    }

    const now = new Date().toISOString();

    const insertMessage = db.prepare(`
      INSERT INTO messages (
        chat_id,
        role,
        content,
        timestamp
      )
      VALUES (?, ?, ?, ?)
    `);

    insertMessage.run(
      chatId,
      "user",
      userText,
      now
    );

    insertMessage.run(
      chatId,
      "assistant",
      aiText,
      now
    );

    const title =
      chat.messages.length === 0
        ? userText.slice(0, 30)
        : chat.title;

    db.prepare(`
      UPDATE chats
      SET title = ?, updatedAt = ?
      WHERE id = ?
    `).run(title, now, chatId);

    return findById(chatId);
  }
);

// Delete conversation
const deleteById = (id) => {
  const result = db.prepare(`
    DELETE FROM chats
    WHERE id = ?
  `).run(id);

  return result.changes > 0;
};

// Rename conversation
const rename = (id, title) => {
  const result = db.prepare(`
    UPDATE chats
    SET title = ?
    WHERE id = ?
  `).run(title, id);

  if (result.changes === 0) {
    return null;
  }

  return findById(id);
};

// Delete all conversations
const deleteAll = () => {
  const result = db.prepare(`
    DELETE FROM chats
  `).run();

  return result.changes;
};

const Chat = {
  create,
  findAll,
  findById,
  saveMessages,
  deleteById,
  rename,
  deleteAll
};

export default Chat;