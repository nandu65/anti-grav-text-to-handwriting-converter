# Implementation Plan: Text to Handwriting Converter

## 1. Project Structure
We will create a full-stack, production-ready project at `d:\text to handwrit anti-grav`:

```
text-to-handwriting/
├── src/
│   ├── components/
│   │   ├── Header.tsx              // Brand top navigation & action buttons
│   │   ├── ToolHeader.tsx          // Tool title, description, actions
│   │   ├── InputSection.tsx        // Mode switcher (Free Text, Editor, Upload, Reset)
│   │   ├── StyleAccordion.tsx      // Font family, size, ink color, paper selector
│   │   ├── PageLayoutAccordion.tsx // Name, Date, Title, margins, spacing, toggles
│   │   ├── RealismAccordion.tsx    // Realism presets, shuffle
│   │   ├── ExportMenu.tsx          // Download Image, PDF, Scanned Effect
│   │   ├── SheetPreview.tsx        // Responsive A4 scaler & page container
│   │   ├── SheetPaper.tsx          // Realistic paper backgrounds & ruled lines
│   │   ├── HandwritingText.tsx     // Word (.hw) & Letter (.hl) realism renderer
│   │   ├── DrawingModal.tsx        // "Draw it once" custom handwriting canvas
│   │   ├── FullscreenModal.tsx     // Full-viewport inspection modal
│   │   └── CommentsSection.tsx     // Comments & feedback panel
│   ├── lib/
│   │   ├── fonts.ts                // 42 Google Handwriting fonts metadata & loader
│   │   ├── papers.ts               // Paper textures & procedural CSS gradients
│   │   ├── realism.ts              // PRNG GLSL hash algorithm & text splitter
│   │   ├── exporter.ts             // Image export (html-to-image) & PDF (jsPDF)
│   │   ├── docxParser.ts           // Word .docx reader using JSZip
│   │   └── scannerEffect.ts        // Real scanner tilt, grain, noise & shadow filter
│   ├── types.ts                    // Full TypeScript interfaces
│   ├── App.tsx                     // Main interactive application state & layout
│   ├── main.tsx                    // React DOM entry
│   └── index.css                   // Tailwind & handwriting CSS rules (.hw, .hl)
├── server/
│   └── index.js                    // Node.js Express server (static hosting + API endpoints)
├── tests/
│   ├── functional.spec.ts          // End-to-end Playwright tests
│   └── visual-compare.spec.ts      // Visual comparison tests against reference
├── package.json                    // Full dependencies & build scripts
├── vite.config.ts                  // Vite bundler configuration
├── tailwind.config.js              // Tailwind design tokens & font configuration
└── README.md                       // Comprehensive documentation & runnable instructions
```

## 2. Phased Execution Steps
1. **Frontend Setup & Dependencies**:
   - Initialize Vite + React + TypeScript in project root.
   - Install React, Lucide-react, TailwindCSS, html-to-image, jspdf, canvas-confetti, jszip.
2. **Library & Core Engine Implementation**:
   - Implement `realism.ts` with exact observed hashing algorithm (`Ln`, `Sn`, `wn`).
   - Implement `fonts.ts` dynamically injecting Google Fonts.
   - Implement `papers.ts` containing all procedural patterns and textures.
   - Implement `exporter.ts` for Image (JPG/PNG), Multi-page PDF, and Scanned look.
3. **Interactive UI Components**:
   - Build responsive layout with dual-column desktop and single-column mobile view.
   - Build Style, Page Layout, Realism accordions and controls.
   - Build preview canvas with auto-scaling to container width.
4. **Backend Implementation**:
   - Lightweight Express server providing SPA serving, `/api/health`, `/api/comments`, and fallback document parsing.
5. **Comparison & Verification**:
   - Execute Playwright comparison tests measuring visual similarity, layout accuracy, and export capabilities.
