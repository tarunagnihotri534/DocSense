# DocSense

**DocSense** is an AI-powered document understanding and structured data extraction dashboard. It allows businesses and developers to seamlessly upload unstructured documents—such as invoices, receipts, forms, and ID cards—and automatically convert them into structured, high-confidence JSON or CSV datasets using AI vision models.

---

## 1. The Problem Statement: The Manual Data Entry Bottleneck

In modern business workflows, critical transaction data arrives locked inside physical paper scans, receipts, invoices, and PDFs. Manually transcribing these documents into databases is a major operational bottleneck.

```mermaid
graph TD
    UnstructuredDocs[Scanned Documents: Invoices, Receipts, Forms] -->|Manual Delivery| DataEntry[Human Operator: Types data by hand]
    DataEntry -->|Time Consuming & Error Prone| DB[(ERP / Database)]
    
    style UnstructuredDocs fill:#f43f5e,stroke:#fff,stroke-width:2px,color:#fff
    style DataEntry fill:#d97706,stroke:#fff,stroke-width:1px,stroke-dasharray: 5 5,color:#fff
    style DB fill:#0284c7,stroke:#fff,stroke-width:2px,color:#fff
```

### Why is this bad?
* **High Operational Costs**: Teams spend hours transcribing values, table rows, and validating signature presence.
* **Human Translation Errors**: Manual entry leads to typos, misread amounts, and missed fields, impacting auditing and compliance.
* **Slow Processing Cycles**: Waiting for manual validation delays invoice approvals, expense reporting, and client onboarding.

---

## 2. The Solution: DocSense

DocSense automates the end-to-end extraction pipeline using modern AI vision models. It extracts text, validates signatures, structures complex line-item tables, and exposes an interactive interface for humans to review and correct results inline.

```mermaid
graph LR
    Upload[Scanned JPG/PNG/PDF] -->|FastAPI Proxy / Mock| AI[AI Vision Pipeline]
    AI -->|Structured Results| Review[Interactive UI Dashboard]
    Review -->|Download/Copy| CSVJSON[Structured JSON, CSV, Clipboard]
    
    subgraph DocSense Interactive Dashboard
        Img[Image Bounding Box Overlay]
        Fields[Confidence-Coded Key Fields]
        Tables[Interactive Tables & Totals]
        Edit[Inline Manual Correction]
    end
    
    Review --- DocSense Interactive Dashboard
```

With DocSense, you get:
* **Multi-Format AI Extraction**: High-fidelity parsing of invoices, receipts, filled forms, and ID cards.
* **Confidence Scoring**: Fields color-coded as Green (high), Yellow (medium), or Red (low) based on AI confidence, telling operators exactly what to inspect.
* **Visual Bounding Box Overlay**: An interactive image canvas highlighting detected features (such as handwritten signatures) with precise pixel bounding boxes.
* **Inline Manual Corrections**: Click and correct any value directly in the review panel before exporting.
* **Instant Exports**: One-click download of parsed JSON, CSV, or formatted clipboard copies.

---

## 3. How to Install & Launch DocSense

### Requirements
- Node.js `^18.x` or `^20.x`
- npm (Node Package Manager)
- A configured backend endpoint (or run in the built-in **Mock Mode** for developer testing)

### Setup

1. Navigate to the project root directory:
   ```bash
   cd doc-understanding
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables. Duplicate the [.env.local.example](file:///c:/Users/darkt/OneDrive/Documents/Desktop/DocSense/doc-understanding/.env.local.example) template:
   ```bash
   cp .env.local.example .env.local
   ```
   Open [.env.local](file:///c:/Users/darkt/OneDrive/Documents/Desktop/DocSense/doc-understanding/.env.local) and populate the values:
   * `NEXTAUTH_SECRET`: Generate a random string using `openssl rand -base64 32`.
   * `NEXTAUTH_URL`: Set to `http://localhost:3000` (or your host domain).
   * `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET`: Optional Google OAuth configuration.
   * `BACKEND_URL`: The URL to your FastAPI Python backend (e.g. `http://localhost:8000`). If left blank, DocSense will run in **Mock Mode**, simulating AI responses using local fixtures.

### Running the App Locally

To start the Next.js development server:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

To compile a production bundle and run the server:
```bash
npm run build
npm run start
```

---

## 4. How to Use the Application (Step-by-Step)

