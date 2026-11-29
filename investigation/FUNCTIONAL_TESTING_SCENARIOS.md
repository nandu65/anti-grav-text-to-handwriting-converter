# Functional Testing Scenarios

## Test Suite Overview
Automated verification scenarios executed via Playwright to ensure 100% functional match.

---

### Scenario 1: Text Rendering & Character Support
- **Given**: App loaded with default settings ("Gloria Hallelujah", 16px, Dark Black, White Paper 1).
- **When**: User types "The quick brown fox jumps over the lazy dog! 1234567890 @#$%" in textarea.
- **Then**:
  - Sheet preview immediately updates without latency.
  - Text is structured into `.hw` word spans and `.hl` letter spans.
  - Punctuation and spaces are properly preserved.

---

### Scenario 2: Realism Presets & Deterministic Shuffle
- **Given**: Text is entered.
- **When**:
  - Setting Realism to "Off": all `--l`, `--t`, `--lt`, `--ll` variables should be 0 or empty.
  - Setting Realism to "Natural": words and letters receive subtle baseline and tilt offsets.
  - Clicking "Shuffle": new seed is generated, word rotations change noticeably.

---

### Scenario 3: Page Layout Adjustments
- **Given**: Text entered.
- **When**:
  - User fills Header Name ("John Doe"), Date ("2026-11-29"), and Title ("Physics Notes").
  - User clicks "Today" button: Current date is auto-formatted and inserted.
  - User toggles "Red margin line": Vertical line appears at the left margin.
  - User toggles "Page numbers": "1" appears centered at 34px from the page bottom.
  - User changes Margins to "Wide" / "Narrow": `.result` padding adjusts appropriately.

---

### Scenario 4: Paper Styles & Texture Rendering
- **Given**: Default paper is "White Paper 1".
- **When**: User selects:
  - "Notebook (Wide Ruled)": background shows repeating blue horizontal lines with red margin rule.
  - "Legal Pad": yellow sheet with notebook ruling appears.
  - "Dotted Paper": subtle dot grid pattern renders.
  - "Upload Custom Paper": file picker triggers and user's image is rendered as paper background.

---

### Scenario 5: Document & Image Export
- **Given**: Text rendered on page.
- **When**:
  - User clicks "Download Image":
    - Triggers JPEG download named `handwriting_{timestamp}_via_cleanroom.jpg`.
    - Image contains exact canvas rendering at 794x1123 px (or 1588x2246 px if 2x High Quality is enabled).
  - User clicks "Download PDF":
    - Triggers PDF download with standard A4 dimensions.
  - User clicks "Make It Look Scanned":
    - Applies realistic scanner rotation (0.7°), subtle paper texture noise, contrast adjustment, and downloads scanned PDF/image.

---

### Scenario 6: Responsive Breakpoints & Viewport Testing
- **Desktop (1440x900)**: 2-column layout (controls on left, sticky sheet on right).
- **Tablet (768x1024)**: Controls stacked above preview, preview scaled appropriately.
- **Mobile (375x812)**: Single-column scrollable layout, sheet preview scaled using `--scale: ~0.42` to fit viewport cleanly.
