# Backend Architecture: Text to Handwriting Converter
*Clean-Room Implementation Specification*

## 1. Architectural Decision: Client-First with Micro-Backend

### Investigation Findings
Our deep network and code analysis of the reference site proved conclusively:
- The entire core document rendering, handwriting simulation, PRNG realism calculations, layout adjustments, image compilation, and PDF generation run **100% locally in the client's browser**.
- The site initiates **zero API calls** during text entry, style adjustments, or document exports.
- All 42 handwriting fonts are loaded from Google Fonts CDN or local `@font-face` definitions.
- The only network calls to the original server were:
  - `GET /api/auth/session` (User authentication / guest status)
  - `GET /api/comments/get-all?toolId=text_to_handwriting_converter&page=1` (Comments system)

### Backend Role in Clean-Room Project
To provide an enterprise-grade, fully independent application that does not depend on any third-party infrastructure:
1. **Node.js / Express Server**:
   - Serves the frontend static assets and built single-page application.
   - Provides optional server-side fallback endpoints for document conversion (e.g. server-side PDF generation or docx text extraction for devices with strict memory/canvas limits).
   - Provides user feedback, tool comments, and preference persistence APIs.
   - Provides a health check endpoint `/api/health`.

```
┌────────────────────────────────────────────────────────┐
│                   Client Browser                       │
│  - React UI & Realism Engine                           │
│  - Client-side Canvas / html-to-image & jsPDF Export   │
└───────────────────────────┬────────────────────────────┘
                            │ (Optional / Fallback)
┌───────────────────────────▼────────────────────────────┐
│              Node.js Express Backend                   │
│ ┌────────────────────────────────────────────────────┐ │
│ │ Static File Server (SPA Hosting)                   │ │
│ ├────────────────────────────────────────────────────┤ │
│ │ GET  /api/health                                   │ │
│ │ GET  /api/comments                                 │ │
│ │ POST /api/comments                                 │ │
│ │ POST /api/parse-document (Docx / PDF text fallback)│ │
│ └────────────────────────────────────────────────────┘ │
└────────────────────────────────────────────────────────┘
```

## 2. Server Implementation Details
- **Runtime**: Node.js v20+ / Express
- **Middleware**: CORS, Helmet (security headers), JSON parser, Multer (file upload parsing)
- **Deployment**: Standalone Node process or Docker container.
