import Chat from "../models/Chat.js";
import { generateAIResponse } from "../services/aiService.js";

// Create new conversation
export const createChat = (req, res, next) => {
  try {
    const chat = Chat.create();

    res.status(201).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    next(error);
  }
};

// Get all conversations
export const getAllChats = (req, res, next) => {
  try {
    const chats = Chat.findAll();

    res.status(200).json({
      success: true,
      data: chats,
    });
  } catch (error) {
    next(error);
  }
};

// Get specific conversation
export const getChatById = (req, res, next) => {
  try {
    const chat = Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    res.status(200).json({
      success: true,
      data: chat,
    });
  } catch (error) {
    next(error);
  }
};

// Send message
export const sendMessage = async (req, res, next) => {
  try {
    const { message } = req.body || {};

    if (
      typeof message !== "string" ||
      !message.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Message is required",
      });
    }

    const text = message.trim();

    if (text.length > 10000) {
      return res.status(400).json({
        success: false,
        message: "Message is too long",
      });
    }

    const chat = Chat.findById(req.params.id);

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    // Generate Gemini response
    const response = await generateAIResponse(
      text,
      chat.messages
    );

    // Save messages in SQLite
    const updatedChat = Chat.saveMessages(
      chat.id,
      text,
      response
    );

    if (!updatedChat) {
      return res.status(404).json({
        success: false,
        message: "Conversation no longer exists",
      });
    }

    res.status(200).json({
      success: true,
      data: updatedChat,
    });
  } catch (error) {
    next(error);
  }
};

// Delete conversation
export const deleteChat = (req, res, next) => {
  try {
    const deleted = Chat.deleteById(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Conversation deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};


// Rename conversation
export const renameChat = (req, res, next) => {
  try {
    const { title } = req.body || {};

    if (
      typeof title !== "string" ||
      !title.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Conversation title is required",
      });
    }

    if (title.trim().length > 100) {
      return res.status(400).json({
        success: false,
        message: "Title cannot exceed 100 characters",
      });
    }

    const chat = Chat.rename(
      req.params.id,
      title.trim()
    );

    if (!chat) {
      return res.status(404).json({
        success: false,
        message: "Conversation not found",
      });
    }

    res.status(200).json({
      success: true,
      data: chat,
    });

  } catch (error) {
    next(error);
  }
};

// Delete all conversations
export const deleteAllChats = (req, res, next) => {
  try {
    const deletedCount = Chat.deleteAll();

    res.status(200).json({
      success: true,
      message: "All conversations deleted",
      deletedCount,
    });

  } catch (error) {
    next(error);
  }
};