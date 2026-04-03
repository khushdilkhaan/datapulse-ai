import { useState, useCallback } from "react";
import { uploadCSV } from "../services/api";
import { useToast } from "../context/ToastContext";

export function useCSV() {
  const { showError } = useToast();
  const [session, setSession] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);
  const [fileName, setFileName] = useState("");

  const handleUpload = useCallback(
    async (file) => {
      setUploading(true);
      setUploadError(null);
      try {
        const result = await uploadCSV(file);
        setSession(result);
        setFileName(file.name);
        return result;
      } catch (err) {
        const msg = err.response?.data?.error || err.message || "Upload failed";
        setUploadError(msg);
        showError(msg);
        return null;
      } finally {
        setUploading(false);
      }
    },
    [showError]
  );

  const resetSession = useCallback(() => {
    setSession(null);
    setFileName("");
    setUploadError(null);
  }, []);

  return {
    session,
    uploading,
    uploadError,
    fileName,
    handleUpload,
    resetSession,
  };
}
