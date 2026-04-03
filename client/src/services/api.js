import axios from "axios";

const api = axios.create({ baseURL: "/api" });

export async function uploadCSV(file) {
  const form = new FormData();
  form.append("csv", file);
  const { data } = await api.post("/upload", form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return data;
}

export function streamAnalysis(sessionId, onToken, onDone, onError) {
  const id = encodeURIComponent(sessionId);
  const es = new EventSource(`/api/analyse?sessionId=${id}`);
  es.onmessage = (e) => {
    try {
      const payload = JSON.parse(e.data);
      if (payload.token) onToken(payload.token);
      if (payload.done) {
        onDone();
        es.close();
      }
      if (payload.error) {
        onError(payload.error);
        es.close();
      }
    } catch (parseErr) {
      onError("Invalid response from server");
      es.close();
    }
  };
  es.onerror = () => {
    onError("Connection lost or session invalid");
    es.close();
  };
  return () => es.close();
}

export async function streamChat(sessionId, question, onToken, onDone, onError) {
  let response;
  try {
    response = await fetch("/api/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ sessionId, question }),
    });
  } catch (e) {
    onError(e.message || "Network error");
    return;
  }

  if (!response.ok) {
    let errMsg = "Request failed";
    try {
      const err = await response.json();
      errMsg = err.error || errMsg;
    } catch {
      errMsg = response.statusText || errMsg;
    }
    onError(errMsg);
    return;
  }

  const reader = response.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      const lines = buffer.split("\n");
      buffer = lines.pop() || "";
      for (const line of lines) {
        if (!line.startsWith("data: ")) continue;
        try {
          const payload = JSON.parse(line.slice(6));
          if (payload.token) onToken(payload.token);
          if (payload.done) onDone();
          if (payload.error) onError(payload.error);
        } catch {
          /* ignore malformed chunk */
        }
      }
    }
  } catch (e) {
    onError(e.message || "Stream read failed");
  }
}

export async function getChatHistory(sessionId) {
  const { data } = await api.get(`/history/${sessionId}`);
  return data.messages;
}

export async function fetchSessions(limit = 50) {
  const { data } = await api.get("/sessions", { params: { limit } });
  return data.sessions;
}
