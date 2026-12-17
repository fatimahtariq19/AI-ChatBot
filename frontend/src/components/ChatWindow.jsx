import { useEffect, useRef } from "react";
import { RiRobot2Line } from "react-icons/ri";
import Message from "./Message";
import ChatInput from "./ChatInput";

function ChatWindow({  messages,
  onSend,
  loading,
  disabled,}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({
      behavior: "smooth",
    });
  }, [messages, loading]);

  return (
    <div className="chat-window">
      <div className="messages">
        {messages.length === 0 && (
          <div className="welcome-screen">
            <RiRobot2Line className="welcome-icon" />

            <h1>How can I help you today?</h1>

            <p>
              Ask me anything about programming, education,
              technology or general knowledge.
            </p>
          </div>
        )}

        {messages.map((message, index) => (
          <Message key={index} message={message} />
        ))}

        {loading && (
          <div className="typing-indicator">
            AI is typing...
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      <div className="input-container">
<ChatInput
  onSend={onSend}
  loading={loading || disabled}
/>
        <p className="disclaimer">
          AI can make mistakes. Verify important information.
        </p>
      </div>
    </div>
  );
}

export default ChatWindow;