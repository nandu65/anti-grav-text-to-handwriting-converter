# Anti-Grav Text to Handwriting Converter

A powerful, high-fidelity, clean-room implementation of the [10015.io Text to Handwriting Converter](https://10015.io/tools/text-to-handwriting-converter) enhanced with **AI Handwriting Cloning from PDF**, 5 comprehensive productivity modules, and multi-script handwriting typography.

Built using **React 18**, **TypeScript**, **Tailwind CSS**, **Node.js / Express**, and a local **FastAPI / OpenCV / PyTorch** computer vision backend.

---

## 🌟 Key Features

### 1. 🤖 AI Handwriting Clone – Import from PDF & Scans (New!)
- **Multi-Page Document Ingestion**: Upload handwritten PDFs, scanned notebook photos, JPG, or PNG images.
- **Computer Vision Preprocessing Pipeline**:
  - **Deskewing**: Automatically detects tilt angles and aligns notebook pages.
  - **Shadow & Lighting Removal**: Morphological dilation division eliminates phone camera shadows and uneven lighting.
  - **Notebook Ruling Line Removal**: Masks horizontal blue/red lines to isolate pure pen ink strokes.
  - **Contrast Enhancement**: Enhances stroke edges for sharp vectorization.
- **Intelligent Segmentation & Multi-Variation Grouping**:
  - Extracts lines, words, and individual character glyphs.
  - Captures multiple variations per letter (`A_0`, `A_1`, `A_2`) to reproduce natural handwriting entropy.
  - Calculates aspect-ratio confidence scores and flags uncertain characters (< 65%).
- **Interactive Review & Correction Workbench**:
  - Grid view of extracted characters categorized by Uppercase, Lowercase, Numbers, and Symbols.
  - Multi-variation switcher to select preferred shapes.
  - Inline canvas drawing pad to redraw or touch up any character.
  - Live sentence preview in real time with the active cloned font.
- **Two Generation Engines**:
  - **Custom Font Mode**: SVG vector glyphs with dynamic multi-variation rotation across repeated letters.
  - **AI Realistic Mode**: Conditioned synthetic handwriting generator matching pen slant, line height, and stroke thickness.
- **Persistence & Font Management**:
  - 4 action buttons: `Save Handwriting`, `Save & Apply`, `Update Handwriting`, and `Save as New`.
  - Stored persistently in IndexedDB / LocalStorage and displayed in the font picker with an **AI Cloned** badge.

### 2. 5-in-1 Suite Modules
1. **Handwriting Converter (Core)**: Convert typed or uploaded documents into natural handwriting with custom paper, margins, and scanner effects.
2. **Your Font (Handwriting to Font)**: Draw custom glyphs across alphabets (Latin, Cyrillic, Greek, Hebrew) or launch the AI Clone from PDF workflow.
3. **Scanned PDF (Make It Look Scanned)**: Transform clean digital documents into authentic photocopied or scanned documents with noise, skew, and edge shadows.
4. **Graph Paper Generator**: Interactive generator for Square Grid, College Ruled, Isometric, Dot Grid, and Engineering paper with printable PDF export.
5. **Handwriting Worksheets**: Educational worksheet generator for cursive tracing, alphabet practice, vocabulary, and lined practice sheets.

### 3. Natural Handwriting Realism Engine
- **Deterministic Pseudo-Random Variation**: Authentic word-level baseline shifts (`--l`), tilt/rotations (`--t`), and ink flow opacity variations (`--ink`).
- **Sub-character Grapheme Jitter**: Random glyph tilts (`--lt`), micro-baseline offsets (`--ll`), and subtle size scaling (`--lg`).
- **Realism Presets**: `Off` (uniform), `Subtle`, `Natural` (default), and `Messy`.
- **Shuffle Action**: Re-seeds the pseudo-random generator on demand for variation without altering your text.

### 4. Multi-Script Typography & Custom Paper
- **160+ Handwriting Fonts**: Google Fonts covering Latin, Cyrillic, Devanagari (Hindi/Marathi/Nepali), Telugu, Kannada, Tamil, Malayalam, Bengali, Gujarati, Urdu, Arabic, Korean, Japanese, Chinese, and Thai.
- **Searchable Font Dropdown**: Categorized tabs (Cursive, Casual, Neat, Messy, Indic, Urdu & Arabic, Cyrillic & Greek, East Asian, Favorites).
- **Procedural & Ruled Notebook Papers**:
  - White Paper 1, 2, and 3
  - Notebook (Wide Ruled & College Ruled) with authentic horizontal lines and red margin rule
  - Legal Pad with yellow tint
  - Blue Lined Paper, Black Lined Paper, Square Graph Paper, and Dotted Paper
- **Custom Paper Upload**: Upload custom photos or scans of your own paper.

### 5. Client-Side High-Resolution Export
- **Download Image**: High-resolution JPG export (standard 96 DPI or 2x 192 DPI with "High quality export").
- **Download Multi-Page PDF**: Printable A4 PDF document compiling all pages in order.
- **Make It Look Scanned**: Authentic scanner simulation adding realistic rotation skew (0.7°), paper grain noise, contrast enhancement, and scanner edge shadows.

---

## 🏗️ Architecture

```
d:\text to handwrit anti-grav/
├── src/
│   ├── components/            # UI components (Header, ToolHeader, Accordions, SheetPreview, Modals)
│   │   ├── modules/           # 5 Suite Modules (FontBuilder, ScannedPdf, GraphPaper, Worksheets)
│   │   ├── AICloneModal.tsx   # AI Handwriting Clone from PDF/Scan modal & workbench
│   │   ├── FontSelector.tsx   # Custom searchable handwriting font selector
│   │   ├── HandwritingText.tsx# Multi-variation SVG and text handwriting renderer
│   │   └── SheetPaper.tsx     # Paper canvas renderer
│   ├── lib/                   # Realism engine, Font loader, Papers, Exporter, Storage
│   └── types.ts               # TypeScript data definitions
├── server/
│   ├── index.js               # Node.js Express server (:3001)
│   ├── ai_server.py           # FastAPI AI Clone backend server (:3002)
│   ├── ai_extractor.py        # OpenCV + PyMuPDF document preprocessor and character segmenter
│   └── ai_synthesis.py        # Conditioned handwriting synthesis engine
├── tests/
│   ├── run-ai-clone-tests.cjs # Playwright automated E2E test suite for AI Clone
│   ├── run-phase2-tests.cjs   # Playwright automated test suite for rendering engine
│   └── fixtures/              # Sample handwritten document test fixtures
└── dist/                      # Optimized production build
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18.0.0 or higher
- **Python**: v3.10+ (for AI Handwriting Clone backend)

### 1. Install Dependencies
```bash
# Frontend & Express backend dependencies
npm install

# Python AI Clone backend dependencies
pip install fastapi uvicorn pymupdf opencv-python pillow numpy scipy scikit-learn torch
```

### 2. Start Local Development Servers
In separate terminals:

```bash
# Terminal 1: Vite Frontend Dev Server
npm run dev

# Terminal 2: Node.js Express Server (Port 3001)
node server/index.js

# Terminal 3: FastAPI AI Clone Server (Port 3002)
python server/ai_server.py
```

Open `http://localhost:5173` in your browser.

### 3. Run Automated E2E Tests
```bash
node tests/run-ai-clone-tests.cjs
```

---

## 📄 License
MIT License. Clean-room implementation created independently.
