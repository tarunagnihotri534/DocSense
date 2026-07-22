import { ExtractionResult, HistoryEntry } from "@/types/extraction";

export const mockExtractionResult: ExtractionResult = {
  document_type: "invoice",
  key_fields: {
    "Invoice Number": { value: "INV-2024-00847", confidence: 0.98 },
    "Invoice Date": { value: "July 15, 2024", confidence: 0.95 },
    "Due Date": { value: "August 15, 2024", confidence: 0.94 },
    "Vendor Name": { value: "Acme Solutions Ltd.", confidence: 0.97 },
    "Vendor Address": {
      value: "123 Business Ave, Suite 400, New York, NY 10001",
      confidence: 0.91,
    },
    "Client Name": { value: "Global Enterprises Inc.", confidence: 0.96 },
    "Client Address": {
      value: "456 Corporate Blvd, San Francisco, CA 94105",
      confidence: 0.89,
    },
    "PO Number": { value: "PO-9934-B", confidence: 0.92 },
    "Payment Terms": { value: "Net 30", confidence: 0.88 },
    Currency: { value: "USD", confidence: 0.99 },
  },
  tables: [
    {
      headers: ["Description", "Qty", "Unit Price", "Amount"],
      rows: [
        ["Software License (Annual)", "3", "$1,200.00", "$3,600.00"],
        ["Implementation Services", "40 hrs", "$150.00", "$6,000.00"],
        ["Training Sessions", "2", "$500.00", "$1,000.00"],
        ["Support & Maintenance", "1", "$800.00", "$800.00"],
      ],
    },
  ],
  totals: {
    subtotal: 11400.0,
    tax: 1026.0,
    total: 12426.0,
  },
  signature: {
    present: true,
    bbox: [420, 680, 280, 80],
    confidence: 0.94,
  },
};

export const mockHistoryEntries: HistoryEntry[] = [
  {
    id: "hist-001",
    filename: "Acme_Invoice_2024-00847.pdf",
    document_type: "invoice",
    processed_at: "2024-07-22T14:32:00Z",
    status: "completed",
    page_count: 2,
  },
  {
    id: "hist-002",
    filename: "Starbucks_Receipt_072024.jpg",
    document_type: "receipt",
    processed_at: "2024-07-21T09:15:00Z",
    status: "completed",
    page_count: 1,
  },
  {
    id: "hist-003",
    filename: "Contractor_Form_Signed.pdf",
    document_type: "form",
    processed_at: "2024-07-20T16:48:00Z",
    status: "completed",
    page_count: 3,
  },
  {
    id: "hist-004",
    filename: "DriversLicense_Scan.png",
    document_type: "id_card",
    processed_at: "2024-07-19T11:22:00Z",
    status: "failed",
    page_count: 1,
  },
  {
    id: "hist-005",
    filename: "AWS_Invoice_June2024.pdf",
    document_type: "invoice",
    processed_at: "2024-07-18T08:03:00Z",
    status: "completed",
    page_count: 5,
  },
];
