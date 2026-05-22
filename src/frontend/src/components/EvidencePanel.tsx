import {
  ChevronDown,
  ChevronUp,
  Cpu,
  Eye,
  File,
  FileImage,
  FileText,
  FileVideo,
  Upload,
  X,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { useCaseContext } from "../context/CaseContext";
import type { EvidenceFile } from "../types";

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileIcon(mimeType: string) {
  if (mimeType.startsWith("image/"))
    return <FileImage className="w-4 h-4" style={{ color: "#00e5ff" }} />;
  if (mimeType.startsWith("video/"))
    return <FileVideo className="w-4 h-4" style={{ color: "#f0b400" }} />;
  if (mimeType === "application/pdf")
    return <FileText className="w-4 h-4" style={{ color: "#ff3b6b" }} />;
  return <File className="w-4 h-4" style={{ color: "#6a8099" }} />;
}

function EvidenceItem({
  file,
  onPreview,
}: { file: EvidenceFile; onPreview: (f: EvidenceFile) => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex items-center gap-2 px-3 py-2 rounded cursor-pointer group transition-smooth hover:bg-[rgba(0,229,255,0.05)]"
      style={{ border: "1px solid rgba(255,255,255,0.05)" }}
    >
      <div className="shrink-0">{getFileIcon(file.type)}</div>
      <div className="flex-1 min-w-0">
        <p
          className="font-ev-mono text-[11px] truncate"
          style={{ color: "#e8edf5" }}
        >
          {file.name}
        </p>
        <p className="font-ev-mono text-[10px]" style={{ color: "#6a8099" }}>
          {formatBytes(file.size)} ·{" "}
          {file.uploadedAt.toLocaleTimeString([], {
            hour: "2-digit",
            minute: "2-digit",
          })}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onPreview(file)}
        className="opacity-0 group-hover:opacity-100 p-1 rounded transition-smooth hover:bg-[rgba(0,229,255,0.1)]"
        aria-label="Preview file"
      >
        <Eye className="w-3.5 h-3.5" style={{ color: "#00e5ff" }} />
      </button>
    </motion.div>
  );
}

