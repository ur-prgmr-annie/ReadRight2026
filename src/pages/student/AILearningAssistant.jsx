
import { useState } from "react";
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
  Copy,
  ThumbsUp,
  PanelLeftClose,
  Menu,
} from "lucide-react";


import "./StudentDashboard.css";
import "./AILearningAssistant.css";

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

const initialMessages = [
  {
    id: 1,
    role: "assistant",
    text: "Hello! I'm your ReadRight Learning Assistant. 👋",
    time: "Just now",
  },
  {
    id: 2,
    role: "assistant",
    text: "I'm here to help you understand reading passages, learn grammar rules, improve your writing, and practice your English skills.\n\nWhat would you like to learn today?",
    time: "Just now",
  },
];

function getMockResponse(question) {
  const q = question.toLowerCase();

  if (q.includes("subject-verb") || q.includes("agreement")) {
    return "Subject-verb agreement means that the subject and verb in a sentence must agree in number.\n\n**Here are some examples:**\n\n• Singular subject: She **reads** a book.\n• Plural subject: They **read** books.\n\n**Remember:** Singular subjects generally use singular verbs, while plural subjects use plural verbs. Try identifying the subject first before choosing the correct verb!";
  }

  if (q.includes("reading") || q.includes("comprehension")) {
    return "Reading comprehension is the ability to understand and interpret what you read.\n\nHere are four helpful strategies:\n\n1. **Preview the text** – Look at the title and headings.\n2. **Identify the main idea** – Ask yourself what the passage is mostly about.\n3. **Find supporting details** – Look for facts and examples that explain the main idea.\n4. **Summarize** – Explain what you have read using your own words.\n\nWould you like to practice these strategies with a short passage?";
  }

  if (q.includes("paragraph") || q.includes("writing")) {
    return "A good paragraph focuses on one main idea and explains it clearly.\n\nYou can follow this simple structure:\n\n1. **Topic sentence** – Introduces the main idea.\n2. **Supporting sentences** – Explain the idea using details or examples.\n3. **Concluding sentence** – Wraps up the paragraph.\n\n**Tip:** Make sure your sentences are connected and arranged in a logical order.";
  }

  if (q.includes("vocabulary") || q.includes("word")) {
    return "Building your vocabulary takes regular practice!\n\nTry these strategies:\n\n• Read different kinds of texts.\n• Write down unfamiliar words.\n• Use context clues to guess meanings.\n• Look up definitions and example sentences.\n• Practice using new words in your own sentences.\n\nLearning a few new words every day can gradually improve your English skills.";
  }

  return "That's a great question! Let's understand it step by step.\n\nStart by identifying the main idea of your question. Then, break the topic into smaller parts so it becomes easier to understand.\n\n**Here's a helpful tip:** Try explaining the concept in your own words. This can help you check whether you really understand it.\n\nWould you like me to give you an example or a short practice activity?";
}

function AILearningAssistant() {
  const [messages, setMessages] = useState(initialMessages);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [showHistory, setShowHistory] = useState(true);

  const sendMessage = (text = input) => {
    const question = text.trim();

    if (!question || isTyping) return;

    const userMessage = {
      id: Date.now(),
      role: "user",
      text: question,
      time: "Just now",
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsTyping(true);

    // Temporary simulated response.
    // Replace this with a secure backend AI request later.
    setTimeout(() => {
      const reply = {
        id: Date.now() + 1,
        role: "assistant",
        text: getMockResponse(question),
        time: "Just now",
      };

      setMessages((prev) => [...prev, reply]);
      setIsTyping(false);
    }, 1000);
  };

  const startNewChat = () => {
    setMessages(initialMessages);
    setInput("");
  };

  const copyMessage = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard access may be unavailable in some browsers.
    }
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

            <button className="ai-new-chat-button" onClick={startNewChat}>
              <Plus size={17} />
              New Chat
            </button>
          </div>

          <div className="ai-workspace">
            <aside className={`ai-history-panel ${showHistory ? "" : "hidden"}`}>
              <div className="ai-history-heading">
                <h3>Recent Chats</h3>
                <button
                  className="ai-icon-button"
                  onClick={() => setShowHistory(false)}
                  title="Close chat history"
                >
                  <PanelLeftClose size={18} />
                </button>
              </div>

              <button className="ai-history-item active">
                <MessageCircle size={17} />
                <span>New conversation</span>
              </button>

              <div className="ai-history-empty">
                <MessageCircle size={25} />
                <p>Your previous conversations will appear here.</p>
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
                      <i className="ai-online-dot" /> Ready to help you learn
                    </span>
                  </div>
                </div>

                <button
                  className="ai-icon-button"
                  onClick={startNewChat}
                  title="Clear conversation"
                >
                  <Trash2 size={17} />
                </button>
              </div>

              <div className="ai-messages">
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
                        {message.role === "assistant" ? "ReadRight Assistant" : "You"}
                        <span>{message.time}</span>
                      </div>

                      <div className="ai-message-bubble">
                        {message.text.split("\n").map((line, index) => (
                          <p key={index}>
                            {line.startsWith("**") && line.endsWith("**")
                              ? <strong>{line.slice(2, -2)}</strong>
                              : line.startsWith("• ")
                                ? <>• {line.slice(2)}</>
                                : line}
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
                          <button title="Helpful">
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
              </div>

              <div className="ai-composer-area">
                <div className="ai-composer">
                  <textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !e.shiftKey) {
                        e.preventDefault();
                        sendMessage();
                      }
                    }}
                    placeholder="Ask me anything about English..."
                    rows={2}
                  />

                  <button
                    className="ai-send-button"
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || isTyping}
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
