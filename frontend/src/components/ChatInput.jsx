import { useState } from "react";
import { FiSend } from "react-icons/fi";

function ChatInput({ onSend, loading }) {
  const [input, setInput] = useState("");

 const handleSubmit = async (e) => {
  e.preventDefault();

  if (!input.trim() || loading) return;

  const success = await onSend(input.trim());

  if (success) {
    setInput("");
  }
};

  const handleKeyDown = (e) => {
    if (e.nativeEvent.isComposing) return;

    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  return (
    <form
      className="chat-input"
      onSubmit={handleSubmit}
    >

      <textarea
        placeholder="Ask me anything..."
        value={input}
        rows={1}
        maxLength={10000}
        disabled={loading}
        onChange={(e) =>
          setInput(e.target.value)
        }
        onKeyDown={handleKeyDown}
      />

      <button
        type="submit"
        className="send-btn"
        disabled={loading || !input.trim()}
        aria-label="Send message"
      >
        <FiSend />
      </button>

    </form>
  );
}

export default ChatInput;