import { useRef, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import ReactMarkdown from "react-markdown";
import { Sparkles, Send, Trash2, Bot, User } from "lucide-react";

function TypingDots() {
  return (
    <div className="flex items-center gap-1 py-2">
      {[0,1,2].map(i => (
        <motion.div key={i}
          className="w-2 h-2 rounded-full"
          style={{ background: "var(--primary)" }}
          animate={{ y: [0, -6, 0] }}
          transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }}
        />
      ))}
    </div>
  );
}

export default function AIPanel({
  messages, isStreaming, analysed,
  onAnalyse, onQuestion, onClear, session
}) {
  const bottomRef  = useRef(null);
  const inputRef   = useRef(null);
  const [input, setInput] = useState("");

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isStreaming]);

  const handleSend = () => {
    if (!input.trim() || isStreaming) return;
    onQuestion(input.trim());
    setInput("");
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.5 }}
      className="glass rounded-2xl flex flex-col"
      style={{ height: "600px" }}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4"
        style={{ borderBottom: "1px solid var(--border)" }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{ background: "rgba(99,102,241,0.2)" }}>
            <Sparkles size={16} style={{ color: "var(--primary)" }} />
          </div>
          <div>
            <p className="font-semibold text-sm">AI Analysis</p>
            <p className="text-xs" style={{ color: "var(--text-3)" }}>
              Powered by Claude
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {!analysed && session && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={onAnalyse}
              disabled={isStreaming}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all disabled:opacity-50"
              style={{ background: "linear-gradient(135deg,var(--primary),#8B5CF6)", color: "white" }}
            >
              <Sparkles size={14} />
              Analyse Data
            </motion.button>
          )}
          {messages.length > 0 && (
            <button onClick={onClear}
              className="p-2 rounded-lg transition-colors"
              style={{ color: "var(--text-3)" }}
              title="Clear chat">
              <Trash2 size={14} />
            </button>
          )}
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        {messages.length === 0 && (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-3">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ background: "rgba(99,102,241,0.1)", border: "1px solid rgba(99,102,241,0.2)" }}>
              <Bot size={28} style={{ color: "var(--primary)" }} />
            </div>
            <p className="font-medium">Ready to analyse your data</p>
            <p className="text-sm" style={{ color: "var(--text-3)" }}>
              {session
                ? "Click 'Analyse Data' for a full report, or ask a specific question below"
                : "Upload a CSV file to get started"}
            </p>
          </div>
        )}

        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div key={msg.id}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className={`flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center"
                style={{
                  background: msg.role === "user"
                    ? "rgba(99,102,241,0.2)"
                    : "rgba(6,182,212,0.2)"
                }}>
                {msg.role === "user"
                  ? <User    size={13} style={{ color: "var(--primary)" }} />
                  : <Sparkles size={13} style={{ color: "var(--cyan)" }} />}
              </div>
              <div className="flex-1 max-w-[85%]">
                <div className={`rounded-2xl px-4 py-3 text-sm
                  ${msg.role === "user"
                    ? "rounded-tr-sm"
                    : "rounded-tl-sm ai-response"}`}
                  style={{
                    background: msg.role === "user"
                      ? "linear-gradient(135deg,var(--primary),#8B5CF6)"
                      : "rgba(255,255,255,0.04)",
                    border: msg.role === "user"
                      ? "none"
                      : "1px solid var(--border)",
                    color: "var(--text-1)",
                  }}
                >
                  {msg.role === "assistant"
                    ? <ReactMarkdown>{msg.content || ""}</ReactMarkdown>
                    : msg.content}
                  {msg.streaming && msg.content === "" && <TypingDots />}
                  {msg.streaming && msg.content !== "" && (
                    <span className="streaming-cursor" />
                  )}
                </div>
                <p className="text-xs mt-1 px-1"
                  style={{ color: "var(--text-3)" }}>
                  {msg.timestamp}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {isStreaming && messages[messages.length - 1]?.role === "user" && (
          <div className="flex gap-3">
            <div className="w-7 h-7 rounded-lg flex-shrink-0 flex items-center justify-center"
              style={{ background: "rgba(6,182,212,0.2)" }}>
              <Sparkles size={13} style={{ color: "var(--cyan)" }} />
            </div>
            <TypingDots />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="p-4" style={{ borderTop: "1px solid var(--border)" }}>
        <div className="flex gap-2">
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSend()}
            placeholder={session ? "Ask a follow-up question..." : "Upload a CSV first..."}
            disabled={!session || isStreaming}
            className="flex-1 px-4 py-2.5 rounded-xl text-sm outline-none transition-all"
            style={{
              background: "rgba(255,255,255,0.05)",
              border:     "1px solid var(--border)",
              color:      "var(--text-1)",
            }}
          />
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleSend}
            disabled={!session || isStreaming || !input.trim()}
            className="w-10 h-10 rounded-xl flex items-center justify-center transition-all disabled:opacity-40"
            style={{ background: "var(--primary)", color: "white" }}
          >
            <Send size={16} />
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}