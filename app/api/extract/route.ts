import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  const backendUrl = process.env.BACKEND_URL;

  // ── Mock mode: no backend configured ──
  if (!backendUrl) {
    // Simulate a short network delay so the loading state is visible
    await new Promise((r) => setTimeout(r, 1500));

    const { mockExtractionResult } = await import("@/lib/mockData");
    return NextResponse.json(mockExtractionResult);
  }

  // ── Proxy to real FastAPI backend ──
  try {
    const formData = await request.formData();

    const response = await fetch(`${backendUrl}/extract`, {
      method: "POST",
      body: formData,
      // Don't set Content-Type — fetch sets it automatically with the correct boundary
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
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json(
      { error: `Failed to reach backend: ${message}` },
      { status: 502 }
    );
  }
}
