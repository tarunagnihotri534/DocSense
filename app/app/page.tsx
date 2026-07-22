"use client";

import { useRouter } from "next/navigation";
import UploadZone from "@/components/UploadZone";
import RecentDocsSidebar from "@/components/RecentDocsSidebar";
import { AlertCircle } from "lucide-react";
import { useState } from "react";
import type { DocumentType } from "@/types/extraction";

export default function AppPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  const handleFileComplete = (
    file: File,
    _docType: DocumentType,
    result: unknown
  ) => {
    setError(null);
    const imageUrl = file.type.startsWith("image/")
      ? URL.createObjectURL(file)
      : null;

    try {
      sessionStorage.setItem(
        "extractionResult",
        JSON.stringify({ result, imageUrl })
      );
      router.push("/app/results");
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Unexpected error";
      setError(msg);
    }
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <RecentDocsSidebar />

      <div className="flex-1 overflow-y-auto px-4 py-8">
        <div className="max-w-2xl mx-auto">
          <div className="mb-7">
            <h1 className="text-2xl font-bold text-slate-900 mb-1">
              Extract document data
            </h1>
            <p className="text-slate-500 text-sm">
              Upload invoices, receipts, forms, or ID cards. The AI will pull
              out every field, table, and signature.
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <UploadZone
              onFileComplete={handleFileComplete}
              onAllComplete={() => {}}
            />
          </div>

          {error && (
            <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
              <div>
                <p className="font-semibold">Something went wrong</p>
                <p className="text-red-600 mt-0.5">{error}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
