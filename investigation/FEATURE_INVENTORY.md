# Feature Inventory: Text to Handwriting Converter
*Reference: https://10015.io/tools/text-to-handwriting-converter*

## 1. Core Feature Matrix

| Feature Category | Observed Feature | UI Controls | Processing Location | Implementation Details |
|---|---|---|---|---|
| **Text Input Modes** | Free Text | Multi-line textarea (`#text`), live character count, auto-growing height | Client-side | React state bound, triggers live DOM update |
| | Rich Text Editor | WYSIWYG editor with headings (H1-H6), bold, italic, lists (ordered, unordered), images | Client-side | Rich text HTML rendered with `.editor` class typography |
| | File Upload | File picker for `.txt`, `.docx` (Word), and text extraction | Client-side | Client-side FileReader & JSZip DOMParser for Word `.docx` |
| | Reset Action | "Reset" button | Client-side | Resets textarea, header, and settings to defaults |
| **Styling & Typography** | Font Family | 42 Handwriting Google Fonts (Latin, Cyrillic, Devanagari, Arabic, Urdu, Telugu, Tamil, Korean, Japanese, Chinese, etc.) | Client-side | Web font loader from Google Fonts |
| | Custom Font Upload | "Draw it once" / upload TTF/OTF | Client-side | Custom `@font-face` injection into DOM |
| | Font Size | Preset dropdown: 12px, 14px, 16px (default), 18px, 20px, 24px | Client-side | Dynamic CSS `font-size` applied to text wrapper |
| | Ink Color | Presets: Dark Black (#000000), Light Black (#26274b), Dark Blue (#000f55), Light Blue (#011b96), Dark Red (#8c0e19), Light Red (#bb1422), Custom color picker | Client-side | Dynamic `currentColor` applied with CSS color-mix |
| | Paper Type | Presets: White Paper 1-3, Blue/Black/Gray Lined Paper, Square Lined Paper, Notebook (Wide & College Ruled), Legal Pad, Dotted Paper, Straw Paper 1-2, Gift & Birthday Papers, Love Letter 1-5, No Paper, Custom Upload | Client-side | SVG / CSS repeating linear-gradients & base64 paper textures |
| **Page Layout** | Margins | Narrow, Normal, Wide presets | Client-side | Changes `.result` padding (e.g. 88px 42px 108px 64px) |
| | Line Spacing | Tight, Normal (1.85), Loose presets | Client-side | Dynamic `line-height` adjustment |
| | Letter Spacing | Tight, Normal, Wide presets | Client-side | Dynamic `letter-spacing` adjustment |
| | Header: Name | Text input (`#headerName`) | Client-side | Rendered in `.sheet-head` top-left |
| | Header: Date | Text input (`#headerDate`) + "Today" button | Client-side | Rendered in `.sheet-head` top-right |
| | Header: Title | Text input (`#headerTitle`) | Client-side | Rendered in `.sheet-title` centered above text |
| | Red Margin Line | Toggle button | Client-side | Injects vertical red line `.margin-line` |
| | Page Numbers | Toggle button | Client-side | Renders `.page-number` at bottom (34px from base) |
| **Realism Engine** | Realism Presets | Off (`wn: 0`), Subtle (`wn: 0.5`), Natural (`wn: 1.0`), Messy (`wn: 1.8`) | Client-side | Deterministic PRNG GLSL hash algorithm (`Ln`) calculating word tilt, baseline jitter, letter rotation, scaling, and ink flow |
| | Shuffle | Button to re-seed pseudo-random generator | Client-side | Updates `seed` state to produce different realistic variations |
| **Sheet Viewport** | Dynamic Scaling | Auto-resizes sheet preview to fit container width (`--scale`) | Client-side | ResizeObserver computing container width / 794px |
| | Fullscreen View | Fullscreen modal preview | Client-side | Fullscreen dialog rendering sheet at 100% or scaled |
| | Multi-Page Pagination | Automatic page break calculation when text overflows 1123px A4 height | Client-side | Height measurement with hidden `.text.counter` |
| **Export Engine** | Download Image | High resolution JPEG export (1x or 2x with "High quality export" toggle) | Client-side | `html-to-image` rendering `.result` to JPEG canvas |
| | Download PDF | Multi-page / Single-page PDF export | Client-side | `jsPDF` inserting high-res JPEG pages into A4 document |
| | Make It Look Scanned | Scanner effect simulation | Client-side | Tilt (0.5-1.5°), grain/noise, contrast boost, and edge shadow |

---
*Observed vs Inferred Status:*
- All listed user-facing controls and properties are **OBSERVED** from the live site via DOM extraction, CSS analysis, and JavaScript bundle disassembly.
- Realism math parameters (`kn=1.1, Mn=1.8, An=0.14, Nn=2.4, Cn=0.6, In=0.035, Tn=0.3`) and hash formula are **EXACT OBSERVED FORMULAS** from the compiled bundle.
