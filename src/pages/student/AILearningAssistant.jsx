
import { useEffect, useState } from "react";
import {
  Bot,
  Send,
  Plus,
  BookOpen,
  PenLine,
  SpellCheck,
  Lightbulb,
  MessageCircle,
  Sparkles,
  User,
  Trash2,
  Archive,
  Pin,
  Copy,
  ThumbsUp,
  PanelLeftClose,
  Menu,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";
import { apiFetch } from "../../apiClient";

import "./StudentDashboard.css";
import "./AILearningAssistant.css";

const MAX_MESSAGE_LENGTH = 2500;
const MAX_HISTORY_MESSAGES = 12;

const createId = (prefix = "message") =>
  `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

const makeInitialMessages = () => [
  {
    id: createId("welcome"),
    role: "assistant",
    text: "Hello! I'm your ReadRight Learning Assistant. 👋",
    time: "Just now",
  },
  {
    id: createId("intro"),
    role: "assistant",
    text:
      "I'm here to help you understand reading passages, learn grammar rules, improve your writing, and practice your English skills.\n\nWhat would you like to learn today?",
    time: "Just now",
  },
];

const makeChat = () => ({
  id: createId("chat"),
  title: "New conversation",
  messages: makeInitialMessages(),
  updatedAt: Date.now(),
  pinned: false,
  archived: false,
});

const normalizeMessage = (message) => {
  if (!message || typeof message !== "object") {
    return null;
  }

  if (!["user", "assistant"].includes(message.role)) {
    return null;
  }

  if (typeof message.text !== "string") {
    return null;
  }

  const text = message.text.trim();

  if (!text || text.length > MAX_MESSAGE_LENGTH) {
    return null;
  }

  return {
    id: message.id || createId(message.role),
    role: message.role,
    text,
    time:
      typeof message.time === "string"
        ? message.time
        : "Just now",
  };
};

const normalizeChat = (chat) => {
  if (!chat || typeof chat !== "object" || !chat.id) {
    return null;
  }

  const messages = Array.isArray(chat.messages)
    ? chat.messages
        .map(normalizeMessage)
        .filter(Boolean)
    : [];

  return {
    id: String(chat.id),
    title:
      typeof chat.title === "string"
        ? chat.title
        : "New conversation",
    messages:
      messages.length > 0
        ? messages
        : makeInitialMessages(),
    updatedAt:
      typeof chat.updatedAt === "number"
        ? chat.updatedAt
        : Date.now(),
    pinned: chat.pinned === true,
    archived: chat.archived === true,
  };
};

const suggestions = [
  {
    icon: BookOpen,
    title: "Reading Comprehension",
    description: "Help me understand a reading passage.",
    prompt: "How can I improve my reading comprehension?",
    color: "blue",
  },
  {
    icon: SpellCheck,
    title: "Grammar Help",
    description: "Explain grammar rules with examples.",
    prompt: "Can you explain subject-verb agreement?",
    color: "orange",
  },
  {
    icon: PenLine,
    title: "Writing Support",
    description: "Help me organize my writing.",
    prompt: "How do I write a good paragraph?",
    color: "teal",
  },
  {
    icon: Lightbulb,
    title: "Study Tips",
    description: "Get tips to improve your English skills.",
    prompt: "Give me some tips to improve my English.",
    color: "purple",
  },
];

function AILearningAssistant() {
  const { currentUser } = useAuth();

  const [chats, setChats] = useState([]);
  const [activeChatId, setActiveChatId] = useState(null);
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(true);
  const [showArchived, setShowArchived] = useState(false);
  const [input, setInput] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [loadedUserId, setLoadedUserId] = useState(null);

  const storageKey = currentUser?.uid
    ? `readright_ai_chats_${currentUser.uid}`
    : null;

  // Load saved conversations for the logged-in student.
  useEffect(() => {
    if (!storageKey || !currentUser?.uid) {
      setChats([]);
      setActiveChatId(null);
      setLoadedUserId(null);
      return;
    }

    let savedChats = [];

    try {
      const savedData = localStorage.getItem(storageKey);
      const parsedData = savedData ? JSON.parse(savedData) : [];

      if (Array.isArray(parsedData)) {
        savedChats = parsedData
          .map(normalizeChat)
          .filter(Boolean);
      }
    } catch (error) {
      console.error("Unable to load saved AI conversations:", error);
    }

    if (savedChats.length > 0) {
      setChats(savedChats);
      const firstActiveChat = savedChats
        .filter((chat) => !chat.archived)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)[0];
      if (firstActiveChat) {
        setActiveChatId(firstActiveChat.id);
      } else {
        const newChat = makeChat();
        setChats([newChat, ...savedChats]);
        setActiveChatId(newChat.id);
      }
    } else {
      const firstChat = makeChat();

      setChats([firstChat]);
      setActiveChatId(firstChat.id);
    }

    setLoadedUserId(currentUser.uid);
  }, [storageKey, currentUser?.uid]);

  // Save conversation history automatically.
  useEffect(() => {
    if (
      !storageKey ||
      !currentUser?.uid ||
      loadedUserId !== currentUser.uid ||
      chats.length === 0
    ) {
      return;
    }

    try {
      localStorage.setItem(storageKey, JSON.stringify(chats));
    } catch (error) {
      console.error("Unable to save AI conversations:", error);

      setErrorMessage(
        "Unable to save your chat history. Your browser storage may be full."
      );
    }
  }, [chats, storageKey, currentUser?.uid, loadedUserId]);

  const activeChat = chats.find(
    (chat) => chat.id === activeChatId
  );

  const messages = activeChat?.messages || [];
  const visibleChats = chats
    .filter((chat) => chat.archived === showArchived)
    .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt);

  const updateActiveChat = (chatId, updater) => {
    setChats((previous) =>
      previous.map((chat) => {
        if (chat.id !== chatId) {
          return chat;
        }

        const updated = updater(chat);

        return {
          ...updated,
          updatedAt: Date.now(),
        };
      })
    );
  };

  // Send a message to the ReadRight AI backend.
  const sendMessage = async (text = input) => {
    const question =
      typeof text === "string" ? text.trim() : "";

    if (!question || isTyping || !activeChat) {
      return;
    }

    if (question.length > MAX_MESSAGE_LENGTH) {
      setErrorMessage(
        `Your message is too long. Please limit it to ${MAX_MESSAGE_LENGTH} characters.`
      );
      return;
    }

    if (!currentUser) {
      setErrorMessage(
        "Your session has expired. Please log in again."
      );
      return;
    }

    const chatId = activeChat.id;

    const userMessage = {
      id: createId("user"),
      role: "user",
      text: question,
      time: "Just now",
    };

    const updatedMessages = [
      ...activeChat.messages,
      userMessage,
    ];

    const chatTitle =
      activeChat.title === "New conversation"
        ? question.length > 35
          ? `${question.slice(0, 35)}...`
          : question
        : activeChat.title;

    updateActiveChat(chatId, (chat) => ({
      ...chat,
      title: chatTitle,
      messages: updatedMessages,
    }));

    setInput("");
    setIsTyping(true);
    setErrorMessage("");

    try {
      const idToken = await currentUser.getIdToken();

      // Keep only valid messages and send the latest 12.
      const conversation = updatedMessages
        .map(normalizeMessage)
        .filter(Boolean)
        .slice(-MAX_HISTORY_MESSAGES)
        .map((message) => ({
          role: message.role,
          text: message.text,
        }));

      // The backend requires the last message to be from the user.
      if (
        conversation.length === 0 ||
        conversation[conversation.length - 1].role !== "user"
      ) {
        throw new Error(
          "Invalid conversation. Please send your message again."
        );
      }

      const response = await apiFetch(
        "/api/ai-assistant/chat",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${idToken}`,
          },
          body: JSON.stringify({
            messages: conversation,
          }),
        }
      );

      let data;

      try {
        data = await response.json();
      } catch {
        throw new Error(
          "The server returned an invalid response. Please try again."
        );
      }

      if (!response.ok || !data.success) {
        throw new Error(
          data.message ||
            `Unable to get an AI response. Server error: ${response.status}`
        );
      }

      if (
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        throw new Error(
          "The AI returned an empty response. Please try again."
        );
      }

      const assistantMessage = {
        id: createId("assistant"),
        role: "assistant",
        text: data.reply.trim(),
        time: "Just now",
      };

      updateActiveChat(chatId, (chat) => ({
        ...chat,
        messages: [
          ...chat.messages,
          assistantMessage,
        ],
      }));
    } catch (error) {
      console.error("AI Learning Assistant error:", error);

      setErrorMessage(
        error.message ||
          "Something went wrong. Please try again."
      );
    } finally {
      setIsTyping(false);
    }
  };

  const startNewChat = () => {
    if (isTyping) return;

    const newChat = makeChat();

    setChats((previous) => [
      newChat,
      ...previous,
    ]);

    setActiveChatId(newChat.id);
    setInput("");
    setErrorMessage("");
  };

  const switchChat = (chatId) => {
    if (isTyping) return;

    setActiveChatId(chatId);
    setInput("");
    setErrorMessage("");
  };

  const togglePinned = (chatId) => {
    if (isTyping) return;
    setChats((previous) => previous.map((chat) =>
      chat.id === chatId
        ? { ...chat, pinned: !chat.pinned, updatedAt: Date.now() }
        : chat
    ));
  };

  const toggleArchived = (chatId) => {
    if (isTyping) return;
    const chat = chats.find((item) => item.id === chatId);
    if (!chat) return;
    const shouldArchive = !chat.archived;
    setChats((previous) => previous.map((item) =>
      item.id === chatId
        ? { ...item, archived: shouldArchive, updatedAt: Date.now() }
        : item
    ));
    if (shouldArchive && activeChatId === chatId) {
      const nextChat = chats
        .filter((item) => item.id !== chatId && !item.archived)
        .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)[0];
      if (nextChat) {
        setActiveChatId(nextChat.id);
      } else {
        const newChat = makeChat();
        setChats((previous) => [newChat, ...previous.map((item) =>
          item.id === chatId ? { ...item, archived: true, updatedAt: Date.now() } : item
        )]);
        setActiveChatId(newChat.id);
      }
      setInput("");
      setErrorMessage("");
    } else if (!shouldArchive) {
      setShowArchived(false);
      setActiveChatId(chatId);
    }
  };

  const deleteChat = (chatId) => {
    if (isTyping) return;
    const remainingChats = chats.filter((chat) => chat.id !== chatId);
    const availableChats = remainingChats.filter((chat) => !chat.archived);
    const nextChat = availableChats
      .sort((a, b) => Number(b.pinned) - Number(a.pinned) || b.updatedAt - a.updatedAt)[0];
    if (remainingChats.length === 0 || (chatId === activeChatId && !nextChat)) {
      const newChat = makeChat();
      setChats([newChat, ...remainingChats]);
      setActiveChatId(newChat.id);
    } else {
      setChats(remainingChats);
      if (chatId === activeChatId) setActiveChatId(nextChat?.id || remainingChats[0].id);
    }
    setInput("");
    setErrorMessage("");
  };

  const copyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch (error) {
      console.error("Unable to copy message:", error);
      setErrorMessage("Unable to copy this response.");
    }
  };

  const formatChatTime = (timestamp) => {
    if (!timestamp) return "";

    return new Date(timestamp).toLocaleDateString(undefined, {
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="student-page">
      <div className="ai-assistant-page">
        <div className="ai-page-heading">
          <div>
            <span className="ai-eyebrow">
              <Sparkles size={14} /> YOUR LEARNING COMPANION
            </span>

            <h1>AI Learning Assistant</h1>

            <p>
              Ask questions, explore new topics, and improve your English
              skills with guided learning support.
            </p>
          </div>

          <button
            className="ai-new-chat-button"
            onClick={startNewChat}
            disabled={isTyping || !activeChat}
          >
            <Plus size={17} />
            New Chat
          </button>
        </div>

        <div className="ai-workspace">
          <aside
            className={`ai-history-panel ${
              showHistory ? "" : "hidden"
            }`}
          >
            <div className="ai-history-heading">
              <h3>{showArchived ? "Archived Chats" : "Recent Chats"}</h3>

              <button
                className="ai-history-view-toggle"
                onClick={() => setShowArchived((value) => !value)}
                title={showArchived ? "Show recent chats" : "Show archived chats"}
              >
                <Archive size={14} /> {showArchived ? "Recent" : "Archived"}
              </button>

              <button
                className="ai-icon-button"
                onClick={() => setShowHistory(false)}
                title="Close chat history"
              >
                <PanelLeftClose size={18} />
              </button>
            </div>

            <button
              className="ai-history-item ai-history-new"
              onClick={startNewChat}
              disabled={isTyping}
            >
              <Plus size={17} />
              <span>Start new conversation</span>
            </button>

            <div className="ai-history-list">
              {visibleChats.map((chat) => (
                <div className="ai-history-row" key={chat.id}>
                  <button
                    className={`ai-history-item ${chat.id === activeChatId ? "active" : ""}`}
                    onClick={() => switchChat(chat.id)}
                    disabled={isTyping}
                    title={chat.title || "New conversation"}
                  >
                    {chat.pinned ? <Pin size={15} /> : <MessageCircle size={16} />}
                    <span className="ai-history-title">
                      {chat.title || "New conversation"}
                      <small>{formatChatTime(chat.updatedAt)}</small>
                    </span>
                  </button>
                  <div className="ai-history-actions">
                    <button type="button" onClick={() => togglePinned(chat.id)} disabled={isTyping} title={chat.pinned ? "Unpin chat" : "Pin chat"} aria-label={chat.pinned ? "Unpin chat" : "Pin chat"}>
                      <Pin size={14} />
                    </button>
                    <button type="button" onClick={() => toggleArchived(chat.id)} disabled={isTyping} title={chat.archived ? "Restore chat" : "Archive chat"} aria-label={chat.archived ? "Restore chat" : "Archive chat"}>
                      <Archive size={14} />
                    </button>
                    <button type="button" onClick={() => deleteChat(chat.id)} disabled={isTyping} title="Delete chat" aria-label="Delete chat">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              ))}

              {visibleChats.length === 0 && (
                <div className="ai-history-empty">
                  <MessageCircle size={25} />
                  <p>{showArchived ? "No archived conversations." : "Your conversations will appear here."}</p>
                </div>
              )}
            </div>

            <div className="ai-history-note">
              <Bot size={16} />
              <span>Learning Assistant</span>
            </div>
          </aside>

          <section className="ai-chat-panel">
            <div className="ai-chat-header">
              <div className="ai-chat-profile">
                {!showHistory && (
                  <button
                    className="ai-icon-button"
                    onClick={() => setShowHistory(true)}
                    title="Open chat history"
                  >
                    <Menu size={19} />
                  </button>
                )}

                <div className="ai-bot-avatar">
                  <Bot size={23} />
                </div>

                <div>
                  <h3>ReadRight Assistant</h3>

                  <span>
                    <i className="ai-online-dot" />
                    {isTyping
                      ? "Preparing your answer..."
                      : "Ready to help you learn"}
                  </span>
                </div>
              </div>

              <button
                className="ai-icon-button"
                onClick={() => deleteChat(activeChat.id)}
                disabled={isTyping || !activeChat}
                title="Delete current conversation"
              >
                <Trash2 size={17} />
              </button>
            </div>

            <div className="ai-messages" key={activeChatId}>
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`ai-message-row ${message.role}`}
                >
                  <div className="ai-message-avatar">
                    {message.role === "assistant" ? (
                      <Bot size={17} />
                    ) : (
                      <User size={17} />
                    )}
                  </div>

                  <div className="ai-message-content">
                    <div className="ai-message-name">
                      {message.role === "assistant"
                        ? "ReadRight Assistant"
                        : "You"}

                      <span>{message.time}</span>
                    </div>

                    <div className="ai-message-bubble">
                      {message.text.split("\n").map((line, index) => (
                        <p key={`${message.id}-${index}`}>
                          {line.startsWith("**") &&
                          line.endsWith("**") ? (
                            <strong>
                              {line.slice(2, -2)}
                            </strong>
                          ) : line.startsWith("• ") ? (
                            <>• {line.slice(2)}</>
                          ) : (
                            line
                          )}
                        </p>
                      ))}
                    </div>

                    {message.role === "assistant" && (
                      <div className="ai-message-actions">
                        <button
                          onClick={() => copyMessage(message.text)}
                          title="Copy response"
                        >
                          <Copy size={14} />
                          Copy
                        </button>

                        <button
                          type="button"
                          title="Helpful"
                          aria-label="Helpful response"
                        >
                          <ThumbsUp size={14} />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {isTyping && (
                <div className="ai-message-row assistant">
                  <div className="ai-message-avatar">
                    <Bot size={17} />
                  </div>

                  <div className="ai-typing">
                    <span />
                    <span />
                    <span />
                  </div>
                </div>
              )}

              {errorMessage && (
                <div className="ai-error-message" role="alert">
                  {errorMessage}
                </div>
              )}
            </div>

            <div className="ai-composer-area">
              <div className="ai-composer">
                <textarea
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey &&
                      !event.nativeEvent.isComposing
                    ) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Ask me anything about English..."
                  rows={2}
                  disabled={isTyping || !activeChat}
                />

                <button
                  className="ai-send-button"
                  onClick={() => sendMessage()}
                  disabled={!input.trim() || isTyping || !activeChat}
                  title="Send message"
                >
                  <Send size={18} />
                </button>
              </div>

              <p className="ai-composer-disclaimer">
                <Sparkles size={12} />
                AI responses are for learning support. Always review and
                understand the explanations.
              </p>
            </div>
          </section>

          <aside className="ai-suggestions-panel">
            <div className="ai-suggestions-heading">
              <div className="ai-sparkle-icon">
                <Lightbulb size={19} />
              </div>

              <div>
                <h3>Explore & Learn</h3>
                <p>Not sure what to ask? Start here.</p>
              </div>
            </div>

            <div className="ai-suggestion-list">
              {suggestions.map((item) => {
                const Icon = item.icon;

                return (
                  <button
                    className="ai-suggestion-card"
                    key={item.title}
                    onClick={() => sendMessage(item.prompt)}
                    disabled={isTyping || !activeChat}
                  >
                    <div className={`ai-suggestion-icon ${item.color}`}>
                      <Icon size={19} />
                    </div>

                    <div>
                      <h4>{item.title}</h4>
                      <p>{item.description}</p>
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="ai-learning-tip">
              <div className="ai-tip-icon">
                <Lightbulb size={18} />
              </div>

              <h4>Learning Tip</h4>

              <p>
                Don't just ask for answers. Ask the assistant to explain
                why an answer is correct so you can learn from it.
              </p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}

export default AILearningAssistant;
