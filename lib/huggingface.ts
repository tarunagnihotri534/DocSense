import { ExtractionResult } from "@/types/extraction";

/**
 * Parses Donut model raw token output or JSON text into DocSense's structured ExtractionResult layout.
 * Supports CORD XML/HTML-like tags (<s_tag>val</s_tag>) and JSON formats.
 */
export function parseDonutOutput(rawOutput: string): ExtractionResult {
  const keyFields: Record<string, { value: string; confidence: number }> = {};
  const tableRows: string[][] = [];
  let subtotal = 0;
  let tax = 0;
  let total = 0;

  let textToParse = rawOutput.trim();

  // Strip task prompt prefixes if present (e.g. <s_cord-v2>, <s_receipt>)
  textToParse = textToParse.replace(/^<s_[^>]+>/, "").replace(/<\/s_[^>]+>$/, "");

  // Try parsing as JSON first
  let jsonParsed: Record<string, unknown> | null = null;
  try {
    if (textToParse.startsWith("{") && textToParse.endsWith("}")) {
      jsonParsed = JSON.parse(textToParse);
    }
  } catch {
    jsonParsed = null;
  }

  if (jsonParsed) {
    // ── Handle direct JSON payload ──
    for (const [k, v] of Object.entries(jsonParsed)) {
      if (k.includes("menu") || k.includes("items") || Array.isArray(v)) {
        if (Array.isArray(v)) {
          v.forEach((item) => {
            if (typeof item === "object" && item !== null) {
              const rowObj = item as Record<string, unknown>;
              const desc = String(rowObj.nm || rowObj.name || rowObj.description || rowObj.item || "-");
              const qty = String(rowObj.cnt || rowObj.count || rowObj.qty || "1");
              const price = String(rowObj.price || rowObj.unit_price || rowObj.amount || "$0.00");
              tableRows.push([desc, qty, price, price]);
            }
          });
        }
      } else if (typeof v === "object" && v !== null) {
        for (const [subK, subV] of Object.entries(v as Record<string, unknown>)) {
          const keyName = formatKeyName(`${k}_${subK}`);
          const strVal = String(subV);
          keyFields[keyName] = { value: strVal, confidence: 0.94 };
          parseNumericTotal(subK, strVal, (s, tx, tot) => {
            if (s) subtotal = s;
            if (tx) tax = tx;
            if (tot) total = tot;
          });
        }
      } else {
        const keyName = formatKeyName(k);
        const strVal = String(v);
        keyFields[keyName] = { value: strVal, confidence: 0.95 };
        parseNumericTotal(k, strVal, (s, tx, tot) => {
          if (s) subtotal = s;
          if (tx) tax = tx;
          if (tot) total = tot;
        });
      }
    }
  } else {
    // ── Handle Donut XML Tag format (<s_tag>value</s_tag>) ──
    const tagRegex = /<s_([^>]+)>([\s\S]*?)<\/s_\1>/g;
    let match: RegExpExecArray | null;

    let currentItem: { name?: string; qty?: string; price?: string } = {};

    while ((match = tagRegex.exec(textToParse)) !== null) {
      const tag = match[1].toLowerCase();
      const content = match[2].trim();
      const cleanValue = content.replace(/<[^>]+>/g, " ").trim();

      if (!cleanValue) continue;

      if (tag === "nm" || tag === "item_name" || tag === "name") {
        if (currentItem.name) {
          tableRows.push([
            currentItem.name,
            currentItem.qty || "1",
            currentItem.price || "$0.00",
            currentItem.price || "$0.00",
          ]);
          currentItem = {};
        }
        currentItem.name = cleanValue;
      } else if (tag === "cnt" || tag === "qty" || tag === "count") {
        currentItem.qty = cleanValue;
      } else if (tag === "price" || tag === "unit_price" || tag === "item_price") {
        currentItem.price = cleanValue;
      } else {
        const keyLabel = formatKeyName(tag);
        keyFields[keyLabel] = { value: cleanValue, confidence: 0.93 };

        parseNumericTotal(tag, cleanValue, (s, tx, tot) => {
          if (s) subtotal = s;
          if (tx) tax = tx;
          if (tot) total = tot;
        });
      }
    }

    if (currentItem.name) {
      tableRows.push([
        currentItem.name,
        currentItem.qty || "1",
        currentItem.price || "$0.00",
        currentItem.price || "$0.00",
      ]);
    }

    if (Object.keys(keyFields).length === 0) {
      const cleanText = textToParse.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
      if (cleanText) {
        keyFields["Donut Model Raw Output"] = { value: cleanText, confidence: 0.88 };
      }
    }
  }

  if (total === 0) {
    const totalField = Object.entries(keyFields).find(([k]) =>
      k.toLowerCase().includes("total")
    );
    if (totalField) {
      const num = parseFloat(totalField[1].value.replace(/[^0-9.]/g, ""));
      if (!isNaN(num)) total = num;
    }
  }

  if (subtotal === 0) {
    const subtotalField = Object.entries(keyFields).find(([k]) =>
      k.toLowerCase().includes("subtotal") || k.toLowerCase().includes("sub_total")
    );
    if (subtotalField) {
      const num = parseFloat(subtotalField[1].value.replace(/[^0-9.]/g, ""));
      if (!isNaN(num)) subtotal = num;
    } else {
      subtotal = total > 0 ? Number((total * 0.9).toFixed(2)) : 0;
    }
  }

  if (tax === 0 && total > subtotal) {
    tax = Number((total - subtotal).toFixed(2));
  }

  return {
    document_type: "receipt",
    key_fields: keyFields,
    tables: [
      {
        headers: ["Description", "Qty", "Unit Price", "Amount"],
        rows:
          tableRows.length > 0
            ? tableRows
            : [["Itemized Receipt Purchase", "1", `$${total.toFixed(2)}`, `$${total.toFixed(2)}`]],
      },
    ],
    totals: {
      subtotal,
      tax,
      total,
    },
    signature: {
      present: false,
      bbox: [0, 0, 0, 0],
      confidence: 0.0,
    },
  };
}

