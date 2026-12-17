import express from "express";

import {
  createChat,
  getAllChats,
  getChatById,
  sendMessage,
  deleteChat,
  renameChat,
  deleteAllChats,
} from "../controllers/chatController.js";

const router = express.Router();

router.post("/", createChat);

router.get("/", getAllChats);

router.get("/:id", getChatById);

router.post("/:id/message", sendMessage);

router.delete("/:id", deleteChat);

router.delete("/", deleteAllChats);

router.patch("/:id", renameChat);

export default router;