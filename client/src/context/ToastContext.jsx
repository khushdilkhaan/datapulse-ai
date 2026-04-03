import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const ToastContext = createContext(null);
const TOAST_MS = 4000;

export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);

  const showError = useCallback((message) => {
    const text =
      message != null && String(message).trim()
        ? String(message).trim()
        : "Something went wrong";
    setToast({ id: Date.now(), text });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const t = setTimeout(() => setToast(null), TOAST_MS);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <ToastContext.Provider value={{ showError }}>
      {children}
      {toast && (
        <div className="error-toast" role="alert">
          {toast.text}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error("useToast must be used within ToastProvider");
  }
  return ctx;
}
