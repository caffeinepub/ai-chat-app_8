import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Code2,
  Menu,
  MessageSquare,
  Plus,
  Send,
  Sparkles,
  Trash2,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: Date;
}

const SUGGESTED_PROMPTS = [
  {
    icon: Zap,
    title: "Explain quantum computing",
    description: "Break it down in simple terms",
  },
  {
    icon: BookOpen,
    title: "Write me a short poem",
    description: "About the beauty of the cosmos",
  },
  {
    icon: Code2,
    title: "How does React work?",
    description: "Core concepts and virtual DOM",
  },
  {
    icon: Sparkles,
    title: "Give me a dinner recipe",
    description: "Quick and healthy weeknight meal",
  },
];

function generateId() {
  return Math.random().toString(36).slice(2, 11);
}

function ThinkingIndicator() {
  return (
    <div
      className="flex items-start gap-3 py-4 px-4"
      data-ocid="chat.loading_state"
    >
      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center">
        <Sparkles className="w-4 h-4 text-primary" />
      </div>
      <div className="flex items-center gap-1.5 mt-2">
        <div className="thinking-dot w-2 h-2 rounded-full bg-muted-foreground" />
        <div className="thinking-dot w-2 h-2 rounded-full bg-muted-foreground" />
        <div className="thinking-dot w-2 h-2 rounded-full bg-muted-foreground" />
      </div>
    </div>
  );
}

