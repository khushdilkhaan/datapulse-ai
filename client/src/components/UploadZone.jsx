import { useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { motion, AnimatePresence } from "framer-motion";
import { Upload, FileText, Loader2, AlertCircle } from "lucide-react";

export default function UploadZone({ onUpload, uploading, error, fileName }) {
  const onDrop = useCallback((accepted) => {
    if (accepted[0]) onUpload(accepted[0]);
  }, [onUpload]);

  const { getRootProps, getInputProps, isDragActive } =
    useDropzone({ onDrop, accept: { "text/csv": [".csv"] }, multiple: false });

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, ease: "easeOut" }}
      className="w-full max-w-2xl mx-auto"
    >
      <div
        {...getRootProps()}
        className={`upload-zone p-12 text-center transition-all
          ${isDragActive ? "active" : ""}
          ${uploading ? "pointer-events-none opacity-70" : ""}`}
      >
        <input {...getInputProps()} />

        <AnimatePresence mode="wait">
          {uploading ? (
            <motion.div key="loading"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className="flex flex-col items-center gap-4"
            >
              <Loader2 size={48} className="animate-spin text-primary" style={{ color: "var(--primary)" }} />
              <p style={{ color: "var(--text-2)" }}>Parsing your CSV file...</p>
              <div className="w-48 h-1 rounded-full overflow-hidden" style={{ background: "var(--bg-800)" }}>
                <motion.div
                  className="h-full rounded-full"
                  style={{ background: "var(--primary)" }}
                  animate={{ width: ["0%", "100%"] }}
                  transition={{ duration: 2, ease: "easeInOut", repeat: Infinity }}
                />
              </div>
            </motion.div>
          ) : fileName ? (
            <motion.div key="done"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center gap-3"
            >
              <div className="w-16 h-16 rounded-full flex items-center justify-center"
                style={{ background: "rgba(16,185,129,0.15)", border: "2px solid #10B981" }}>
                <FileText size={28} style={{ color: "#10B981" }} />
              </div>
              <p className="font-medium" style={{ color: "var(--text-1)" }}>{fileName}</p>
              <p style={{ color: "var(--text-2)", fontSize: "0.85rem" }}>
                Drop another CSV to replace
              </p>
            </motion.div>
          ) : (
            <motion.div key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center gap-4"
            >
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                className="w-20 h-20 rounded-2xl flex items-center justify-center"
                style={{ background: "rgba(99,102,241,0.12)", border: "1px solid rgba(99,102,241,0.3)" }}
              >
                <Upload size={36} style={{ color: "var(--primary)" }} />
              </motion.div>
              <div>
                <p className="text-xl font-semibold mb-1" style={{ color: "var(--text-1)" }}>
                  {isDragActive ? "Drop it here" : "Drop your CSV file"}
                </p>
                <p style={{ color: "var(--text-2)", fontSize: "0.9rem" }}>
                  or click to browse — any CSV up to 20MB
                </p>
              </div>
              <div className="flex gap-3 flex-wrap justify-center">
                {["Sales data","Customer lists","Analytics exports","Any spreadsheet"].map(t => (
                  <span key={t} className="px-3 py-1 rounded-full text-xs"
                    style={{ background: "rgba(255,255,255,0.05)", border: "1px solid var(--border)", color: "var(--text-2)" }}>
                    {t}
                  </span>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center gap-2 justify-center"
            style={{ color: "#EF4444" }}
          >
            <AlertCircle size={16} />
            <span style={{ fontSize: "0.85rem" }}>{error}</span>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}