
import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ArrowLeftRight,
  ChartNoAxesCombined,
  BrainCircuit,
  Wallet,
  Tags,
  Settings,
  CircleHelp,
  Sparkles,
  LogOut,
  MessageCircle,
  Plus,
  Send,
  LoaderCircle,
  Menu,
  X,
  Bot,
  User,
  AlertCircle,
} from "lucide-react";

import {
  sendChatMessage,
  getChatThreads,
  getChatHistory,
} from "../services/api";

function createThreadId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  return `thread-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function formatTime(date) {
  if (!date) return "";

  return new Date(date).toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function formatThreadDate(date) {
  if (!date) return "";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
  });
}

// Sidebar
function Sidebar({ onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();

  const navigation = [
    { label: "Overview", icon: LayoutDashboard, path: "/" },
    { label: "Transactions", icon: ArrowLeftRight, path: "/transactions" },
    { label: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
    { label: "AI Insights", icon: BrainCircuit, path: "/ai-insights" },
    { label: "AI Assistant", icon: MessageCircle, path: "/ai-chat" },
    { label: "Budgets", icon: Wallet, path: "/budgets" },
    { label: "Categories", icon: Tags, path: "/categories" },
  ];

  return (
    <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-white/[0.06] bg-[#0D1628] px-5 py-6 lg:flex">
      <div className="mb-8 flex shrink-0 items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#35D6A0] text-[#08131F]">
          <Wallet size={21} strokeWidth={2.5} />
        </div>

        <div>
          <h1 className="text-xl font-extrabold tracking-tight text-white">
            SpendWise
          </h1>
          <p className="text-[10px] tracking-[0.2em] text-slate-500">
            PERSONAL FINANCE
          </p>
        </div>
      </div>

      <div
        className="min-h-0 flex-1 overflow-y-auto pr-2"
        style={{
          scrollbarWidth: "thin",
          scrollbarColor: "#475569 transparent",
        }}
      >
        <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
          Workspace
        </p>

        <nav className="space-y-1">
          {navigation.map((item) => {
            const Icon = item.icon;
            const active = location.pathname === item.path;

            return (
              <button
                key={item.path}
                onClick={() => navigate(item.path)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                  active
                    ? "bg-[#35D6A0]/10 text-[#35D6A0]"
                    : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                }`}
              >
                <Icon size={19} />
                {item.label}

                {active && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-[#35D6A0]" />
                )}
              </button>
            );
          })}
        </nav>

        <div className="mt-8 pb-4">
          <p className="mb-4 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
            Preferences
          </p>

          <button
            onClick={() => navigate("/settings")}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition hover:bg-white/[0.04] hover:text-white"
          >
            <Settings size={19} />
            Settings
          </button>

          <button
            disabled
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 opacity-50"
          >
            <CircleHelp size={19} />
            Help & Support
          </button>
        </div>
      </div>

      <div className="mt-4 shrink-0 border-t border-white/[0.06] pt-5">
        <div className="mb-5 rounded-2xl border border-[#35D6A0]/15 bg-[#35D6A0]/[0.06] p-4">
          <div className="mb-2 flex items-center gap-2 text-[#35D6A0]">
            <Sparkles size={17} />
            <span className="text-xs font-semibold">AI Financial Assistant</span>
          </div>

          <p className="text-sm leading-6 text-slate-300">
            Understand your money and make smarter financial decisions.
          </p>
        </div>

        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-sm text-slate-400 transition hover:bg-red-500/10 hover:text-red-400"
        >
          <LogOut size={18} />
          Sign out
        </button>
      </div>
    </aside>
  );
}