export function EvidencePanel() {
  const { activeCase, dispatch, runAnalysis } = useCaseContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [previewing, setPreviewing] = useState<EvidenceFile | null>(null);
  const [collapsed, setCollapsed] = useState(false);

  const addFiles = useCallback(
    (files: FileList | File[]) => {
      if (!activeCase) return;
      const fileArray = Array.from(files);
      const evidenceFiles: EvidenceFile[] = fileArray.map((f) => ({
        id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
        name: f.name,
        size: f.size,
        type: f.type,
        uploadedAt: new Date(),
        file: f,
        preview: f.type.startsWith("image/")
          ? URL.createObjectURL(f)
          : undefined,
      }));
      dispatch({
        type: "ADD_EVIDENCE",
        caseId: activeCase.id,
        files: evidenceFiles,
      });
    },
    [activeCase, dispatch],
  );

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      addFiles(e.dataTransfer.files);
    },
    [addFiles],
  );

  if (!activeCase) return null;

  return (
    <div
      className="mx-4 mb-4 rounded-lg overflow-hidden"
      style={{
        background: "rgba(12,20,32,0.6)",
        border: "1px solid rgba(0,229,255,0.15)",
      }}
    >
      <button
        type="button"
        className="w-full flex items-center justify-between px-4 py-3 cursor-pointer"
        style={{ borderBottom: "1px solid rgba(0,229,255,0.1)" }}
        onClick={() => setCollapsed((v) => !v)}
        aria-expanded={!collapsed}
        aria-label="Toggle evidence upload panel"
      >
        <div className="flex items-center gap-2">
          <Upload className="w-4 h-4" style={{ color: "#00e5ff" }} />
          <span
            className="font-ev-heading tracking-widest text-[13px]"
            style={{ color: "#e8edf5" }}
          >
            EVIDENCE UPLOAD
          </span>
          {activeCase.evidence.length > 0 && (
            <span
              className="font-ev-mono text-[10px] px-1.5 py-0.5 rounded"
              style={{
                background: "rgba(0,229,255,0.12)",
                color: "#00e5ff",
                border: "1px solid rgba(0,229,255,0.25)",
              }}
            >
              {activeCase.evidence.length}
            </span>
          )}
        </div>
        {collapsed ? (
          <ChevronDown className="w-4 h-4" style={{ color: "#6a8099" }} />
        ) : (
          <ChevronUp className="w-4 h-4" style={{ color: "#6a8099" }} />
        )}
      </button>
      <AnimatePresence>
        {!collapsed && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.2 }}
            style={{ overflow: "hidden" }}
          >
            <div className="p-4 space-y-3">
              <button
                type="button"
                data-ocid="evidence.dropzone"
                className={`upload-zone ${dragging ? "drag-over" : ""}`}
                tabIndex={0}
                aria-label="Upload evidence files"
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragging(true);
                }}
                onDragLeave={() => setDragging(false)}
                onDrop={onDrop}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    inputRef.current?.click();
                  }
                }}
              >
                <input
                  ref={inputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*,application/pdf"
                  className="hidden"
                  onChange={(e) => e.target.files && addFiles(e.target.files)}
                />
                <Upload
                  className="w-6 h-6 mx-auto mb-2"
                  style={{ color: dragging ? "#00e5ff" : "#6a8099" }}
                />
                <p
                  className="font-ev-mono text-[11px]"
                  style={{ color: dragging ? "#00e5ff" : "#6a8099" }}
                >
                  {dragging ? "DROP TO UPLOAD" : "DRAG FILES OR CLICK"}
                </p>
                <p
                  className="font-ev-mono text-[10px] mt-1"
                  style={{ color: "#6a8099" }}
                >
                  JPG · PNG · PDF · MP4
                </p>
              </button>
              {activeCase.evidence.length > 0 && (
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {activeCase.evidence.map((f) => (
                    <EvidenceItem
                      key={f.id}
                      file={f}
                      onPreview={setPreviewing}
                    />
                  ))}
                </div>
              )}
              <motion.button
                type="button"
                data-ocid="evidence.run_analysis_button"
                onClick={() => runAnalysis(activeCase.id)}
                disabled={activeCase.isAnalyzing}
                className="w-full py-3 rounded font-ev-heading tracking-widest text-sm relative overflow-hidden"
                style={{
                  background: activeCase.isAnalyzing
                    ? "rgba(0,229,255,0.05)"
                    : "rgba(0,229,255,0.12)",
                  border: "1px solid rgba(0,229,255,0.4)",
                  color: "#00e5ff",
                  boxShadow: activeCase.isAnalyzing
                    ? "none"
                    : "0 0 20px rgba(0,229,255,0.2)",
                }}
                whileHover={
                  !activeCase.isAnalyzing
                    ? { boxShadow: "0 0 30px rgba(0,229,255,0.4)" }
                    : {}
                }
                whileTap={!activeCase.isAnalyzing ? { scale: 0.98 } : {}}
              >
                <div className="flex items-center justify-center gap-2">
                  <Cpu className="w-4 h-4" />
                  <span>
                    {activeCase.isAnalyzing
                      ? "ANALYZING..."
                      : "RUN AI ANALYSIS"}
                  </span>
                </div>
                {activeCase.isAnalyzing && (
                  <motion.div
                    className="absolute bottom-0 left-0 h-0.5 bg-[#00e5ff]"
                    style={{ boxShadow: "0 0 8px #00e5ff" }}
                    initial={{ width: "0%" }}
                    animate={{ width: `${activeCase.analysisProgress}%` }}
                    transition={{ duration: 0.4 }}
                  />
                )}
              </motion.button>
              <AnimatePresence>
                {activeCase.isAnalyzing && (
                  <motion.p
                    key={activeCase.analysisStatus}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="font-ev-mono text-[10px] text-center"
                    style={{ color: "#00e5ff" }}
                  >
                    {activeCase.analysisStatus}
                  </motion.p>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      <AnimatePresence>
        {previewing && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-8"
            style={{ background: "rgba(3,5,8,0.92)" }}
            onClick={() => setPreviewing(null)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="relative max-w-3xl w-full rounded-lg p-4"
              style={{
                background: "#0c1420",
                border: "1px solid rgba(0,229,255,0.3)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-3">
                <span
                  className="font-ev-mono text-sm"
                  style={{ color: "#e8edf5" }}
                >
                  {previewing.name}
                </span>
                <button
                  type="button"
                  data-ocid="evidence.preview_close_button"
                  onClick={() => setPreviewing(null)}
                  className="p-1 rounded hover:bg-[rgba(255,255,255,0.08)]"
                >
                  <X className="w-5 h-5" style={{ color: "#6a8099" }} />
                </button>
              </div>
              {previewing.preview ? (
                <img
                  src={previewing.preview}
                  alt={previewing.name}
                  className="w-full max-h-96 object-contain rounded"
                />
              ) : (
                <div
                  className="h-48 flex items-center justify-center rounded"
                  style={{ background: "rgba(0,229,255,0.05)" }}
                >
                  <div className="text-center">
                    {getFileIcon(previewing.type)}
                    <p
                      className="font-ev-mono text-xs mt-2"
                      style={{ color: "#6a8099" }}
                    >
                      Preview not available
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
