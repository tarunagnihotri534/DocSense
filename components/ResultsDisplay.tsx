"use client";

import { useState, useRef, useCallback } from "react";
import { ExtractionResult } from "@/types/extraction";
import BoundingBoxOverlay from "@/components/BoundingBoxOverlay";
import {
  CheckCircle2,
  XCircle,
  FileText,
  Table2,
  Hash,
  Download,
  ChevronDown,
  Copy,
  Check,
  Pencil,
} from "lucide-react";

// ── helpers ────────────────────────────────────────────────────────────────

const DOC_TYPE_LABELS: Record<ExtractionResult["document_type"], string> = {
  invoice: "Invoice",
  receipt: "Receipt",
  form: "Form",
  id_card: "ID Card",
};

const CURRENCY = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
});

function confidenceClass(c: number) {
  if (c >= 0.9) return "bg-emerald-50 text-emerald-700 border-emerald-100";
  if (c >= 0.7) return "bg-amber-50 text-amber-700 border-amber-100";
  return "bg-red-50 text-red-600 border-red-100";
}

function ConfidenceBadge({ value }: { value: number }) {
  return (
    <span
      className={`inline-flex items-center text-[10px] font-semibold px-1.5 py-0.5 rounded border ${confidenceClass(value)}`}
      title={`AI confidence: ${(value * 100).toFixed(0)}%`}
    >
      {(value * 100).toFixed(0)}%
    </span>
  );
}

// ── Editable field row ─────────────────────────────────────────────────────

interface FieldRowProps {
  label: string;
  value: string;
  confidence: number;
  onChange: (newVal: string) => void;
}

function FieldRow({ label, value, confidence, onChange }: FieldRowProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(value);
  const [edited, setEdited] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const commit = useCallback(() => {
    setEditing(false);
    if (draft !== value) {
      onChange(draft);
      setEdited(true);
    }
  }, [draft, value, onChange]);

  const startEdit = () => {
    setDraft(value);
    setEditing(true);
    setTimeout(() => inputRef.current?.select(), 0);
  };

  return (
    <div className="flex items-center justify-between gap-4 py-2.5 first:pt-0 last:pb-0 group">
      <dt className="text-sm text-slate-500 shrink-0 min-w-[130px]">{label}</dt>

      <dd className="flex items-center gap-2 justify-end flex-1">
        {editing ? (
          <input
            ref={inputRef}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onBlur={commit}
            onKeyDown={(e) => {
              if (e.key === "Enter") commit();
              if (e.key === "Escape") {
                setDraft(value);
                setEditing(false);
              }
            }}
            className="text-sm font-medium text-slate-800 bg-brand-50 border border-brand-300 rounded px-2 py-0.5 w-full max-w-[200px] focus:outline-none focus:ring-2 focus:ring-brand-500/30"
            autoFocus
          />
        ) : (
          <span
            className={`text-sm font-medium text-right break-words max-w-[200px] cursor-text
              ${edited ? "text-brand-700 underline decoration-dotted underline-offset-2" : "text-slate-800"}`}
          >
            {value}
          </span>
        )}

        <ConfidenceBadge value={confidence} />

        {!editing && (
          <button
            onClick={startEdit}
            className="opacity-0 group-hover:opacity-100 p-0.5 rounded text-slate-300 hover:text-slate-600 transition-all"
            aria-label={`Edit ${label}`}
          >
            <Pencil className="w-3 h-3" />
          </button>
        )}
      </dd>
    </div>
  );
}

// ── Export dropdown ────────────────────────────────────────────────────────

function ExportButton({ result }: { result: ExtractionResult }) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const toExportObj = () => ({
    document_type: result.document_type,
    key_fields: Object.fromEntries(
      Object.entries(result.key_fields).map(([k, v]) => [k, v.value])
    ),
    tables: result.tables,
    totals: result.totals,
    signature: result.signature,
  });

  const downloadJSON = () => {
    const blob = new Blob([JSON.stringify(toExportObj(), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `docsense_${result.document_type}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  const downloadCSV = () => {
    const rows = [
      ["Field", "Value"],
      ...Object.entries(result.key_fields).map(([k, v]) => [k, v.value]),
      [],
      ["Subtotal", String(result.totals.subtotal)],
      ["Tax", String(result.totals.tax)],
      ["Total", String(result.totals.total)],
    ];
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `docsense_${result.document_type}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    setOpen(false);
  };

  const copyClipboard = async () => {
    await navigator.clipboard.writeText(JSON.stringify(toExportObj(), null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    setOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-1.5 px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm"
      >
        <Download className="w-4 h-4" />
        Export
        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg py-1.5 z-20 animate-fade-in">
          <button
            onClick={downloadJSON}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <FileText className="w-4 h-4 text-slate-400" /> Export as JSON
          </button>
          <button
            onClick={downloadCSV}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            <Table2 className="w-4 h-4 text-slate-400" /> Export as CSV
          </button>
          <div className="border-t border-slate-100 my-1" />
          <button
            onClick={copyClipboard}
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4 text-emerald-500" /> Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4 text-slate-400" /> Copy to Clipboard
              </>
            )}
          </button>
        </div>
      )}
    </div>
  );
}

