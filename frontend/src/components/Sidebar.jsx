import { useState } from "react";

import {
  FiPlus,
  FiMessageSquare,
  FiTrash2,
  FiSearch,
  FiEdit2,
  FiX,
} from "react-icons/fi";

import { RiRobot2Line } from "react-icons/ri";

import { groupChats } from "../utils/chatUtils";

function Sidebar({
  chats,
  activeChat,
  onNewChat,
  onSelectChat,
  onDeleteChat,
  onRenameChat,
  onClearAll,
  disabled,
}) {
  const [search, setSearch] = useState("");

  const filteredChats = chats.filter((chat) =>
    chat.title
      .toLowerCase()
      .includes(search.trim().toLowerCase())
  );

  const groupedChats = groupChats(filteredChats);

  return (
    <aside className="sidebar">

      <div className="brand">
        <div className="brand-icon">
          <RiRobot2Line />
        </div>

        <div>
          <h2>Nexa AI</h2>
          <p>Your personal AI assistant</p>
        </div>
      </div>

      <button
        className="new-chat-btn"
        onClick={onNewChat}
        disabled={disabled}
      >
        <FiPlus />
        New Chat
      </button>

      {/* Search Conversations */}

      <div className="sidebar-search">

        <FiSearch />

        <input
          type="text"
          placeholder="Search conversations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        {search && (
          <button
            aria-label="Clear search"
            onClick={() => setSearch("")}
          >
            <FiX />
          </button>
        )}

      </div>

      <div className="chat-list">

        {filteredChats.length === 0 && (
          <p className="empty-history">
            {search
              ? "No matching conversations"
              : "No conversations yet"}
          </p>
        )}

        {Object.entries(groupedChats).map(
          ([groupName, groupItems]) =>
            groupItems.length > 0 && (

              <div
                key={groupName}
                className="history-group"
              >

                <h3 className="history-group-title">
                  {groupName}
                </h3>

                {groupItems.map((chat) => (

                  <div
                    key={chat.id}
                    className={`chat-item ${activeChat === chat.id
                        ? "active"
                        : ""
                      }`}
                  >

                    <button
                      className="chat-select"
                      disabled={disabled}
                      onClick={() =>
                        onSelectChat(chat.id)
                      }
                    >
                      <FiMessageSquare />
                      <span>{chat.title}</span>
                    </button>

                    <div className="chat-actions">

                      <button
                        className="rename-btn"
                        title="Rename conversation"
                        aria-label="Rename conversation"
                        disabled={disabled}
                        onClick={() =>
                          onRenameChat(chat)
                        }
                      >
                        <FiEdit2 />
                      </button>

                      <button
                        className="delete-btn"
                        title="Delete conversation"
                        aria-label="Delete conversation"
                        disabled={disabled}
                        onClick={() =>
                          onDeleteChat(chat.id)
                        }
                      >
                        <FiTrash2 />
                      </button>

                    </div>

                  </div>

                ))}

              </div>

            )
        )}

      </div>

      {chats.length > 0 && (
        <button
          className="clear-history-btn"
          disabled={disabled}
          onClick={onClearAll}
        >
          <FiTrash2 />
          Clear All Conversations
        </button>
      )}

      {/* <div className="sidebar-footer">
        Powered by Gemini AI
      </div> */}

    </aside>
  );
}

export default Sidebar;