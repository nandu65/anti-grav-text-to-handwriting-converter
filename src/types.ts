import { HandwritingProfile } from './lib/storage';

export type InputMode = 'text' | 'editor' | 'upload';

export type RealismLevel = 'off' | 'subtle' | 'natural' | 'messy';

export type MarginPreset = 'narrow' | 'normal' | 'wide';
export type SpacingPreset = 'tight' | 'normal' | 'loose' | 'wide';

export interface HandwritingFont {
  id?: string;
  name: string;
  family: string;
  category: string;
  styleCategory?: 'Cursive' | 'Casual' | 'Neat' | 'Messy' | 'Calligraphy';
  support?: string;
  joinsLetters?: boolean;
  weights?: number[];
  sampleText?: string;
  isCustom?: boolean;
  customProfileId?: string;
}

export interface PaperOption {
  id: string;
  name: string;
  type: 'procedural' | 'texture' | 'custom' | 'themed' | 'none';
  cssBackground?: string;
  textureUrl?: string;
  linePattern?: 'none' | 'ruled' | 'college' | 'grid' | 'dots';
}

export interface InkColorOption {
  id: string;
  name: string;
  value: string;
  hex: string;
}

export interface DocumentState {
  // Input
  mode: InputMode;
  text: string;
  editorHtml: string;
  uploadedFileName?: string;

  // Header Details
  headerName: string;
  headerDate: string;
  headerTitle: string;

  // Styling
  fontFamily: string;
  customFontName?: string;
  customFontUrl?: string;
  customProfileId?: string;
  customProfile?: HandwritingProfile | null;
  fontSize: number; // 12, 14, 16, 18, 20, 24
  inkColor: string; // hex
  paperId: string;
  customPaperUrl?: string;

  // Layout
  margin: MarginPreset;
  lineSpacing: SpacingPreset;
  wordSpacing: SpacingPreset;
  letterSpacing: SpacingPreset;
  showMarginLine: boolean;
  showPageNumbers: boolean;

  // Realism & Quality
  realism: RealismLevel;
  seed: number;
  highQuality: boolean;

  // Pagination & Preview Viewport
  pages: string[];
  currentPage: number;
  totalPages: number;
  zoomScale: number;
}
