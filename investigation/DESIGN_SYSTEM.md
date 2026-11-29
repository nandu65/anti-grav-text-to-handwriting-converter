# Design System: 10015.io Tool Design Language

## 1. Color Palette

### Primary & Brand Colors
- **Primary Accent**: `#474bff` (Vibrant Indigo/Blue)
- **Primary Hover**: `#3639d6`
- **Primary Focus Ring**: `rgba(71, 75, 255, 0.25)`
- **Secondary Accent**: `#dedede`

### Neutral & Background Gradients
- **Page Background**: `#f8f9fc`
- **Surface / Card Background**: `#ffffff`
- **Control Bar / Bed Background**: `#eef1f5`
- **Border Default**: `#e1e1ef`
- **Border Subtle**: `rgba(225, 225, 239, 0.7)`

### Typography & Text Colors
- **Heading Color**: `#26274b` (Deep Indigo Black)
- **Body Text**: `#4b4d75`
- **Muted Text / Placeholder**: `#8a8ca3`
- **Dark Black Ink**: `#000000`
- **Light Black Ink**: `#26274b`
- **Dark Blue Ink**: `#000f55`
- **Light Blue Ink**: `#011b96`
- **Dark Red Ink**: `#8c0e19`
- **Light Red Ink**: `#bb1422`
- **Margin Red Line**: `rgba(222, 92, 96, 0.75)`

## 2. Typography

- **UI Interface Font**: `Manrope`, `-apple-system`, `BlinkMacSystemFont`, `Segoe UI`, `Roboto`, `sans-serif`
- **UI Font Sizes**:
  - H1 Tool Title: `28px` / `32px` font-weight: `700`
  - Section Headings: `16px` font-weight: `600`
  - Input / Control Labels: `14px` font-weight: `500`
  - Small / Hints: `12px` font-weight: `400`
- **Handwriting Fonts Supported (42 Google Fonts)**:
  - English / Cursive: `Gloria Hallelujah`, `Schoolbell`, `Indie Flower`, `Cedarville Cursive`, `Caveat`, `Homemade Apple`, `Mansalva`, `Satisfy`, `Crafty Girls`, `Dancing Script`, `Permanent Marker`, `Patrick Hand`, `Pangolin`, `Handlee`, `Pacifico`, `Comic Neue`, `Swanky and Moo Moo`, `Sunshiney`, `Meddon`, `Fondamento`, `Dawning of a New Day`
  - Multilingual (Hindi, Marathi, Nepali, Devanagari): `Kalam`, `Playpen Sans Deva`, `Amita`, `Galada`
  - Bengali / Gujarati / Tamil / Telugu / Malayalam / Kannada: `Alkatra`, `Atma`, `Lakki Reddy`, `Kavivanar`, `Farsan`, `Akaya Kanadaka`, `Chilanka`
  - Arabic & Urdu: `Playpen Sans Arabic`, `Noto Nastaliq Urdu`, `Gulzar`
  - Korean / Japanese / Chinese / Thai: `Nanum Pen Script`, `Klee One`, `Ma Shan Zheng`, `Itim`, `Mali`

## 3. UI Component Specs

### Input Mode Switcher
- Horizontal segmented pill bar with 3 tabs: "Free Text", "Editor", "Upload"
- Active tab: `#474bff` background with white text or pill indicator
- Trailing action: "Reset" text button with reload icon

### Section Accordions
- Rounded cards (`border-radius: 8px`), subtle border `#e1e1ef`
- Header summary line with title in bold and subtitle with active selection (e.g. `Gloria Hallelujah, 16px, Dark Black, White Paper 1`)
- Chevron icon rotating 90° or 180° on expansion

### Paper Sheet Specifications
- Aspect Ratio: Standard A4 (`794px` wide by `1123px` tall at 96 DPI)
- Sheet Bed: Background `#eef1f5`, padding `12px`, border-radius `12px`
- Sheet Elevation: `box-shadow: 0 4px 16px rgba(71, 75, 255, 0.08)`
- Dynamic Responsive Scaling: CSS variable `--scale` calculated via container width (`scale = containerWidth / 794`)

### Buttons & Interactive Controls
- Primary button: Solid `#474bff`, text `#ffffff`, border-radius `8px`, height `48px`
- Secondary / Outline button: Border `1px solid #e1e1ef`, text `#26274b`, background `#ffffff`
- Switch toggles: Pill switch (`width: 44px, height: 24px`), active state `#474bff`
