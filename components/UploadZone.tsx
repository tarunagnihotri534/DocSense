"use client";

import { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import {
  UploadCloud,
  FileText,
  X,
  AlertCircle,
  CheckCircle2,
  Loader2,
  XCircle,
  FilePlus,
} from "lucide-react";
import { DocumentType } from "@/types/extraction";

export type { DocumentType };

const DOC_TYPES: { value: DocumentType; label: string }[] = [
  { value: "invoice", label: "Invoice" },
  { value: "receipt", label: "Receipt" },
  { value: "form", label: "Form" },
  { value: "id_card", label: "ID Card" },
];

const MAX_SIZE_BYTES = 20 * 1024 * 1024; // 20 MB

type FileStatus = "pending" | "uploading" | "done" | "error";

interface QueuedFile {
  id: string;
  file: File;
  preview: string | null;
  status: FileStatus;
  errorMsg?: string;
  progress: number; // 0-100
}

interface UploadZoneProps {
  /** Called for each file when it completes successfully */
  onFileComplete: (file: File, docType: DocumentType, resultJson: unknown) => void;
  /** Called once all files in the queue finish */
  onAllComplete?: () => void;
}

let _idCounter = 0;
function uid() {
  return `qf-${Date.now()}-${++_idCounter}`;
}

export default function UploadZone({ onFileComplete, onAllComplete }: UploadZoneProps) {
  const [queue, setQueue] = useState<QueuedFile[]>([]);
  const [docType, setDocType] = useState<DocumentType>("invoice");
  const [isProcessing, setIsProcessing] = useState(false);
  const [dropErrors, setDropErrors] = useState<string[]>([]);

  const setFileState = (id: string, patch: Partial<QueuedFile>) =>
    setQueue((q) => q.map((f) => (f.id === id ? { ...f, ...patch } : f)));

  const onDrop = useCallback((accepted: File[], rejected: FileRejection[]) => {
    setDropErrors([]);

    if (rejected.length > 0) {
      const msgs = rejected.map((r) => {
        const name = r.file.name;
        const reason = r.errors
          .map((e) =>
            e.code === "file-too-large"
              ? `${name}: file exceeds 20 MB`
              : e.code === "file-invalid-type"
              ? `${name}: unsupported format (JPG, PNG, or PDF only)`
              : `${name}: ${e.message}`
          )
          .join(", ");
        return reason;
      });
      setDropErrors(msgs);
    }

    if (accepted.length === 0) return;

    const newItems: QueuedFile[] = accepted.map((file) => ({
      id: uid(),
      file,
      preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : null,
      status: "pending",
      progress: 0,
    }));
    setQueue((q) => [...q, ...newItems]);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/jpeg": [".jpg", ".jpeg"],
      "image/png": [".png"],
      "application/pdf": [".pdf"],
    },
    maxFiles: 10,
    maxSize: MAX_SIZE_BYTES,
    disabled: isProcessing,
  });

  const removeFile = (id: string) => {
    setQueue((q) => {
      const item = q.find((f) => f.id === id);
      if (item?.preview) URL.revokeObjectURL(item.preview);
      return q.filter((f) => f.id !== id);
    });
  };

  const processQueue = async () => {
    const pending = queue.filter((f) => f.status === "pending");
    if (pending.length === 0) return;

    setIsProcessing(true);

    for (const item of pending) {
      setFileState(item.id, { status: "uploading", progress: 10 });

      try {
        const formData = new FormData();
        formData.append("file", item.file);
        formData.append("document_type", docType);

        // Simulate progress via polling (no real streaming from fetch)
        const progressTimer = setInterval(() => {
          setFileState(item.id, { progress: Math.min(item.progress + 20, 80) });
        }, 300);

        const res = await fetch("/api/extract", { method: "POST", body: formData });
        clearInterval(progressTimer);

        if (!res.ok) {
          const body = await res.json().catch(() => ({ error: res.statusText }));
          throw new Error(body.error ?? `HTTP ${res.status}`);
        }

        const result = await res.json();
        setFileState(item.id, { status: "done", progress: 100 });
        onFileComplete(item.file, docType, result);
      } catch (err) {
        const msg = err instanceof Error ? err.message : "Processing failed";
        setFileState(item.id, { status: "error", errorMsg: msg, progress: 0 });
      }
    }

    setIsProcessing(false);
    onAllComplete?.();
  };

  const pendingCount = queue.filter((f) => f.status === "pending").length;
  const hasQueue = queue.length > 0;

  return (
    <div className="flex flex-col gap-5">
      {/* Document type selector */}
      <div>
        <p className="text-sm font-medium text-slate-600 mb-2">Document Type</p>
        <div className="flex flex-wrap gap-2">
          {DOC_TYPES.map((t) => (
            <button
              key={t.value}
              type="button"
              onClick={() => setDocType(t.value)}
              disabled={isProcessing}
              className={`px-4 py-1.5 rounded-full text-sm font-medium border transition-colors
                ${docType === t.value
                  ? "bg-brand-600 border-brand-600 text-white"
                  : "bg-white border-slate-300 text-slate-600 hover:border-brand-400 hover:text-brand-600"
                } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={`relative flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed p-8 cursor-pointer transition-colors
          ${isDragActive
            ? "border-brand-500 bg-brand-50"
            : "border-slate-300 bg-slate-50 hover:border-brand-400 hover:bg-brand-50/40"
          } ${isProcessing ? "opacity-50 pointer-events-none" : ""}`}
      >
        <input {...getInputProps()} />
        <UploadCloud
          className={`w-9 h-9 ${isDragActive ? "text-brand-500" : "text-slate-400"}`}
          strokeWidth={1.5}
        />
        <div className="text-center">
          <p className="text-slate-700 font-medium">
            {isDragActive ? "Drop files here" : "Drag & drop files here"}
          </p>
          <p className="text-slate-500 text-sm mt-1">
            or{" "}
            <span className="text-brand-600 font-medium underline underline-offset-2">
              browse to upload
            </span>
          </p>
          <p className="text-slate-400 text-xs mt-1.5">
            JPG, PNG, or PDF · max 20 MB · up to 10 files
          </p>
        </div>
      </div>

      {/* Validation errors */}
      {dropErrors.length > 0 && (
        <div className="flex flex-col gap-2">
          {dropErrors.map((msg, i) => (
            <div
              key={i}
              className="flex items-start gap-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg px-4 py-2.5"
            >
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              {msg}
            </div>
          ))}
        </div>
      )}

      {/* File queue */}
      {hasQueue && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Queue ({queue.length})
            </p>
            {!isProcessing && pendingCount > 0 && (
              <button
                onClick={() => setQueue([])}
                className="text-xs text-slate-400 hover:text-slate-600 transition-colors"
              >
                Clear all
              </button>
            )}
          </div>

          <div className="flex flex-col gap-2 max-h-64 overflow-y-auto pr-1">
            {queue.map((item) => (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-lg border border-slate-200 bg-white px-3 py-2.5"
              >
                {/* Thumbnail / icon */}
                {item.preview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={item.preview}
                    alt=""
                    className="w-9 h-9 rounded object-cover shrink-0 border border-slate-100"
                  />
                ) : (
                  <div className="w-9 h-9 rounded bg-slate-100 flex items-center justify-center shrink-0">
                    <FileText className="w-4 h-4 text-slate-400" />
                  </div>
                )}

                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-800 truncate">{item.file.name}</p>
                  <p className="text-[11px] text-slate-400">
                    {(item.file.size / 1024).toFixed(0)} KB
                  </p>

                  {/* Progress bar */}
                  {item.status === "uploading" && (
                    <div className="mt-1.5 h-1 w-full bg-slate-100 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-brand-500 rounded-full transition-all duration-300"
                        style={{ width: `${item.progress}%` }}
                      />
                    </div>
                  )}
                  {item.status === "error" && (
                    <p className="text-[11px] text-red-500 mt-0.5">{item.errorMsg}</p>
                  )}
                </div>

                {/* Status icon */}
                <div className="shrink-0">
                  {item.status === "pending" && (
                    <button
                      onClick={() => removeFile(item.id)}
                      disabled={isProcessing}
                      className="p-1 rounded-full text-slate-300 hover:text-slate-500 hover:bg-slate-100 transition-colors"
                      aria-label="Remove"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {item.status === "uploading" && (
                    <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />
                  )}
                  {item.status === "done" && (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                  )}
                  {item.status === "error" && (
                    <XCircle className="w-4 h-4 text-red-400" />
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => {
            const el = document.querySelector("input[type=file]");
            (el as HTMLInputElement)?.click();
          }}
          disabled={isProcessing}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-slate-300 text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors disabled:opacity-50"
        >
          <FilePlus className="w-4 h-4" />
          Add Files
        </button>

        <button
          type="button"
          onClick={processQueue}
          disabled={pendingCount === 0 || isProcessing}
          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-6 rounded-lg bg-brand-600 text-white font-semibold text-sm hover:bg-brand-700 active:bg-brand-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <>
              <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
              Processing {queue.filter((f) => f.status === "uploading").length} file…
            </>
          ) : (
            <>
              Extract Data
              {pendingCount > 0 && (
                <span className="bg-white/20 text-white text-xs font-bold px-1.5 py-0.5 rounded-full">
                  {pendingCount}
                </span>
              )}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
