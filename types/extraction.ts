export interface ExtractionResult {
  document_type: "invoice" | "receipt" | "form" | "id_card";
  /** Each field value paired with an AI confidence score 0–1 */
  key_fields: Record<string, { value: string; confidence: number }>;
  tables: {
    headers: string[];
    rows: string[][];
  }[];
  totals: {
    subtotal: number;
    tax: number;
    total: number;
  };
  signature: {
    present: boolean;
    bbox: [number, number, number, number]; // [x, y, width, height] in pixels
    confidence: number;
  };
}

export type DocumentType = "invoice" | "receipt" | "form" | "id_card";

export interface HistoryEntry {
  id: string;
  filename: string;
  document_type: DocumentType;
  processed_at: string; // ISO date string
  status: "completed" | "processing" | "failed";
  page_count: number;
  thumbnail?: string; // data-uri or URL
}