// Message bubble
function MessageBubble({ message }) {
  const isUser = message.role === "user";

  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 text-[#35D6A0]">
          <Bot size={19} />
        </div>
      )}

      <div className={`max-w-[85%] sm:max-w-[75%] ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`rounded-2xl px-4 py-3 ${
            isUser
              ? "rounded-br-md bg-[#35D6A0] text-[#071A15]"
              : "rounded-bl-md border border-white/[0.06] bg-[#121E32] text-slate-200"
          }`}
        >
          <p className="whitespace-pre-wrap break-words text-sm leading-7">
            {message.content}
          </p>
        </div>

        <p className="mt-1 px-1 text-[10px] text-slate-500">
          {formatTime(message.createdAt)}
        </p>
      </div>

      {isUser && (
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-700 text-white">
          <User size={18} />
        </div>
      )}
    </div>
  );
}

// Main chat page
export default function Chat({ onLogout: suppliedLogout }) {
  const navigate = useNavigate();

  const [threads, setThreads] = useState([]);
  const [activeThreadId, setActiveThreadId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [error, setError] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const handleLogout = useCallback(() => {
    if (suppliedLogout) {
      suppliedLogout();
      return;
    }

    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  }, [navigate, suppliedLogout]);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "end",
    });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, scrollToBottom]);

  // Load saved conversations.
  const loadThreads = useCallback(async () => {
    try {
      const result = await getChatThreads();

      setThreads(result.data || []);
    } catch (err) {
      setError(err.message || "Could not load conversations.");
    }
  }, []);

  // Load a selected conversation.
  const openThread = useCallback(async (threadId) => {
    if (loading) return;

    setError("");
    setLoadingHistory(true);
    setActiveThreadId(threadId);
    setSidebarOpen(false);

    try {
      const result = await getChatHistory(threadId);

      setMessages(result.data?.messages || []);
    } catch (err) {
      setError(err.message || "Could not load this conversation.");
      setMessages([]);
    } finally {
      setLoadingHistory(false);
    }
  }, [loading]);

  // Start a new conversation.
  const startNewChat = () => {
    if (loading) return;

    setActiveThreadId(null);
    setMessages([]);
    setInput("");
    setError("");
    setSidebarOpen(false);
    inputRef.current?.focus();
  };

  // Send message.
  const handleSend = async (event) => {
    event?.preventDefault();

    const message = input.trim();

    if (!message || loading) return;

    const threadId = activeThreadId || createThreadId();

    setActiveThreadId(threadId);
    setInput("");
    setError("");
    setLoading(true);

    const optimisticMessage = {
      id: `temporary-${Date.now()}`,
      role: "user",
      content: message,
      createdAt: new Date().toISOString(),
    };

    setMessages((previous) => [...previous, optimisticMessage]);

    try {
      const result = await sendChatMessage(threadId, message);

      const userMessage = result.data.userMessage;
      const assistantMessage = result.data.assistantMessage;

      setMessages((previous) => [
        ...previous.filter((item) => item.id !== optimisticMessage.id),
        userMessage,
        assistantMessage,
      ]);

      await loadThreads();
    } catch (err) {
      setMessages((previous) =>
        previous.filter((item) => item.id !== optimisticMessage.id)
      );

      setInput(message);
      setError(err.message || "Unable to send your message.");
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  // Initial conversation loading.
  useEffect(() => {
    let mounted = true;

    async function initialize() {
      try {
        const result = await getChatThreads();

        if (!mounted) return;

        const savedThreads = result.data || [];
        setThreads(savedThreads);

        if (savedThreads.length > 0) {
          const latestThread = savedThreads[0];

          setActiveThreadId(latestThread.threadId);

          const history = await getChatHistory(latestThread.threadId);

          if (mounted) {
            setMessages(history.data?.messages || []);
          }
        }
      } catch (err) {
        if (mounted) {
          setError(err.message || "Could not load your chat history.");
        }
      } finally {
        if (mounted) {
          setLoadingHistory(false);
        }
      }
    }

    initialize();

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#080F1E] text-white">
      <Sidebar onLogout={handleLogout} />

      {/* Mobile conversation sidebar overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-40 flex lg:hidden">
          <button
            aria-label="Close sidebar"
            onClick={() => setSidebarOpen(false)}
            className="absolute inset-0 bg-black/70"
          />

          <div className="relative z-10 flex w-72 flex-col border-r border-white/10 bg-[#0D1628] p-5">
            <div className="mb-6 flex items-center justify-between">
              <span className="font-bold">SpendWise</span>

              <button onClick={() => setSidebarOpen(false)}>
                <X size={20} />
              </button>
            </div>

            <button
              onClick={startNewChat}
              className="flex items-center gap-2 rounded-xl bg-[#35D6A0] px-4 py-3 text-sm font-semibold text-[#08131F]"
            >
              <Plus size={18} />
              New conversation
            </button>

            <div className="mt-6 min-h-0 flex-1 overflow-y-auto">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                Recent conversations
              </p>

              {threads.map((thread) => (
                <button
                  key={thread.threadId}
                  onClick={() => openThread(thread.threadId)}
                  className={`mb-2 w-full rounded-xl px-3 py-3 text-left text-sm ${
                    activeThreadId === thread.threadId
                      ? "bg-[#35D6A0]/10 text-[#35D6A0]"
                      : "text-slate-400 hover:bg-white/[0.04]"
                  }`}
                >
                  <p className="truncate">{thread.lastMessage}</p>
                  <p className="mt-1 text-[10px] text-slate-500">
                    {formatThreadDate(thread.updatedAt)}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      <main className="flex min-h-screen flex-col lg:ml-64">
        {/* Header */}
        <header className="sticky top-0 z-20 flex h-[76px] shrink-0 items-center justify-between border-b border-white/[0.06] bg-[#080F1E]/95 px-4 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="rounded-lg p-2 text-slate-400 hover:bg-white/5 lg:hidden"
              aria-label="Open menu"
            >
              <Menu size={21} />
            </button>

            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 text-[#35D6A0]">
              <MessageCircle size={20} />
            </div>

            <div>
              <h1 className="text-base font-bold text-white sm:text-lg">
                AI Assistant
              </h1>
              <p className="text-xs text-slate-500">
                Your personal financial companion
              </p>
            </div>
          </div>

          <button
            onClick={startNewChat}
            className="flex items-center gap-2 rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 px-3 py-2 text-xs font-semibold text-[#35D6A0] transition hover:bg-[#35D6A0]/20 sm:px-4 sm:text-sm"
          >
            <Plus size={17} />
            <span className="hidden sm:inline">New chat</span>
          </button>
        </header>

        <div className="flex min-h-0 flex-1">
          {/* Desktop conversation history */}
          <aside className="hidden w-72 shrink-0 flex-col border-r border-white/[0.06] bg-[#0D1628]/50 p-5 lg:flex">
            <button
              onClick={startNewChat}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#35D6A0] px-4 py-3 text-sm font-bold text-[#08131F] transition hover:bg-[#48e4b1]"
            >
              <Plus size={18} />
              New conversation
            </button>

            <div className="mt-7 min-h-0 flex-1 overflow-y-auto">
              <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-500">
                Recent conversations
              </p>

              {threads.length === 0 ? (
                <p className="text-sm text-slate-500">
                  Your conversations will appear here.
                </p>
              ) : (
                <div className="space-y-2">
                  {threads.map((thread) => (
                    <button
                      key={thread.threadId}
                      onClick={() => openThread(thread.threadId)}
                      className={`w-full rounded-xl border px-3 py-3 text-left transition ${
                        activeThreadId === thread.threadId
                          ? "border-[#35D6A0]/20 bg-[#35D6A0]/10"
                          : "border-transparent hover:bg-white/[0.04]"
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <MessageCircle
                          size={15}
                          className={
                            activeThreadId === thread.threadId
                              ? "text-[#35D6A0]"
                              : "text-slate-500"
                          }
                        />

                        <span
                          className={`min-w-0 flex-1 truncate text-sm ${
                            activeThreadId === thread.threadId
                              ? "text-[#35D6A0]"
                              : "text-slate-300"
                          }`}
                        >
                          {thread.lastMessage}
                        </span>
                      </div>

                      <p className="mt-2 pl-6 text-[10px] text-slate-500">
                        {formatThreadDate(thread.updatedAt)}
                      </p>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-4 rounded-xl border border-white/[0.06] bg-[#121E32] p-3">
              <div className="flex items-center gap-2 text-[#35D6A0]">
                <Sparkles size={15} />
                <span className="text-xs font-semibold">Powered by LangGraph</span>
              </div>
              <p className="mt-2 text-xs leading-5 text-slate-400">
                Ask questions about your expenses, budgets and spending habits.
              </p>
            </div>
          </aside>

          {/* Chat content */}
          <section className="flex min-w-0 flex-1 flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8">
              <div className="mx-auto flex w-full max-w-4xl flex-col gap-6">
                {loadingHistory ? (
                  <div className="flex min-h-[55vh] items-center justify-center">
                    <div className="flex items-center gap-3 text-sm text-slate-400">
                      <LoaderCircle className="animate-spin text-[#35D6A0]" size={20} />
                      Loading your conversations...
                    </div>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
                    <div className="mb-6 flex h-20 w-20 items-center justify-center rounded-3xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 text-[#35D6A0]">
                      <Bot size={39} />
                    </div>

                    <h2 className="text-2xl font-bold text-white">
                      How can I help with your finances?
                    </h2>

                    <p className="mt-3 max-w-md text-sm leading-6 text-slate-400">
                      Ask me about your spending, budgets, biggest expenses,
                      or how your financial habits change over time.
                    </p>

                    <div className="mt-8 grid w-full max-w-2xl gap-3 sm:grid-cols-2">
                      {[
                        "How much did I spend this month?",
                        "Show my spending by category.",
                        "What are my biggest expenses?",
                        "Am I staying within my budgets?",
                      ].map((suggestion) => (
                        <button
                          key={suggestion}
                          onClick={() => setInput(suggestion)}
                          className="rounded-xl border border-white/[0.07] bg-[#0D1628] p-4 text-left text-sm text-slate-300 transition hover:border-[#35D6A0]/30 hover:bg-[#121E32] hover:text-white"
                        >
                          <Sparkles
                            size={15}
                            className="mb-3 text-[#35D6A0]"
                          />
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <>
                    {messages.map((message) => (
                      <MessageBubble key={message.id} message={message} />
                    ))}

                    {loading && (
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#35D6A0]/20 bg-[#35D6A0]/10 text-[#35D6A0]">
                          <Bot size={19} />
                        </div>

                        <div className="flex items-center gap-2 rounded-2xl rounded-bl-md border border-white/[0.06] bg-[#121E32] px-4 py-3">
                          <span className="h-2 w-2 animate-bounce rounded-full bg-[#35D6A0]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-[#35D6A0] [animation-delay:150ms]" />
                          <span className="h-2 w-2 animate-bounce rounded-full bg-[#35D6A0] [animation-delay:300ms]" />
                          <span className="ml-2 text-xs text-slate-400">
                            Analysing your finances...
                          </span>
                        </div>
                      </div>
                    )}
                  </>
                )}

                {error && (
                  <div className="flex items-start gap-2 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
                    <AlertCircle size={18} className="mt-0.5 shrink-0" />
                    {error}
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>
            </div>

            {/* Message composer */}
            <div className="shrink-0 border-t border-white/[0.06] bg-[#080F1E] px-4 py-5 sm:px-8">
              <form
                onSubmit={handleSend}
                className="mx-auto max-w-4xl"
              >
                <div className="flex items-end gap-3 rounded-2xl border border-white/[0.09] bg-[#0D1628] p-3 transition focus-within:border-[#35D6A0]/40">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (
                        event.key === "Enter" &&
                        !event.shiftKey &&
                        !event.nativeEvent.isComposing
                      ) {
                        event.preventDefault();
                        handleSend();
                      }
                    }}
                    placeholder="Ask anything about your finances..."
                    rows={1}
                    maxLength={5000}
                    disabled={loading || loadingHistory}
                    className="max-h-36 min-h-[42px] flex-1 resize-y bg-transparent px-2 py-2 text-sm leading-6 text-white outline-none placeholder:text-slate-500 disabled:opacity-50"
                  />

                  <button
                    type="submit"
                    disabled={!input.trim() || loading || loadingHistory}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#35D6A0] text-[#08131F] transition hover:bg-[#48e4b1] disabled:cursor-not-allowed disabled:opacity-40"
                    aria-label="Send message"
                  >
                    {loading ? (
                      <LoaderCircle size={19} className="animate-spin" />
                    ) : (
                      <Send size={19} />
                    )}
                  </button>
                </div>

                <p className="mt-3 text-center text-[10px] text-slate-500">
                  SpendWise AI can make mistakes. Verify important financial information.
                  Press Enter to send, Shift + Enter for a new line.
                </p>
              </form>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
