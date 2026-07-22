import Link from "next/link";
import {
  ScanText,
  UploadCloud,
  Sparkles,
  ClipboardCheck,
  Download,
  Table2,
  Hash,
  PenLine,
  ShieldCheck,
  Receipt,
  FileText,
  CreditCard,
  FileSpreadsheet,
  ArrowRight,
} from "lucide-react";
import MarketingNav from "@/components/MarketingNav";

// ── Small reusable primitives ─────────────────────────────────────────────────

function StepCard({
  number,
  title,
  description,
  icon: Icon,
}: {
  number: string;
  title: string;
  description: string;
  icon: React.ElementType;
}) {
  return (
    <div className="flex gap-5">
      <div className="flex flex-col items-center">
        <div className="w-10 h-10 rounded-full bg-brand-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-md shadow-brand-200">
          {number}
        </div>
        <div className="w-px flex-1 bg-brand-100 mt-2" />
      </div>
      <div className="pb-10">
        <div className="w-9 h-9 rounded-lg bg-brand-50 border border-brand-100 flex items-center justify-center mb-3">
          <Icon className="w-4.5 h-4.5 text-brand-600" />
        </div>
        <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
        <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

function DocTypeCard({
  icon: Icon,
  label,
  description,
  color,
}: {
  icon: React.ElementType;
  label: string;
  description: string;
  color: string;
}) {
  return (
    <div className="group rounded-2xl border border-slate-200 bg-white p-6 hover:border-brand-200 hover:shadow-lg hover:shadow-brand-50 transition-all duration-200">
      <div className={`w-12 h-12 rounded-xl ${color} flex items-center justify-center mb-4`}>
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="font-semibold text-slate-900 mb-1.5">{label}</h3>
      <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
    </div>
  );
}

function FeatureItem({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="flex gap-4">
      <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center shrink-0 mt-0.5">
        <Icon className="w-5 h-5 text-brand-600" />
      </div>
      <div>
        <h3 className="font-semibold text-slate-900 mb-1">{title}</h3>
        <p className="text-sm text-slate-500 leading-relaxed">{description}</p>
      </div>
    </div>
  );
}

// ── Page ─────────────────────────────────────────────────────────────────────

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <MarketingNav />

      {/* ── Hero ── */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-50 via-white to-white pt-24 pb-28 px-4">
        {/* Background decoration */}
        <div className="absolute inset-0 -z-10 pointer-events-none">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[900px] h-[500px] bg-brand-600/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-5xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-brand-50 border border-brand-100 text-brand-700 text-xs font-semibold px-3.5 py-1.5 rounded-full mb-6">
            <Sparkles className="w-3.5 h-3.5" />
            Powered by AI Vision Models
          </div>

          <h1 className="text-5xl sm:text-6xl font-extrabold text-slate-900 leading-[1.08] tracking-tight mb-6 text-balance">
            Turn documents into{" "}
            <span className="gradient-text">structured data</span>
            <br className="hidden sm:block" /> in seconds
          </h1>
          <p className="text-xl text-slate-500 max-w-2xl mx-auto mb-10 leading-relaxed text-balance">
            Upload invoices, receipts, forms, or ID cards. DocSense extracts
            every field, table, and signature with AI — ready to review, edit,
            and export.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/app"
              className="group flex items-center gap-2 px-7 py-3.5 rounded-xl bg-brand-600 text-white font-semibold text-base hover:bg-brand-700 transition-colors shadow-lg shadow-brand-200"
            >
              Try it Free
              <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
            <a
              href="#how-it-works"
              className="px-7 py-3.5 rounded-xl border border-slate-300 text-slate-700 font-semibold text-base hover:border-slate-400 hover:bg-slate-50 transition-colors"
            >
              See How It Works
            </a>
          </div>

          {/* Mock UI Preview */}
          <div className="mt-16 rounded-2xl border border-slate-200 shadow-2xl shadow-slate-200/80 bg-slate-50 overflow-hidden max-w-4xl mx-auto">
            {/* Fake browser chrome */}
            <div className="flex items-center gap-1.5 px-4 py-3 bg-slate-100 border-b border-slate-200">
              <div className="w-3 h-3 rounded-full bg-red-400" />
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <div className="ml-3 flex-1 bg-white rounded-md px-3 py-1 text-xs text-slate-400 font-mono">
                app.docsense.ai
              </div>
            </div>
            {/* Mock app screenshot */}
            <div className="grid grid-cols-[1fr_1.3fr] min-h-[300px] text-left">
              {/* Left — upload panel */}
              <div className="bg-white p-6 border-r border-slate-200 flex flex-col gap-4">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                  Document Type
                </p>
                <div className="flex gap-2 flex-wrap">
                  {["Invoice", "Receipt", "Form", "ID Card"].map((t, i) => (
                    <span
                      key={t}
                      className={`px-3 py-1 rounded-full text-xs font-medium border ${
                        i === 0
                          ? "bg-brand-600 border-brand-600 text-white"
                          : "border-slate-200 text-slate-500"
                      }`}
                    >
                      {t}
                    </span>
                  ))}
                </div>
                <div className="flex-1 rounded-xl border-2 border-dashed border-brand-200 bg-brand-50 flex flex-col items-center justify-center gap-2 py-8">
                  <UploadCloud className="w-8 h-8 text-brand-400" strokeWidth={1.5} />
                  <p className="text-xs font-medium text-brand-600">
                    Drop your file here
                  </p>
                  <p className="text-xs text-slate-400">JPG, PNG, PDF</p>
                </div>
              </div>
              {/* Right — results preview */}
              <div className="bg-slate-50 p-6 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
                    Extracted Fields
                  </span>
                  <span className="text-xs bg-emerald-100 text-emerald-700 font-semibold px-2 py-0.5 rounded-full">
                    ✓ Signature detected
                  </span>
                </div>
                <div className="bg-white rounded-lg border border-slate-200 divide-y divide-slate-100">
                  {[
                    ["Invoice Number", "INV-2024-00847", 98],
                    ["Vendor", "Acme Solutions Ltd.", 97],
                    ["Total", "$12,426.00", 99],
                    ["Due Date", "Aug 15, 2024", 94],
                  ].map(([k, v, conf]) => (
                    <div
                      key={String(k)}
                      className="flex items-center justify-between px-3 py-2"
                    >
                      <span className="text-xs text-slate-500">{String(k)}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-slate-800">
                          {String(v)}
                        </span>
                        <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          {String(conf)}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-auto flex gap-2">
                  <div className="flex-1 py-1.5 rounded-lg bg-brand-600 text-white text-xs font-semibold text-center">
                    Export JSON
                  </div>
                  <div className="flex-1 py-1.5 rounded-lg border border-slate-200 text-slate-600 text-xs font-semibold text-center">
                    Export CSV
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── How it Works ── */}
      <section id="how-it-works" className="py-24 px-4 bg-white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
              How it Works
            </p>
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">
              From upload to export in four steps
            </h2>
          </div>
          <div className="max-w-lg mx-auto">
            <StepCard
              number="1"
              icon={UploadCloud}
              title="Upload your document"
              description="Drag and drop or browse to upload. Supports JPG, PNG, and PDF up to 20 MB. Batch upload multiple files at once."
            />
            <StepCard
              number="2"
              icon={Sparkles}
              title="AI extracts everything"
              description="Our vision model reads the document, identifies fields, tables, totals, and signatures — each with a confidence score."
            />
            <StepCard
              number="3"
              icon={ClipboardCheck}
              title="Review and correct"
              description="Inspect highlighted low-confidence fields. Click any value to correct AI mistakes inline before exporting."
            />
            <StepCard
              number="4"
              icon={Download}
              title="Export your data"
              description="Download structured JSON or CSV, or copy to clipboard. All extractions are saved to your history for later access."
            />
          </div>
        </div>
      </section>

      {/* ── Supported Documents ── */}
      <section
        id="product"
        className="py-24 px-4 bg-gradient-to-b from-slate-50 to-white"
      >
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-14">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
              Supported Documents
            </p>
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">
              Works with documents you use every day
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <DocTypeCard
              icon={FileSpreadsheet}
              label="Invoices"
              description="Vendor info, line items, tax, totals, payment terms, and PO numbers extracted automatically."
              color="bg-blue-50 text-blue-600"
            />
            <DocTypeCard
              icon={Receipt}
              label="Receipts"
              description="Merchant, date, itemized amounts, tips, and totals — from any point-of-sale format."
              color="bg-violet-50 text-violet-600"
            />
            <DocTypeCard
              icon={FileText}
              label="Forms"
              description="Checkboxes, text fields, date fields, and hand-printed values, with signature detection."
              color="bg-emerald-50 text-emerald-600"
            />
            <DocTypeCard
              icon={CreditCard}
              label="ID Cards"
              description="Name, DOB, ID number, expiry, and address extracted from driver's licenses and passports."
              color="bg-amber-50 text-amber-600"
            />
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="py-24 px-4 bg-white">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-brand-600 uppercase tracking-widest mb-3">
              Features
            </p>
            <h2 className="text-4xl font-bold text-slate-900 tracking-tight">
              Everything you need, nothing you don&apos;t
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-12 gap-y-10">
            <FeatureItem
              icon={Table2}
              title="Table Extraction"
              description="Multi-row line-item tables are detected and parsed into clean HTML tables with headers and typed cells."
            />
            <FeatureItem
              icon={Hash}
              title="Key Field Detection"
              description="Every named field in the document is extracted as a key-value pair with an AI confidence percentage."
            />
            <FeatureItem
              icon={ShieldCheck}
              title="Signature Detection"
              description="Detects handwritten signatures with bounding box coordinates overlaid on the document preview."
            />
            <FeatureItem
              icon={Download}
              title="Export to CSV / JSON"
              description="One-click export in the format you need. Copy to clipboard for quick paste into any spreadsheet."
            />
            <FeatureItem
              icon={PenLine}
              title="Inline Editing"
              description="Click any extracted field to correct AI mistakes before export. Changes are tracked and highlighted."
            />
            <FeatureItem
              icon={Sparkles}
              title="Confidence Scoring"
              description="Every field is colour-coded green, yellow, or red based on the model's confidence so you know exactly what to review."
            />
          </div>
        </div>
      </section>

      {/* ── CTA Band ── */}
      <section className="py-20 px-4 bg-brand-600">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-4xl font-bold text-white mb-4 tracking-tight">
            Ready to try it?
          </h2>
          <p className="text-brand-200 text-lg mb-8">
            No credit card required. Free tier processes up to 50 documents per
            month.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-white text-brand-700 font-bold text-base hover:bg-brand-50 transition-colors shadow-lg"
          >
            Get Started Free
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="bg-slate-900 text-slate-400 py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-brand-600 flex items-center justify-center">
              <ScanText className="w-4 h-4 text-white" strokeWidth={2} />
            </div>
            <span className="font-semibold text-white">DocSense</span>
          </div>
          <nav className="flex flex-wrap justify-center gap-6 text-sm">
            <a href="#" className="hover:text-white transition-colors">Privacy</a>
            <a href="#" className="hover:text-white transition-colors">Terms</a>
            <a href="#" className="hover:text-white transition-colors">Contact</a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              GitHub
            </a>
          </nav>
          <p className="text-xs">© {new Date().getFullYear()} DocSense. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}
