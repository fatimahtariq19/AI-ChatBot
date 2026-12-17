import { RiRobot2Line } from "react-icons/ri";
import { FiUser, FiCopy, FiCheck } from "react-icons/fi";
import { useState } from "react";
import ReactMarkdown from "react-markdown";

function Message({ message }) {
  const isUser = message.role === "user";
  const [copied, setCopied] = useState(false);

  const copyMessage = async () => {
    try {
      await navigator.clipboard.writeText(message.content);
      setCopied(true);

      setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className={`message-row ${isUser ? "user" : "assistant"}`}>
      <div className="avatar">
        {isUser ? <FiUser /> : <RiRobot2Line />}
      </div>

      <div className="message-content">
        <div className="message-bubble">
          <ReactMarkdown>{message.content}</ReactMarkdown>
        </div>

        {!isUser && (
          <button
            className="copy-btn"
            onClick={copyMessage}
            aria-label="Copy response"
          >
            {copied ? <FiCheck /> : <FiCopy />}
            {copied ? " Copied" : " Copy"}
          </button>
        )}
      </div>
    </div>
  );
}

export default Message;