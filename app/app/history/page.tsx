import type { Metadata } from "next";
import Link from "next/link";
import { mockHistoryEntries } from "@/lib/mockData";
import type { HistoryEntry } from "@/types/extraction";
import {
  FileSpreadsheet,
  Receipt,
  FileText,
  CreditCard,
  CheckCircle2,
  XCircle,
  Loader2,
  ExternalLink,
} from "lucide-react";

export const metadata: Metadata = { title: "History — DocSense" };

const DOC_TYPE_META = {
  invoice: { label: "Invoice", icon: FileSpreadsheet, color: "bg-blue-50 text-blue-600" },
  receipt: { label: "Receipt", icon: Receipt, color: "bg-violet-50 text-violet-600" },
  form: { label: "Form", icon: FileText, color: "bg-emerald-50 text-emerald-600" },
  id_card: { label: "ID Card", icon: CreditCard, color: "bg-amber-50 text-amber-600" },
};

function StatusBadge({ status }: { status: HistoryEntry["status"] }) {
  if (status === "completed")
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-100 px-2.5 py-0.5 rounded-full">
        <CheckCircle2 className="w-3 h-3" /> Completed
      </span>
    );
  if (status === "processing")
    return (
      <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-700 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
        <Loader2 className="w-3 h-3 animate-spin" /> Processing
      </span>
    );
  return (
    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 bg-red-50 border border-red-100 px-2.5 py-0.5 rounded-full">
      <XCircle className="w-3 h-3" /> Failed
    </span>
  );
}

function formatDate(iso: string) {
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function HistoryPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Extraction History</h1>
          <p className="text-slate-500 text-sm mt-1">
            All previously processed documents — click View to load results.
          </p>
        </div>
        <Link
          href="/app"
          className="px-4 py-2 rounded-lg bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition-colors shadow-sm"
        >
          + New Extraction
        </Link>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {/* Mobile card list */}
        <div className="sm:hidden divide-y divide-slate-100">
          {mockHistoryEntries.map((entry) => {
            const { label, icon: Icon, color } = DOC_TYPE_META[entry.document_type];
            return (
              <div key={entry.id} className="px-4 py-4 flex items-start gap-3">
                <div className={`w-9 h-9 rounded-lg ${color} flex items-center justify-center shrink-0 mt-0.5`}>
                  <Icon className="w-4.5 h-4.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-800 truncate">{entry.filename}</p>
                  <div className="flex items-center gap-2 mt-1 flex-wrap">
                    <span className="text-xs text-slate-400">{label}</span>
                    <span className="text-slate-300">·</span>
                    <span className="text-xs text-slate-400">{formatDate(entry.processed_at)}</span>
                  </div>
                  <div className="mt-2">
                    <StatusBadge status={entry.status} />
                  </div>
                </div>
                {entry.status === "completed" && (
                  <Link
                    href="/app/results"
                    className="text-brand-600 hover:text-brand-800 p-1 rounded"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                )}
              </div>
            );
          })}
        </div>

        {/* Desktop table */}
        <table className="hidden sm:table w-full text-sm border-collapse">
          <thead>
            <tr className="bg-slate-50 border-b border-slate-200">
              <th className="text-left px-5 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                File
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Type
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Date
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Pages
              </th>
              <th className="text-left px-4 py-3.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">
                Status
              </th>
              <th className="px-4 py-3.5" />
            </tr>
          </thead>
          <tbody>
            {mockHistoryEntries.map((entry, i) => {
              const { label, icon: Icon, color } = DOC_TYPE_META[entry.document_type];
              return (
                <tr
                  key={entry.id}
                  className={`border-b border-slate-100 last:border-0 hover:bg-slate-50/60 transition-colors ${i % 2 === 0 ? "" : "bg-slate-50/30"}`}
                >
                  <td className="px-5 py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center shrink-0`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className="font-medium text-slate-800 truncate max-w-[220px]">
                        {entry.filename}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">{label}</td>
                  <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                    {formatDate(entry.processed_at)}
                  </td>
                  <td className="px-4 py-3.5 text-slate-500">{entry.page_count}</td>
                  <td className="px-4 py-3.5">
                    <StatusBadge status={entry.status} />
                  </td>
                  <td className="px-4 py-3.5 text-right">
                    {entry.status === "completed" && (
                      <Link
                        href="/app/results"
                        className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-800 transition-colors"
                      >
                        View <ExternalLink className="w-3 h-3" />
                      </Link>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