export default function App() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [input, setInput] = useState("");
  const [isThinking, setIsThinking] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const activeConversation =
    conversations.find((c) => c.id === activeId) ?? null;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const msgCount = activeConversation?.messages.length ?? 0;
  // biome-ignore lint/correctness/useExhaustiveDependencies: intentional scroll trigger
  useEffect(() => {
    scrollToBottom();
  }, [msgCount, isThinking]);

  const createNewChat = useCallback(() => {
    setActiveId(null);
    setInput("");
    setSidebarOpen(false);
  }, []);

  const selectConversation = useCallback((id: string) => {
    setActiveId(id);
    setSidebarOpen(false);
  }, []);

  const deleteConversation = useCallback(
    (e: React.MouseEvent, id: string) => {
      e.stopPropagation();
      setConversations((prev) => prev.filter((c) => c.id !== id));
      if (activeId === id) setActiveId(null);
    },
    [activeId],
  );

  const sendMessage = useCallback(
    async (text: string) => {
      const trimmed = text.trim();
      if (!trimmed || isThinking) return;

      setInput("");

      const userMsg: Message = {
        id: generateId(),
        role: "user",
        content: trimmed,
        timestamp: new Date(),
      };

      let targetId = activeId;

      if (!targetId) {
        const newConv: Conversation = {
          id: generateId(),
          title: trimmed.slice(0, 40) + (trimmed.length > 40 ? "..." : ""),
          messages: [userMsg],
          createdAt: new Date(),
        };
        setConversations((prev) => [newConv, ...prev]);
        setActiveId(newConv.id);
        targetId = newConv.id;
      } else {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === targetId
              ? { ...c, messages: [...c.messages, userMsg] }
              : c,
          ),
        );
      }

      setIsThinking(true);

      await new Promise((r) => setTimeout(r, 1000 + Math.random() * 800));

      const aiMsg: Message = {
        id: generateId(),
        role: "assistant",
        content:
          "This is a demo app. AI responses are not available in this version — the backend does not support LLM integrations yet. But your question has been received! Feel free to explore the interface.",
        timestamp: new Date(),
      };

      setConversations((prev) =>
        prev.map((c) =>
          c.id === targetId ? { ...c, messages: [...c.messages, aiMsg] } : c,
        ),
      );
      setIsThinking(false);
    },
    [activeId, isThinking],
  );

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  const handlePromptClick = (prompt: string) => {
    setInput(prompt);
    textareaRef.current?.focus();
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 z-20 md:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed md:relative z-30 md:z-auto inset-y-0 left-0",
          "w-64 flex-shrink-0 sidebar-gradient border-r border-sidebar-border",
          "flex flex-col",
          "transition-transform duration-300 md:translate-x-0",
          sidebarOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Sidebar Header */}
        <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary/20 border border-primary/30 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-primary" />
            </div>
            <span className="font-display font-semibold text-sidebar-foreground text-sm tracking-tight">
              NexusChat
            </span>
          </div>
          <button
            type="button"
            className="md:hidden text-muted-foreground hover:text-foreground"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* New Chat Button */}
        <div className="p-3">
          <Button
            variant="outline"
            className="w-full justify-start gap-2 bg-sidebar-accent/50 border-sidebar-border hover:bg-sidebar-accent text-sidebar-foreground text-sm h-9"
            onClick={createNewChat}
            data-ocid="chat.new_button"
          >
            <Plus className="w-4 h-4" />
            New chat
          </Button>
        </div>

        {/* Conversations List */}
        <ScrollArea className="flex-1 px-2">
          {conversations.length === 0 ? (
            <p className="text-xs text-muted-foreground text-center py-8 px-4">
              No conversations yet.
              <br />
              Start a new chat!
            </p>
          ) : (
            <div className="space-y-0.5 pb-4">
              {conversations.map((conv, idx) => (
                <motion.div
                  key={conv.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  className="group relative"
                  data-ocid={`chat.item.${idx + 1}`}
                >
                  <button
                    type="button"
                    onClick={() => selectConversation(conv.id)}
                    className={cn(
                      "w-full text-left px-3 py-2.5 rounded-md text-xs transition-colors",
                      "flex items-center gap-2 pr-8",
                      activeId === conv.id
                        ? "bg-sidebar-accent text-sidebar-foreground"
                        : "text-muted-foreground hover:bg-sidebar-accent/60 hover:text-sidebar-foreground",
                    )}
                  >
                    <MessageSquare className="w-3.5 h-3.5 flex-shrink-0" />
                    <span className="truncate">{conv.title}</span>
                  </button>
                  <button
                    type="button"
                    onClick={(e) => deleteConversation(e, conv.id)}
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded text-muted-foreground hover:text-destructive"
                    data-ocid={`chat.delete_button.${idx + 1}`}
                    aria-label="Delete conversation"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </motion.div>
              ))}
            </div>
          )}
        </ScrollArea>

        {/* Footer */}
        <div className="p-4 border-t border-sidebar-border">
          <p className="text-xs text-muted-foreground/60 text-center">
            &copy; {new Date().getFullYear()}.{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:text-muted-foreground transition-colors"
            >
              Built with caffeine.ai
            </a>
          </p>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-col flex-1 min-w-0 chat-gradient">
        {/* Top bar (mobile) */}
        <header className="flex items-center gap-3 px-4 py-3 border-b border-border md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            className="text-muted-foreground hover:text-foreground"
          >
            <Menu className="w-5 h-5" />
          </button>
          <span className="font-display font-semibold text-sm">
            {activeConversation?.title ?? "NexusChat"}
          </span>
        </header>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto">
          {!activeConversation ? (
            /* Empty state */
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4 }}
              className="flex flex-col items-center justify-center h-full px-4 py-16"
              data-ocid="chat.empty_state"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/15 border border-primary/25 flex items-center justify-center mb-6 glow-amber">
                <Sparkles className="w-7 h-7 text-primary" />
              </div>
              <h1 className="font-display text-3xl font-semibold text-foreground mb-2 text-center">
                What can I help with?
              </h1>
              <p className="text-muted-foreground text-sm mb-10 text-center max-w-xs">
                Ask anything &mdash; though note this is a demo without live AI.
              </p>

              {/* Suggested prompts */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl">
                {SUGGESTED_PROMPTS.map((prompt, i) => (
                  <motion.button
                    type="button"
                    key={prompt.title}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.07 }}
                    onClick={() => handlePromptClick(prompt.title)}
                    className="group flex items-start gap-3 p-4 rounded-xl bg-card border border-border hover:border-primary/40 hover:bg-accent/50 transition-all text-left"
                  >
                    <div className="w-8 h-8 rounded-lg bg-primary/10 border border-primary/20 flex items-center justify-center flex-shrink-0 mt-0.5 group-hover:bg-primary/20 transition-colors">
                      <prompt.icon className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-foreground">
                        {prompt.title}
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {prompt.description}
                      </p>
                    </div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            /* Messages thread */
            <div className="max-w-2xl mx-auto w-full px-4 py-6">
              <AnimatePresence initial={false}>
                {activeConversation.messages.map((msg) => (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25 }}
                    className={cn(
                      "flex gap-3 py-3",
                      msg.role === "user" ? "flex-row-reverse" : "flex-row",
                    )}
                  >
                    {msg.role === "assistant" && (
                      <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mt-1">
                        <Sparkles className="w-4 h-4 text-primary" />
                      </div>
                    )}
                    <div
                      className={cn(
                        "max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed",
                        msg.role === "user"
                          ? "message-user text-foreground rounded-tr-sm"
                          : "message-ai text-foreground",
                      )}
                    >
                      {msg.content}
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {isThinking && <ThinkingIndicator />}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Input bar */}
        <div className="px-4 pb-4 pt-2">
          <div className="max-w-2xl mx-auto">
            <div className="relative flex items-end gap-2 bg-card border border-border rounded-2xl p-2 shadow-lg focus-within:border-primary/50 transition-colors">
              <Textarea
                ref={textareaRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Message NexusChat…"
                rows={1}
                className="flex-1 border-0 bg-transparent resize-none focus-visible:ring-0 focus-visible:ring-offset-0 text-sm placeholder:text-muted-foreground/60 min-h-[36px] max-h-[200px] py-2 px-2 overflow-y-auto"
                data-ocid="chat.input"
                style={{ height: "auto" }}
                onInput={(e) => {
                  const t = e.currentTarget;
                  t.style.height = "auto";
                  t.style.height = `${Math.min(t.scrollHeight, 200)}px`;
                }}
              />
              <Button
                size="sm"
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isThinking}
                className="flex-shrink-0 h-9 w-9 p-0 rounded-xl bg-primary hover:bg-primary/90 disabled:opacity-30"
                data-ocid="chat.submit_button"
              >
                <Send className="w-4 h-4 text-primary-foreground" />
              </Button>
            </div>
            <p className="text-center text-xs text-muted-foreground/50 mt-2">
              Press Enter to send &bull; Shift+Enter for new line
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