// ── Main component ─────────────────────────────────────────────────────────

interface ResultsDisplayProps {
  result: ExtractionResult;
  imageUrl: string;
}

export default function ResultsDisplay({ result, imageUrl }: ResultsDisplayProps) {
  const [fields, setFields] = useState(result.key_fields);

  const updateField = (key: string, newValue: string) => {
    setFields((prev) => ({
      ...prev,
      [key]: { ...prev[key], value: newValue },
    }));
  };

  const { document_type, tables, totals, signature } = result;

  const editedResult: ExtractionResult = { ...result, key_fields: fields };

  return (
    <div className="flex flex-col gap-6">
      {/* ── Header bar ── */}
      <div className="flex flex-wrap items-center gap-3">
        <span className="inline-flex items-center gap-1.5 bg-brand-100 text-brand-700 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wide">
          <FileText className="w-3.5 h-3.5" />
          {DOC_TYPE_LABELS[document_type]}
        </span>

        {signature.present ? (
          <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-700 text-xs font-semibold px-3 py-1 rounded-full">
            <CheckCircle2 className="w-3.5 h-3.5" />
            Signature detected · {(signature.confidence * 100).toFixed(0)}%
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-500 text-xs font-semibold px-3 py-1 rounded-full">
            <XCircle className="w-3.5 h-3.5" />
            No signature
          </span>
        )}

        <div className="ml-auto">
          <ExportButton result={editedResult} />
        </div>
      </div>

      {/* ── Two-column layout: image | fields ── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document image with bounding box */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">
            Document Preview
          </p>
          <BoundingBoxOverlay
            imageUrl={imageUrl}
            bbox={signature.bbox}
            present={signature.present}
            confidence={signature.confidence}
          />
        </div>

        {/* Key fields */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Hash className="w-4 h-4 text-slate-400" />
              <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                Key Fields
              </p>
            </div>
            <p className="text-xs text-slate-400 italic">Click a value to edit</p>
          </div>

          <dl className="divide-y divide-slate-100">
            {Object.entries(fields).map(([label, { value, confidence }]) => (
              <FieldRow
                key={label}
                label={label}
                value={value}
                confidence={confidence}
                onChange={(newVal) => updateField(label, newVal)}
              />
            ))}
          </dl>

          {/* Confidence legend */}
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-3 flex-wrap">
            <span className="text-xs text-slate-400 font-medium">Confidence:</span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${confidenceClass(0.95)}`}>
              ≥90% High
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${confidenceClass(0.8)}`}>
              70–90% Medium
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded border ${confidenceClass(0.5)}`}>
              &lt;70% Low
            </span>
          </div>
        </div>
      </div>

      {/* ── Tables ── */}
      {tables.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm overflow-hidden">
          <div className="flex items-center gap-2 mb-4">
            <Table2 className="w-4 h-4 text-slate-400" />
            <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Line Items
            </p>
          </div>
          <div className="flex flex-col gap-8">
            {tables.map((table, ti) => (
              <div key={ti} className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="bg-slate-50">
                      {table.headers.map((h) => (
                        <th
                          key={h}
                          className="text-left px-3 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide border-b border-slate-200"
                        >
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {table.rows.map((row, ri) => (
                      <tr
                        key={ri}
                        className="border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors"
                      >
                        {row.map((cell, ci) => (
                          <td key={ci} className="px-3 py-2.5 text-slate-700 whitespace-nowrap">
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Totals summary card ── */}
      <div className="rounded-xl border border-brand-100 bg-gradient-to-br from-brand-50 to-slate-50 p-5 shadow-sm">
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
          Summary
        </p>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-sm text-slate-600">
            <span>Subtotal</span>
            <span className="font-medium text-slate-800">
              {CURRENCY.format(totals.subtotal)}
            </span>
          </div>
          <div className="flex justify-between text-sm text-slate-600">
            <span>Tax</span>
            <span className="font-medium text-slate-800">
              {CURRENCY.format(totals.tax)}
            </span>
          </div>
          <div className="mt-2 pt-3 border-t border-brand-200 flex justify-between">
            <span className="font-semibold text-slate-800">Total</span>
            <span className="font-bold text-brand-700 text-lg">
              {CURRENCY.format(totals.total)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
