import { NextRequest, NextResponse } from "next/server";
import { extractWithHuggingFace } from "@/lib/huggingface";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const backendUrl = process.env.BACKEND_URL;
  const hfReceiptModelId = process.env.HF_RECEIPT_MODEL_ID;

  try {
    const formData = await request.formData();
    const docType = (formData.get("document_type") as string) || "invoice";
    const file = formData.get("file") as File | null;

    // ── Priority 1: Proxy to real FastAPI backend if BACKEND_URL is set ──
    if (backendUrl && backendUrl.trim() !== "") {
      const response = await fetch(`${backendUrl}/extract`, {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();
        return NextResponse.json(
          { error: `Backend error: ${response.status} — ${errorText}` },
          { status: response.status }
        );
      }

      const data = await response.json();
      return NextResponse.json(data);
    }

    // ── Priority 2: Use Hugging Face Inference API for receipts or HF model ID ──
    if (file && (docType === "receipt" || hfReceiptModelId)) {
      const modelId = hfReceiptModelId || "xSjx/donut-receipts-final";
      const buffer = Buffer.from(await file.arrayBuffer());
      const mimeType = file.type || "image/jpeg";

      const hfResult = await extractWithHuggingFace(
        buffer,
        mimeType,
        modelId,
        process.env.HF_TOKEN
      );

      if (hfResult.success && hfResult.data) {
        return NextResponse.json(hfResult.data);
      }

      if (hfResult.isUnauthorized) {
        return NextResponse.json(
          { error: hfResult.error },
          { status: 401 }
        );
      }

      if (hfResult.isModelLoading) {
        return NextResponse.json(
          { error: hfResult.error },
          { status: 503 }
        );
      }

      if (hfResult.error) {
        return NextResponse.json(
          { error: `Hugging Face Extraction Error: ${hfResult.error}` },
          { status: 502 }
        );
      }
    }

    // ── Priority 3: Fallback Mock mode (only when not receipt and no HF model set) ──
    await new Promise((r) => setTimeout(r, 1000));
    const { mockExtractionResult } = await import("@/lib/mockData");

    const result = {
      ...mockExtractionResult,
      document_type: docType as "invoice" | "receipt" | "form" | "id_card",
    };

    return NextResponse.json(result);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to process document: ${message}` },
      { status: 500 }
    );
  }
}
