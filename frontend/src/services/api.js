import axios from "axios";

// Axios configuration
const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "http://localhost:5000/api",

  timeout: 120000,

  headers: {
    "Content-Type": "application/json",
  },
});

// Get all conversations
export const getAllChats = async () => {
  const response = await api.get("/chat");
  return response.data.data;
};

// Create new conversation
export const createChat = async () => {
  const response = await api.post("/chat");
  return response.data.data;
};

// Get specific conversation
export const getChatById = async (id) => {
  const response = await api.get(`/chat/${id}`);
  return response.data.data;
};

// Send message to AI
export const sendChatMessage = async (id, message) => {
  const response = await api.post(
    `/chat/${id}/message`,
    {
      message,
    }
  );

  return response.data.data;
};

// Rename conversation
export const renameChatById = async (id, title) => {
  const response = await api.patch(
    `/chat/${id}`,
    {
      title,
    }
  );

  return response.data.data;
};

// Delete specific conversation
export const deleteChatById = async (id) => {
  const response = await api.delete(`/chat/${id}`);
  return response.data;
};

// Clear all conversations
export const clearAllChats = async () => {
  const response = await api.delete("/chat");
  return response.data;
};

// Backend health check
export const checkHealth = async () => {
  const response = await api.get("/health");
  return response.data;
};

export default api;