### 1. Authenticate
Access is secured by NextAuth. If you are running in the development environment (`NODE_ENV=development`), you can log in on the [/login](file:///c:/Users/darkt/OneDrive/Documents/Desktop/DocSense/doc-understanding/app/login/page.tsx) page using any test email and password.

### 2. Upload a Document
Once logged in:
* Go to the main dashboard at `/app`.
* Click the file dropzone or drag-and-drop a scanned image (JPG, PNG) or PDF document.
* Select the correct document type (Invoice, Receipt, Form, or ID Card).
* Click **Extract Data** to begin processing.

### 3. Review Results
After extraction, you will be redirected to the [/app/results](file:///c:/Users/darkt/OneDrive/Documents/Desktop/DocSense/doc-understanding/app/app/results/page.tsx) page:
* **Left Panel**: View the uploaded document with a visual box overlay highlighting signature locations.
* **Right Panel**: Look over extracted metadata key-values. Low-confidence fields will be color-coded in red or amber.
* **Table View**: Inspect any extracted grid data (e.g. itemized invoice line items).
* **Totals Card**: Verify the subtotal, tax, and grand total.

### 4. Edit & Export
* If any extracted value is incorrect, click on the text value inside the **Key Fields** panel. An inline input box will open, allowing you to manually type changes and save.
* Click the **Export** button to download the finalized schema as JSON, CSV, or to copy it directly to your clipboard.

---

## 5. Architecture & Codebase Layout

### System Architecture Flow

DocSense is built on Next.js 14 (App Router) utilizing standard React client components, server side NextAuth route handlers, and a FastAPI proxy architecture.

```mermaid
graph TD
    subgraph NextJS_Frontend[Next.js Client Application]
        Nav[AppNav & MarketingNav]
        UZ[UploadZone.tsx] -->|File Upload| AR[api/extract/route.ts]
        RD[ResultsDisplay.tsx] -->|Render Canvas| BBO[BoundingBoxOverlay.tsx]
        RD -->|Update State| FE[FieldRow inline editing]
        RD -->|Download File| EXP[ExportButton download/copy]
        Sidebar[RecentDocsSidebar.tsx]
    end

    subgraph Auth_System[NextAuth Security Gateway]
        Middleware[middleware.ts] -->|Intercepts /app/*| Auth[lib/auth.ts]
    end

    subgraph NextJS_Server[Next.js API Gateway / Server]
        AR -->|Check BACKEND_URL Env| API_Choice{Backend Configured?}
        API_Choice -->|Yes| RealBackend[Fetch POST request to FastAPI]
        API_Choice -->|No: Fallback| MockEngine[lib/mockData.ts]
    end

    subgraph FastAPI_Backend[External FastAPI Service]
        RealBackend -->|Form Data Multipart| PythonExt[FastAPI /extract endpoint]
        PythonExt -->|Run Vision Model / OCR| VisionModel[AI Model Pipeline]
        VisionModel -->|Output JSON Schema| PythonExt
        PythonExt -->|Return JSON| RealBackend
    end

    MockEngine -->|Return static JSON mock| RD
    RealBackend -->|Return parsed JSON| RD
```

### Directory Layout

The codebase is organized as follows:

```
doc-understanding/
├── app/                             # Next.js App Router folders
│   ├── api/                         # Backend route handers
│   │   ├── auth/                    # NextAuth route initialization
│   │   └── extract/                 # Document extraction proxy endpoint
│   │       └── route.ts             # Directs to FastAPI or local Mock Data
│   ├── app/                         # Protected dashboard application paths
│   │   ├── history/                 # History log overview page
│   │   ├── results/                 # Main extraction viewer page
│   │   │   └── page.tsx             # Fetches data from sessionStorage or returns mock
│   │   ├── layout.tsx               # Sidebar and main nav layout setup
│   │   └── page.tsx                 # Core upload landing page
│   ├── login/                       # User login interface
│   ├── signup/                      # User sign up interface
│   ├── globals.css                  # Tailwind styles and custom styling classes
│   └── layout.tsx                   # Top-level root HTML layout and font loading
├── components/                      # Reusable UI React client components
│   ├── AppNav.tsx                   # Protected dashboard navbar
│   ├── BoundingBoxOverlay.tsx       # Canvas container with signature bounding-box overlays
│   ├── MarketingNav.tsx             # Landing/Marketing top nav
│   ├── Providers.tsx                # Context providers (NextAuth sessions, etc.)
│   ├── RecentDocsSidebar.tsx        # History sidebar showing recent uploads
│   ├── ResultsDisplay.tsx           # Split-screen extraction visualizer & editor
│   └── UploadZone.tsx               # Drag-and-drop zone using react-dropzone
├── lib/                             # Backend configuration and helper logic
│   ├── auth.ts                      # NextAuth configuration and providers setup
│   └── mockData.ts                  # Mock documents, key-values, and tables data
├── types/                           # TypeScript interfaces
│   └── extraction.ts                # Strong types for ExtractionResult and HistoryEntry
├── .env.local.example               # Template environment configuration file
├── middleware.ts                    # Routing middleware that secures the /app namespace
├── package.json                     # Node.js project packages and start scripts
├── tailwind.config.ts               # Custom styling framework settings
└── tsconfig.json                    # TypeScript project configuration parameters
```

---

## 6. FAQs (Frequently Asked Questions)

### Q: How do I run DocSense without a dedicated FastAPI backend?
**A:** Simply leave `BACKEND_URL` blank or undefined in your `.env.local` file. The Next.js endpoint [/api/extract/route.ts](file:///c:/Users/darkt/OneDrive/Documents/Desktop/DocSense/doc-understanding/app/api/extract/route.ts) will automatically notice this and enter **Mock Mode**, returning realistic dummy data for testing out features.

### Q: What document formats are currently supported?
**A:** The upload component accepts image files (`.jpg`, `.jpeg`, `.png`) and document files (`.pdf`) up to 20MB.

### Q: How does signature detection work?
**A:** The backend outputs a bounding box tuple containing raw pixel positions: `[x_offset, y_offset, width, height]` and a confidence score. The client-side [BoundingBoxOverlay.tsx](file:///c:/Users/darkt/OneDrive/Documents/Desktop/DocSense/doc-understanding/components/BoundingBoxOverlay.tsx) component uses these values to draw a highlighting rectangle over the image.

### Q: Is Google Login configured automatically?
**A:** No, you must register a project in the [Google Cloud Console](https://console.cloud.google.com/), configure your OAuth Consent Screen, create Credentials, and input your client ID and secret into `.env.local`.

---

## 7. Contributing

Feel free to fork the repository, open issues, or submit pull requests for any feature additions, bug fixes, or stylistic enhancements.

---

## 8. License & Authors

Created by **tarunagnihotri534** for document understanding and automated invoice/receipt data entry.
