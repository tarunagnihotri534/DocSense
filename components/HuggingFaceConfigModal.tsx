"use client";

import { useState } from "react";
import { Sparkles, CheckCircle2, Cpu, ExternalLink, X, Key, Terminal } from "lucide-react";

interface HuggingFaceConfigModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function HuggingFaceConfigModal({ isOpen, onClose }: HuggingFaceConfigModalProps) {
  const [modelId] = useState("xSjx/donut-receipts-final");

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-slate-100 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">Hugging Face Donut Model Active</h2>
            <p className="text-xs text-slate-500">Fine-tuned vision-encoder-decoder for receipts</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">Active Receipt Model</span>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                <CheckCircle2 className="w-3 h-3" /> Connected
              </span>
            </div>

            <div className="flex items-center gap-2 font-mono text-sm font-semibold text-brand-700 bg-white p-2.5 rounded-lg border border-slate-200">
              <Cpu className="w-4 h-4 text-brand-500 shrink-0" />
              <span className="truncate">{modelId}</span>
            </div>

            <a
              href={`https://huggingface.co/${modelId}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs text-brand-600 hover:text-brand-700 font-medium mt-2.5"
            >
              View repository on Hugging Face Hub <ExternalLink className="w-3 h-3" />
            </a>
          </div>

          <div className="bg-amber-50/70 rounded-xl p-4 border border-amber-200 text-xs text-amber-900 space-y-2">
            <div className="flex items-center gap-2 font-bold text-amber-950">
              <Key className="w-4 h-4 text-amber-700" />
              <span>Hugging Face Serverless Token Setup</span>
            </div>
            <p>
              Hugging Face requires a free <strong>User Access Token</strong> for Serverless Inference API calls.
            </p>
            <ol className="list-decimal list-inside space-y-1 text-amber-900">
              <li>Get your free token at <a href="https://huggingface.co/settings/tokens" target="_blank" rel="noreferrer" className="underline font-semibold">huggingface.co/settings/tokens</a></li>
              <li>Open <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold">.env.local</code> in project root</li>
              <li>Set <code className="bg-amber-100 px-1 py-0.5 rounded font-mono font-bold">HF_TOKEN=hf_your_token_here</code></li>
            </ol>
          </div>

          <div className="text-xs text-slate-600 space-y-2 bg-slate-50 rounded-xl p-3.5 border border-slate-200">
            <div className="flex items-center gap-2 font-bold text-slate-900">
              <Terminal className="w-4 h-4 text-slate-700" />
              <span>Alternative: Local Python GPU Backend</span>
            </div>
            <p className="text-slate-600">
              Run offline inference using your local PyTorch GPU/CPU:
            </p>
            <code className="block bg-slate-900 text-slate-100 p-2 rounded font-mono text-[11px]">
              python backend/main.py
            </code>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-brand-600 text-white rounded-lg text-sm font-semibold hover:bg-brand-700 transition-colors"
          >
            Got it
          </button>
        </div>
      </div>
    </div>
  );
}
