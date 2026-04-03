import { useState, useCallback } from "react";
import { streamAnalysis, streamChat } from "../services/api";
import { useToast } from "../context/ToastContext";

export function useAI(sessionId) {
  const { showError } = useToast();
  const [messages, setMessages] = useState([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [analysed, setAnalysed] = useState(false);

  const addMessage = useCallback((role, content) => {
    setMessages((prev) => [
      ...prev,
      {
        id: Date.now(),
        role,
        content,
        timestamp: new Date().toLocaleTimeString(),
      },
    ]);
  }, []);

  const runAnalysis = useCallback(() => {
    if (!sessionId || isStreaming) return;
    setIsStreaming(true);

    const msgId = Date.now();
    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        role: "assistant",
        content: "",
        timestamp: new Date().toLocaleTimeString(),
        streaming: true,
      },
    ]);

    streamAnalysis(
      sessionId,
      (token) => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId ? { ...m, content: m.content + token } : m
          )
        );
      },
      () => {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId ? { ...m, streaming: false } : m
          )
        );
        setIsStreaming(false);
        setAnalysed(true);
      },
      (err) => {
        showError(err);
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msgId
              ? { ...m, content: `Error: ${err}`, streaming: false }
              : m
          )
        );
        setIsStreaming(false);
      }
    );
  }, [sessionId, isStreaming, showError]);

  const sendQuestion = useCallback(
    async (question) => {
      if (!sessionId || isStreaming || !question.trim()) return;
      addMessage("user", question);
      setIsStreaming(true);

      const msgId = Date.now() + 1;
      setMessages((prev) => [
        ...prev,
        {
          id: msgId,
          role: "assistant",
          content: "",
          timestamp: new Date().toLocaleTimeString(),
          streaming: true,
        },
      ]);

      await streamChat(
        sessionId,
        question,
        (token) => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msgId ? { ...m, content: m.content + token } : m
            )
          );
        },
        () => {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msgId ? { ...m, streaming: false } : m
            )
          );
          setIsStreaming(false);
        },
        (err) => {
          showError(err);
          setMessages((prev) =>
            prev.map((m) =>
              m.id === msgId
                ? { ...m, content: `Error: ${err}`, streaming: false }
                : m
            )
          );
          setIsStreaming(false);
        }
      );
    },
    [sessionId, isStreaming, showError, addMessage]
  );

  const clearChat = useCallback(() => {
    setMessages([]);
    setAnalysed(false);
  }, []);

  return {
    messages,
    isStreaming,
    analysed,
    runAnalysis,
    sendQuestion,
    clearChat,
  };
}
