# Frontend Architecture: Text to Handwriting Converter
*Clean-Room Implementation Specification*

## 1. System Overview
The frontend is a single-page web application replicating the text-to-handwriting conversion workflow with high visual and mechanical fidelity.
Built with **React**, **TypeScript**, **Tailwind CSS**, and **Lucide React / Boxicons** for icons.

```
┌────────────────────────────────────────────────────────────────────────┐
│                        App Component / Layout                          │
│ ┌────────────────────────┐  ┌────────────────────────────────────────┐ │
│ │  Navigation & Header   │  │   Tool Header: Title, Description, Favs│ │
│ └────────────────────────┘  └────────────────────────────────────────┘ │
│ ┌──────────────────────────────────────┬─────────────────────────────┐ │
│ │           Controls Pane (Left)       │     Preview Workspace (Right)│ │
│ │ ┌──────────────────────────────────┐ │ ┌─────────────────────────┐ │ │
│ │ │ Mode Tabs: Free Text / Rich / Doc│ │ │ Sheet Container         │ │ │
│ │ ├──────────────────────────────────┤ │ │  ┌─────────────────────┐ │ │ │
│ │ │ Text Input Area & Reset          │ │ │  │ .result (794x1123)  │ │ │ │
│ │ ├──────────────────────────────────┤ │ │  │  ├─ Background Paper│ │ │ │
│ │ │ Accordion: Style                 │ │ │  │  ├─ Red Margin Line │ │ │ │
│ │ │  - Font Family (42+ custom)      │ │ │  │  ├─ Sheet Header    │ │ │ │
│ │ │  - Font Size (12px - 24px)       │ │ │  │  ├─ Realistic Text  │ │ │ │
│ │ │  - Ink Color & Custom Picker     │ │ │  │  │   ├─ Word (.hw)  │ │ │ │
│ │ │  - Paper Texture & Custom Upload │ │ │  │  │   └─ Letter (.hl)│ │ │ │
│ │ ├──────────────────────────────────┤ │ │  │  └─ Page Numbers    │ │ │ │
│ │ │ Switch: High Quality Export (2x) │ │ │  └─────────────────────┘ │ │ │
│ │ ├──────────────────────────────────┤ │ │ Pagination Controls     │ │ │
│ │ │ Accordion: Page Layout           │ │ │ Fullscreen Button       │ │ │
│ │ │  - Header: Name, Date, Title     │ │ └─────────────────────────┘ │ │
│ │ │  - Margins: Narrow/Normal/Wide   │ │                             │ │
│ │ │  - Spacing: Line & Letter Spacing│ │                             │ │
│ │ │  - Toggles: Red Margin Line, Pkg │ │                             │ │
│ │ ├──────────────────────────────────┤ │                             │ │
│ │ │ Accordion: Realism               │ │                             │ │
│ │ │  - Presets: Off/Subtle/Nat/Messy │ │                             │ │
│ │ │  - Shuffle Button (New Seed)     │ │                             │ │
│ │ ├──────────────────────────────────┤ │                             │ │
│ │ │ Export Handwriting Dropdown      │ │                             │ │
│ │ │  - Download Image (JPG)          │ │                             │ │
│ │ │  - Download PDF (jsPDF)          │ │                             │ │
│ │ │  - Make It Look Scanned (Effect) │ │                             │ │
│ │ └──────────────────────────────────┘ │                             │ │
│ └──────────────────────────────────────┴─────────────────────────────┘ │
└────────────────────────────────────────────────────────────────────────┘
```

## 2. Key Modules & State Management

### A. Document State (`useHandwritingStore` or React State)
```typescript
interface HandwritingState {
  // Input
  mode: 'text' | 'editor' | 'upload';
  text: string;
  editorHtml: string;
  uploadedFileName?: string;

  // Header Details
  headerName: string;
  headerDate: string;
  headerTitle: string;

  // Style
  fontFamily: string;
  customFontUrl?: string;
  fontSize: number; // 12, 14, 16, 18, 20, 24
  color: string;
  paper: string;
  customPaperUrl?: string;

  // Layout
  margin: 'narrow' | 'normal' | 'wide';
  lineSpacing: 'tight' | 'normal' | 'loose';
  letterSpacing: 'tight' | 'normal' | 'wide';
  showMarginLine: boolean;
  showPageNumbers: boolean;

  // Realism
  realism: 'off' | 'subtle' | 'natural' | 'messy';
  seed: number;
  highQuality: boolean;

  // Pagination & Preview
  currentPage: number;
  totalPages: number;
  zoomScale: number;
  fullscreen: boolean;
}
```

### B. Realism Generator Engine
Implements deterministic GLSL pseudo-random hashing:
```typescript
function hash(x: number, y: number, z: number): number {
  const r = 43758.5453 * Math.sin(91.17 * x + 12.9898 * y + 78.233 * z);
  return r - Math.floor(r);
}

function signedHash(x: number, y: number, z: number): number {
  return 2 * hash(x, y, z) - 1;
}
```
For each word `e` and letter `s`:
- `--gap`: `(1.4 * hash(seed, e, 3) - 0.4) * 1.8 * (fontSize / 16) * levelWeight`
- `--l`: `(Math.sin(0.45 * e + startPhase) * 1.1 + signedHash(seed, e, 1) * 0.8) * (fontSize / 16) * levelWeight`
- `--t`: `signedHash(seed, e, 2) * 0.9 * levelWeight` (deg)
- `--ink`: `1 - hash(seed, e, 4) * 0.14 * Math.min(levelWeight, 1.4)`
- `--lt`: `signedHash(seed, s, 5) * 2.4 * levelWeight` (deg)
- `--ll`: `signedHash(seed, s, 6) * 0.6 * (fontSize / 16) * levelWeight` (px)
- `--lg`: `1 + signedHash(seed, s, 7) * 0.035 * levelWeight` (scale)

### C. Paper Rendering Engine
Supports:
1. Procedural CSS papers:
   - Wide Ruled / College Ruled notebooks: CSS repeating linear-gradients matching ruled paper specifications with blue horizontal lines and red vertical margin lines.
   - Legal pad: Yellow tinted background with blue rules and double red margin line.
   - Dotted paper: Radial gradient dot grid.
   - Square / Graph paper: Repeating grid lines.
2. High-res photo textures:
   - White paper texture with realistic organic fiber and lighting vignette.
   - Straw / Kraft paper texture.
3. Custom uploaded paper images.

### D. Export Engine
- **Image Export (`html-to-image`)**: Renders `#result` at exact resolution:
  - Standard: `794 x 1123 px` (96 DPI)
  - High Quality: `1588 x 2246 px` (192 DPI, 2x scale)
- **PDF Export (`jspdf`)**: Automatically builds standard A4 PDF document containing all pages.
- **Scanned Simulation**:
  - Adds 0.7° random sheet skew.
  - Adds scanner blur (0.3px) and subtle paper noise/grain canvas filter.
  - Adds gentle scanner brightness/contrast adjustment and edge shadow vignette.

### E. Rich Text & Document Importer
- Built-in lightweight rich-text editor supporting headings, lists, bold, italics.
- Built-in Word docx parser reading paragraph structure and inline formatting via standard XML parsing.
- Built-in text file reader.
