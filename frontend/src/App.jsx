import { useState, useEffect, useRef } from "react";

import {
  FiSun,
  FiMoon,
  FiMenu,
  FiAlertCircle,
  FiX,
} from "react-icons/fi";

import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";

import {
  getAllChats,
  createChat,
  getChatById,
  sendChatMessage,
  deleteChatById,
  renameChatById,
  clearAllChats,
} from "./services/api";

import "./App.css";

function App() {
  // ==========================================
  // Application States
  // ==========================================

  const [chats, setChats] = useState([]);

  const [activeChat, setActiveChat] = useState(null);

  const [loading, setLoading] = useState(false);

  const [aiLoading, setAiLoading] = useState(false);

  const [initialLoading, setInitialLoading] =
    useState(true);

  const [error, setError] = useState("");

  const [darkMode, setDarkMode] = useState(
    () =>
      localStorage.getItem("chatbot-theme") === "dark"
  );

  const [sidebarOpen, setSidebarOpen] =
    useState(false);

  const busyRef = useRef(false);

  // Find current active conversation
  const currentChat = chats.find(
    (chat) => chat.id === activeChat
  );

  // ==========================================
  // Error Handling
  // ==========================================

  const getErrorMessage = (err) => {
    if (err.code === "ERR_NETWORK") {
      return "Cannot connect to the backend server.";
    }

    if (err.code === "ECONNABORTED") {
      return "Request timed out. Check your conversation before retrying.";
    }

    return (
      err.response?.data?.message ||
      err.message ||
      "Something went wrong. Please try again."
    );
  };

  // ==========================================
  // Load Saved Conversations
  // ==========================================

  useEffect(() => {
    let cancelled = false;

    const loadChats = async () => {
      try {
        setError("");

        const data = await getAllChats();

        if (cancelled) return;

        setChats(data);

        // Restore last active conversation
        const savedChatId = localStorage.getItem(
          "active-chat-id"
        );

        const savedChatExists = data.some(
          (chat) => chat.id === savedChatId
        );

        if (savedChatExists) {
          setActiveChat(savedChatId);

        } else if (data.length > 0) {
          setActiveChat(data[0].id);

        } else {
          setActiveChat(null);
        }

      } catch (err) {
        if (!cancelled) {
          setError(getErrorMessage(err));
        }

      } finally {
        if (!cancelled) {
          setInitialLoading(false);
        }
      }
    };

    loadChats();

    return () => {
      cancelled = true;
    };

  }, []);

  // ==========================================
  // Save Theme Preference
  // ==========================================

  useEffect(() => {
    localStorage.setItem(
      "chatbot-theme",
      darkMode ? "dark" : "light"
    );
  }, [darkMode]);

  // ==========================================
  // Save Active Conversation
  // ==========================================

  useEffect(() => {
    if (initialLoading) return;

    if (activeChat) {
      localStorage.setItem(
        "active-chat-id",
        activeChat
      );

    } else {
      localStorage.removeItem(
        "active-chat-id"
      );
    }

  }, [activeChat, initialLoading]);

  // ==========================================
  // Create New Conversation
  // ==========================================

  const createNewChat = async () => {
    if (busyRef.current || initialLoading) return;

    busyRef.current = true;

    setLoading(true);
    setError("");

    try {
      const newChat = await createChat();

      setChats((prev) => [
        newChat,
        ...prev,
      ]);

      setActiveChat(newChat.id);

      setSidebarOpen(false);

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  // ==========================================
  // Select Previous Conversation
  // ==========================================

  const selectChat = async (id) => {
    if (busyRef.current || initialLoading) return;

    busyRef.current = true;

    setLoading(true);
    setError("");

    try {
      const selectedChat = await getChatById(id);

      setChats((prev) =>
        prev.map((chat) =>
          chat.id === id
            ? selectedChat
            : chat
        )
      );

      setActiveChat(id);

      setSidebarOpen(false);

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  // ==========================================
  // Rename Conversation
  // ==========================================

  const renameConversation = async (chat) => {
    if (busyRef.current || initialLoading) return;

    const newTitle = window.prompt(
      "Enter a new conversation title:",
      chat.title
    );

    if (!newTitle?.trim()) return;

    if (newTitle.trim() === chat.title) return;

    if (newTitle.trim().length > 100) {
      setError(
        "Title cannot exceed 100 characters."
      );

      return;
    }

    busyRef.current = true;

    setLoading(true);
    setError("");

    try {
      const updatedChat = await renameChatById(
        chat.id,
        newTitle.trim()
      );

      setChats((prev) =>
        prev.map((item) =>
          item.id === chat.id
            ? updatedChat
            : item
        )
      );

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  // ==========================================
  // Delete Specific Conversation
  // ==========================================

  const deleteChat = async (id) => {
    if (busyRef.current || initialLoading) return;

    const confirmed = window.confirm(
      "Are you sure you want to delete this conversation?"
    );

    if (!confirmed) return;

    busyRef.current = true;

    setLoading(true);
    setError("");

    try {
      await deleteChatById(id);

      const remainingChats = chats.filter(
        (chat) => chat.id !== id
      );

      setChats(remainingChats);

      // Select another chat if active chat is deleted
      if (activeChat === id) {
        setActiveChat(
          remainingChats[0]?.id || null
        );
      }

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  // ==========================================
  // Clear All Conversation History
  // ==========================================

  const clearConversationHistory = async () => {
    if (busyRef.current || initialLoading) return;

    if (chats.length === 0) return;

    const confirmed = window.confirm(
      "Delete all conversations? This cannot be undone."
    );

    if (!confirmed) return;

    busyRef.current = true;

    setLoading(true);
    setError("");

    try {
      await clearAllChats();

      setChats([]);

      setActiveChat(null);

      localStorage.removeItem(
        "active-chat-id"
      );

      setSidebarOpen(false);

    } catch (err) {
      setError(getErrorMessage(err));

    } finally {
      busyRef.current = false;
      setLoading(false);
    }
  };

  // ==========================================
  // Send Message to Gemini AI
  // ==========================================

  const sendMessage = async (text) => {
    const message = text.trim();

    if (
      !message ||
      busyRef.current ||
      initialLoading
    ) {
      return false;
    }

    if (message.length > 10000) {
      setError("Message is too long.");
      return false;
    }

    busyRef.current = true;

    setLoading(true);
    setAiLoading(true);
    setError("");

    let chatId = activeChat;

    let originalChat = null;

    try {
      // Create conversation if none exists
      if (!chatId) {
        const newChat = await createChat();

        chatId = newChat.id;

        originalChat = newChat;

        setChats((prev) => [
          newChat,
          ...prev,
        ]);

        setActiveChat(chatId);

      } else {
        originalChat = chats.find(
          (chat) => chat.id === chatId
        );
      }

      // Create temporary user message
      const userMessage = {
        role: "user",
        content: message,
        timestamp: new Date().toISOString(),
      };

      // Display user message immediately
      setChats((prev) =>
        prev.map((chat) =>
          chat.id === chatId
            ? {
                ...chat,

                messages: [
                  ...chat.messages,
                  userMessage,
                ],
              }
            : chat
        )
      );

      // Send message to backend
      const updatedChat = await sendChatMessage(
        chatId,
        message
      );

      // Update chat with actual AI response
      setChats((prev) => [
        updatedChat,

        ...prev.filter(
          (chat) => chat.id !== chatId
        ),
      ]);

      return true;

    } catch (err) {
      setError(getErrorMessage(err));

      // Synchronize chat with database after failure
      if (chatId) {
        try {
          const savedChat = await getChatById(
            chatId
          );

          setChats((prev) =>
            prev.map((chat) =>
              chat.id === chatId
                ? savedChat
                : chat
            )
          );

          // Check whether backend already saved the response
          const previousCount =
            originalChat?.messages?.length ?? 0;

          const savedMessages =
            savedChat.messages || [];

          const savedUserMessage =
            savedMessages[previousCount];

          const savedAIMessage =
            savedMessages[previousCount + 1];

          if (
            savedUserMessage?.role === "user" &&
            savedUserMessage?.content === message &&
            savedAIMessage?.role === "assistant"
          ) {
            setError("");
            return true;
          }

        } catch {
          // Restore previous conversation state
          if (originalChat) {
            setChats((prev) =>
              prev.map((chat) =>
                chat.id === chatId
                  ? originalChat
                  : chat
              )
            );
          }
        }
      }

      return false;

    } finally {
      busyRef.current = false;

      setLoading(false);

      setAiLoading(false);
    }
  };

  // ==========================================
  // Application Interface
  // ==========================================

  return (
    <div
      className={`app ${darkMode ? "dark" : ""}`}
    >

      {/* Mobile Sidebar Overlay */}

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}

      <div
        className={`sidebar-wrapper ${
          sidebarOpen ? "open" : ""
        }`}
      >

        <Sidebar
          chats={chats}
          activeChat={activeChat}
          onNewChat={createNewChat}
          onSelectChat={selectChat}
          onDeleteChat={deleteChat}
          onRenameChat={renameConversation}
          onClearAll={clearConversationHistory}
          disabled={loading || initialLoading}
        />

      </div>

      {/* Main Chat Area */}

      <main className="main-content">

        {/* Header */}

        <header className="header">

          <button
            className="menu-btn"
            aria-label="Toggle sidebar"
            onClick={() =>
              setSidebarOpen((prev) => !prev)
            }
          >
            <FiMenu />
          </button>

          <h2>
            {currentChat?.title || "AI Assistant"}
          </h2>

          <button
            className="theme-btn"
            aria-label="Toggle theme"
            title={
              darkMode
                ? "Switch to light mode"
                : "Switch to dark mode"
            }
            onClick={() =>
              setDarkMode((prev) => !prev)
            }
          >
            {darkMode ? <FiSun /> : <FiMoon />}
          </button>

        </header>

        {/* Error Notification */}

        {error && (
          <div
            className="error-banner"
            role="alert"
          >

            <FiAlertCircle />

            <span>{error}</span>

            <button
              aria-label="Dismiss error"
              onClick={() => setError("")}
            >
              <FiX />
            </button>

          </div>
        )}

        {/* Initial Loading Screen */}

        {initialLoading ? (

          <div className="loading-screen">

            <div className="spinner"></div>

            <p>Loading conversations...</p>

          </div>

        ) : (

          /* Chat Window */

          <ChatWindow
            messages={currentChat?.messages || []}
            onSend={sendMessage}
            loading={aiLoading}
            disabled={loading}
          />

        )}

      </main>

    </div>
  );
}

export default App;