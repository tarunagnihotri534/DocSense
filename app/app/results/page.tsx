"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ResultsDisplay from "@/components/ResultsDisplay";
import { ExtractionResult } from "@/types/extraction";
import { ArrowLeft, AlertCircle, FlaskConical } from "lucide-react";
import { mockExtractionResult } from "@/lib/mockData";

function getMockImageUrl(): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000" viewBox="0 0 800 1000">
  <rect width="800" height="1000" fill="#f8fafc"/>
  <rect x="40" y="40" width="720" height="920" rx="8" fill="white" stroke="#e2e8f0" stroke-width="1.5"/>
  <rect x="40" y="40" width="720" height="120" rx="8" fill="#1e40af"/>
  <text x="80" y="115" font-family="sans-serif" font-size="36" font-weight="bold" fill="white">INVOICE</text>
  <text x="600" y="90" font-family="sans-serif" font-size="14" fill="#bfdbfe" text-anchor="middle">Acme Solutions Ltd.</text>
  <text x="600" y="112" font-family="sans-serif" font-size="12" fill="#93c5fd" text-anchor="middle">INV-2024-00847</text>
  <line x1="80" y1="210" x2="720" y2="210" stroke="#e2e8f0" stroke-width="1"/>
  <line x1="80" y1="270" x2="720" y2="270" stroke="#e2e8f0" stroke-width="1"/>
  <line x1="80" y1="330" x2="720" y2="330" stroke="#e2e8f0" stroke-width="1"/>
  <line x1="80" y1="390" x2="720" y2="390" stroke="#e2e8f0" stroke-width="1"/>
  <line x1="80" y1="450" x2="720" y2="450" stroke="#e2e8f0" stroke-width="1"/>
  <rect x="80" y="500" width="640" height="36" fill="#f1f5f9" rx="4"/>
  <text x="100" y="522" font-family="sans-serif" font-size="12" font-weight="600" fill="#475569">DESCRIPTION</text>
  <text x="500" y="522" font-family="sans-serif" font-size="12" font-weight="600" fill="#475569">QTY</text>
  <text x="580" y="522" font-family="sans-serif" font-size="12" font-weight="600" fill="#475569">AMOUNT</text>
  <text x="100" y="556" font-family="sans-serif" font-size="12" fill="#334155">Software License (Annual)</text>
  <text x="100" y="590" font-family="sans-serif" font-size="12" fill="#334155">Implementation Services</text>
  <text x="100" y="624" font-family="sans-serif" font-size="12" fill="#334155">Training Sessions</text>
  <text x="100" y="658" font-family="sans-serif" font-size="12" fill="#334155">Support and Maintenance</text>
  <rect x="480" y="700" width="240" height="100" rx="6" fill="#eff6ff" stroke="#bfdbfe" stroke-width="1"/>
  <text x="500" y="728" font-family="sans-serif" font-size="12" fill="#475569">Subtotal</text>
  <text x="700" y="728" font-family="sans-serif" font-size="12" fill="#334155" text-anchor="end">$11,400.00</text>
  <text x="500" y="752" font-family="sans-serif" font-size="12" fill="#475569">Tax (9%)</text>
  <text x="700" y="752" font-family="sans-serif" font-size="12" fill="#334155" text-anchor="end">$1,026.00</text>
  <line x1="500" y1="762" x2="700" y2="762" stroke="#bfdbfe" stroke-width="1"/>
  <text x="500" y="784" font-family="sans-serif" font-size="13" font-weight="700" fill="#1e40af">Total</text>
  <text x="700" y="784" font-family="sans-serif" font-size="13" font-weight="700" fill="#1e40af" text-anchor="end">$12,426.00</text>
  <text x="80" y="900" font-family="sans-serif" font-size="11" fill="#94a3b8">Authorized Signature</text>
  <line x1="80" y1="920" x2="360" y2="920" stroke="#cbd5e1" stroke-width="1"/>
  <path d="M 440 730 Q 460 710 490 730 Q 520 750 550 720 Q 580 700 610 725 Q 640 745 670 715 Q 685 705 690 720" stroke="#1e293b" stroke-width="2" fill="none" stroke-linecap="round"/>
</svg>`;
  return "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
}

interface StoredData {
  result: ExtractionResult;
  imageUrl: string | null;
}

export default function ResultsPage() {
  const router = useRouter();
  const [data, setData] = useState<StoredData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isMock, setIsMock] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("extractionResult");
    if (stored) {
      try {
        const parsed = JSON.parse(stored) as StoredData;
        setData(parsed);
      } catch {
        setError("Could not parse extraction result.");
      }
    } else {
      setData({ result: mockExtractionResult, imageUrl: getMockImageUrl() });
      setIsMock(true);
    }
  }, []);

  return (
    <div className="px-4 py-8">
      <div className="max-w-5xl mx-auto">
        {/* Sub-header */}
        <div className="flex items-center gap-4 mb-7">
          <button
            onClick={() => router.push("/app")}
            className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            New extraction
          </button>
          {isMock && (
            <span className="inline-flex items-center gap-1.5 bg-amber-100 text-amber-700 text-xs font-semibold px-3 py-1 rounded-full">
              <FlaskConical className="w-3.5 h-3.5" />
              Mock data — navigate here directly to preview
            </span>
          )}
        </div>

        {error ? (
          <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
            <AlertCircle className="w-5 h-5 mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">Failed to load results</p>
              <p className="mt-1 text-red-600">{error}</p>
              <button
                className="mt-3 underline underline-offset-2 hover:no-underline"
                onClick={() => router.push("/app")}
              >
                Go back and try again
              </button>
            </div>
          </div>
        ) : !data ? (
          <div className="flex flex-col gap-6 animate-pulse">
            <div className="h-8 w-48 bg-slate-200 rounded-full" />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-80 bg-slate-200 rounded-xl" />
              <div className="h-80 bg-slate-200 rounded-xl" />
            </div>
            <div className="h-48 bg-slate-200 rounded-xl" />
            <div className="h-32 bg-slate-200 rounded-xl" />
          </div>
        ) : (
          <ResultsDisplay
            result={data.result}
            imageUrl={data.imageUrl ?? getMockImageUrl()}
          />
        )}
      </div>
    </div>
  );
}