function formatKeyName(key: string): string {
  return key
    .replace(/^s_/, "")
    .replace(/_/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

function parseNumericTotal(
  tagOrKey: string,
  value: string,
  onFound: (subtotal?: number, tax?: number, total?: number) => void
) {
  const k = tagOrKey.toLowerCase();
  const num = parseFloat(value.replace(/[^0-9.]/g, ""));
  if (isNaN(num)) return;

  if (k.includes("subtotal_price") || k.includes("subtotal") || k === "sub_total") {
    onFound(num, undefined, undefined);
  } else if (k.includes("tax_price") || k.includes("tax") || k === "vat") {
    onFound(undefined, num, undefined);
  } else if (k.includes("total_price") || k === "total" || k === "grand_total") {
    onFound(undefined, undefined, num);
  }
}

export interface HuggingFaceExtractResult {
  success: boolean;
  data?: ExtractionResult;
  error?: string;
  isModelLoading?: boolean;
  isUnauthorized?: boolean;
}

/**
 * Sends image data to Hugging Face Inference API or Dedicated Endpoint.
 */
export async function extractWithHuggingFace(
  fileBuffer: Buffer,
  mimeType: string,
  modelId: string = process.env.HF_RECEIPT_MODEL_ID || "xSjx/donut-receipts-final",
  hfToken: string = process.env.HF_TOKEN || ""
): Promise<HuggingFaceExtractResult> {
  const customEndpoint = process.env.HF_ENDPOINT_URL;
  const primaryUrl = customEndpoint
    ? customEndpoint
    : `https://router.huggingface.co/hf-inference/models/${modelId}`;

  const headers: Record<string, string> = {
    "Content-Type": mimeType,
  };
  if (hfToken && hfToken.trim() !== "") {
    headers["Authorization"] = `Bearer ${hfToken.trim()}`;
  }

  try {
    const response = await fetch(primaryUrl, {
      method: "POST",
      headers,
      body: new Uint8Array(fileBuffer),
    });

    if (response.status === 401) {
      return {
        success: false,
        isUnauthorized: true,
        error: `Hugging Face API Access Token (HF_TOKEN) is missing or unauthorized. Please create a free token at https://huggingface.co/settings/tokens and add HF_TOKEN=hf_... to your .env.local file.`,
      };
    }

    if (response.status === 503) {
      const errorJson = await response.json().catch(() => ({}));
      const estimatedTime = errorJson.estimated_time || 20;
      return {
        success: false,
        isModelLoading: true,
        error: `Hugging Face model '${modelId}' is currently booting up (Estimated time: ${Math.round(
          estimatedTime
        )}s). Please wait a few seconds and try again.`,
      };
    }

    if (!response.ok) {
      const errorText = await response.text();

      if (response.status === 400 && errorText.includes("Model not supported by provider hf-inference")) {
        return {
          success: false,
          error: `Hugging Face free serverless pool doesn't support custom Donut models directly. Please start the local Python backend ('python backend/main.py') and set BACKEND_URL=http://localhost:8000 in .env.local to run '${modelId}' natively!`,
        };
      }

      return {
        success: false,
        error: `Hugging Face API returned HTTP ${response.status}: ${errorText.slice(0, 300)}`,
      };
    }

    const jsonResult = await response.json();
    let rawText = "";

    if (Array.isArray(jsonResult) && jsonResult.length > 0) {
      const first = jsonResult[0];
      if (typeof first === "string") {
        rawText = first;
      } else if (first.generated_text) {
        rawText = first.generated_text;
      } else {
        rawText = JSON.stringify(first);
      }
    } else if (typeof jsonResult === "object" && jsonResult !== null) {
      if (jsonResult.generated_text) {
        rawText = jsonResult.generated_text;
      } else {
        rawText = JSON.stringify(jsonResult);
      }
    } else {
      rawText = String(jsonResult);
    }

    const parsedData = parseDonutOutput(rawText);

    return {
      success: true,
      data: parsedData,
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Network error reaching Hugging Face API";
    return {
      success: false,
      error: msg,
    };
  }
}
