"use client";

import Link from "next/link";
import { mockHistoryEntries } from "@/lib/mockData";
import { FileSpreadsheet, Receipt, FileText, CreditCard, Clock, CheckCircle2, XCircle, Loader2 } from "lucide-react";
import type { HistoryEntry } from "@/types/extraction";

const DOC_ICONS = {
  invoice: { icon: FileSpreadsheet, color: "text-blue-500 bg-blue-50" },
  receipt: { icon: Receipt, color: "text-violet-500 bg-violet-50" },
  form: { icon: FileText, color: "text-emerald-500 bg-emerald-50" },
  id_card: { icon: CreditCard, color: "text-amber-500 bg-amber-50" },
};

const STATUS_ICONS = {
  completed: <CheckCircle2 className="w-3 h-3 text-emerald-500" />,
  processing: <Loader2 className="w-3 h-3 text-blue-500 animate-spin" />,
  failed: <XCircle className="w-3 h-3 text-red-400" />,
};

function formatRelative(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  const days = Math.floor(diff / 86400000);
  if (days === 0) return "Today";
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}

function DocRow({ entry }: { entry: HistoryEntry }) {
  const { icon: Icon, color } = DOC_ICONS[entry.document_type];
  return (
    <Link
      href={`/app/history`}
      className="group flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-slate-100 transition-colors"
    >
      <div className={`w-8 h-8 rounded-lg ${color} flex items-center justify-center shrink-0`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs font-medium text-slate-800 truncate">{entry.filename}</p>
        <div className="flex items-center gap-1.5 mt-0.5">
          {STATUS_ICONS[entry.status]}
          <span className="text-[11px] text-slate-400">{formatRelative(entry.processed_at)}</span>
        </div>
      </div>
    </Link>
  );
}

export default function RecentDocsSidebar() {
  const recent = mockHistoryEntries.slice(0, 5);

  return (
    <aside className="w-64 shrink-0 hidden lg:flex flex-col gap-1 bg-white border-r border-slate-200 min-h-[calc(100vh-3.5rem)] p-3">
      <div className="flex items-center justify-between px-2 py-2 mb-1">
        <div className="flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Recent
          </span>
        </div>
        <Link
          href="/app/history"
          className="text-xs text-brand-600 hover:underline font-medium"
        >
          View all
        </Link>
      </div>
      {recent.map((e) => (
        <DocRow key={e.id} entry={e} />
      ))}
    </aside>
  );
}
