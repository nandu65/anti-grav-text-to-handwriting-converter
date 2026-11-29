import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Upload,
  FileText,
  Sparkles,
  Check,
  AlertTriangle,
  RotateCcw,
  Sliders,
  Layers,
  Eye,
  Save,
  CheckCircle2,
  Trash2,
  PenTool,
  RefreshCw,
  Cpu,
  ChevronRight,
  Info,
} from 'lucide-react';
import { HandwritingProfile, CustomGlyphData, saveProfile, getAllProfiles } from '../lib/storage';

interface AICloneModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyProfile: (profile: HandwritingProfile) => void;
  initialProfile?: HandwritingProfile | null;
}

interface ExtractedGlyphResult {
  char: string;
  svgPath: string;
  viewBox: string;
  width: number;
  height: number;
  dataUrl?: string;
  confidence: number;
  isUncertain: boolean;
  updatedAt: number;
}

interface ExtractedVariation {
  variationIndex: number;
  svgPath: string;
  viewBox: string;
  dataUrl?: string;
  confidence: number;
  isUncertain: boolean;
}

type CharacterTab = 'all' | 'uppercase' | 'lowercase' | 'numbers' | 'punctuation' | 'uncertain';

export const AICloneModal: React.FC<AICloneModalProps> = ({
  isOpen,
  onClose,
  onApplyProfile,
  initialProfile,
}) => {
  // Upload and processing state
  const [file, setFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [referenceText, setReferenceText] = useState<string>(
    'The quick brown fox jumps over the lazy dog. Pack my box with five dozen liquor jugs. 0123456789'
  );
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressStep, setProgressStep] = useState<string>('');
  const [progressPercent, setProgressPercent] = useState<number>(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Preprocessing options
  const [options, setOptions] = useState({
    deskew: true,
    removeShadows: true,
    removeRuling: true,
    enhanceContrast: true,
  });

  // Extraction results state
  const [profileName, setProfileName] = useState<string>('My AI Handwriting Clone');
  const [profileId, setProfileId] = useState<string>(`ai_clone_${Date.now()}`);
  const [isExistingProfile, setIsExistingProfile] = useState<boolean>(false);
  const [generationMode, setGenerationMode] = useState<'font' | 'realistic'>('font');
  const [activeTab, setActiveTab] = useState<CharacterTab>('all');
  const [extractedGlyphs, setExtractedGlyphs] = useState<Record<string, ExtractedGlyphResult>>({});
  const [extractedVariations, setExtractedVariations] = useState<Record<string, ExtractedVariation[]>>({});
  const [extractedMetrics, setExtractedMetrics] = useState<{
    slant: number;
    strokeThickness: number;
    avgLineHeight: number;
    avgWordSpacing: number;
    avgCharSpacing: number;
    pageCount?: number;
    totalGlyphsFound?: number;
  }>({
    slant: 0,
    strokeThickness: 3.5,
    avgLineHeight: 32,
    avgWordSpacing: 12,
    avgCharSpacing: 2,
    pageCount: 1,
    totalGlyphsFound: 0,
  });

  // Live preview state
  const [previewText, setPreviewText] = useState<string>(
    'The quick brown fox jumps over the lazy dog.\n0123456789 - All characters extracted accurately!'
  );
  const [savedSuccess, setSavedSuccess] = useState<string | null>(null);

  // Quick edit/redraw character modal
  const [editingChar, setEditingChar] = useState<string | null>(null);
  const editCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Load initial profile if provided
  useEffect(() => {
    if (initialProfile) {
      setProfileName(initialProfile.name);
      setProfileId(initialProfile.id);
      setIsExistingProfile(true);
      if (initialProfile.glyphs) {
        setExtractedGlyphs(initialProfile.glyphs as any);
      }
      if (initialProfile.characterVariations) {
        setExtractedVariations(initialProfile.characterVariations as any);
      }
      if (initialProfile.aiMetrics) {
        setExtractedMetrics((prev) => ({ ...prev, ...initialProfile.aiMetrics }));
      }
    } else {
      setProfileName(`My AI Handwriting ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`);
      setProfileId(`ai_clone_${Date.now()}`);
      setIsExistingProfile(false);
    }
  }, [initialProfile, isOpen]);

  if (!isOpen) return null;

  // Handle file selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      setErrorMsg(null);
      if (selected.type.startsWith('image/')) {
        const url = URL.createObjectURL(selected);
        setFilePreview(url);
      } else {
        setFilePreview(null);
      }
    }
  };

  // Run AI extraction pipeline via FastAPI backend
  const handleStartExtraction = async () => {
    if (!file) {
      setErrorMsg('Please select a handwritten PDF or scanned image first.');
      return;
    }

    setIsProcessing(true);
    setErrorMsg(null);
    setProgressPercent(15);
    setProgressStep('Uploading document & initializing computer vision engine...');

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('options', JSON.stringify(options));
      formData.append('referenceText', referenceText);

      // Simulate intermediate progress stages for smooth UX
      const progressTimer1 = setTimeout(() => {
        setProgressPercent(40);
        setProgressStep('Deskewing pages & removing illumination shadows...');
      }, 600);

      const progressTimer2 = setTimeout(() => {
        setProgressPercent(70);
        setProgressStep('Filtering notebook ruling lines & segmenting characters...');
      }, 1400);

      const progressTimer3 = setTimeout(() => {
        setProgressPercent(88);
        setProgressStep('Tracing character contours, computing slant & generating SVG paths...');
      }, 2200);

      const res = await fetch('http://127.0.0.1:3002/api/clone/extract', {
        method: 'POST',
        body: formData,
      });

      clearTimeout(progressTimer1);
      clearTimeout(progressTimer2);
      clearTimeout(progressTimer3);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({ detail: 'Failed to process document' }));
        throw new Error(errData.detail || 'Extraction failed');
      }

      const data = await res.json();
      setProgressPercent(100);
      setProgressStep('Extraction complete!');

      if (data.primaryGlyphs) {
        setExtractedGlyphs(data.primaryGlyphs);
      }
      if (data.characterVariations) {
        setExtractedVariations(data.characterVariations);
      }
      if (data.metrics) {
        setExtractedMetrics({
          slant: data.metrics.slant || 0,
          strokeThickness: data.metrics.strokeThickness || 3.5,
          avgLineHeight: data.metrics.avgLineHeight || 32,
          avgWordSpacing: data.metrics.avgWordSpacing || 12,
          avgCharSpacing: data.metrics.avgCharSpacing || 2,
          pageCount: data.pageCount || 1,
          totalGlyphsFound: data.totalGlyphsFound || 0,
        });
      }
      if (data.previewImageUrl) {
        setFilePreview(data.previewImageUrl);
      }
    } catch (err: any) {
      console.error('AI extraction error:', err);
      setErrorMsg(err.message || 'Error communicating with AI Clone server on port 3002.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Build profile object from current workbench state
  const buildCurrentProfile = (newId?: string): HandwritingProfile => {
    return {
      id: newId || profileId,
      name: profileName.trim() || 'My AI Handwriting Clone',
      createdAt: initialProfile?.createdAt || Date.now(),
      updatedAt: Date.now(),
      isAiCloned: true,
      glyphs: extractedGlyphs as unknown as Record<string, CustomGlyphData>,
      characterVariations: extractedVariations as unknown as Record<string, CustomGlyphData[]>,
      metrics: {
        charSpacing: Math.round(extractedMetrics.avgCharSpacing),
        wordSpacing: Math.round(extractedMetrics.avgWordSpacing),
        scaleRatio: 1.0,
        baselineOffset: 0,
        slant: extractedMetrics.slant,
        strokeWidth: Math.max(10, Math.min(26, Math.round(extractedMetrics.strokeThickness * 4.5))),
      },
      aiMetrics: extractedMetrics,
    };
  };

  // 1. Save Handwriting
  const handleSaveHandwriting = async () => {
    try {
      const profile = buildCurrentProfile();
      await saveProfile(profile);
      setSavedSuccess(`Handwriting "${profile.name}" saved successfully!`);
      setTimeout(() => setSavedSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save profile');
    }
  };

  // 2. Save & Apply
  const handleSaveAndApply = async () => {
    try {
      const profile = buildCurrentProfile();
      await saveProfile(profile);
      onApplyProfile(profile);
      setSavedSuccess(`Applied "${profile.name}" to paper!`);
      setTimeout(() => {
        setSavedSuccess(null);
        onClose();
      }, 600);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save and apply profile');
    }
  };

  // 3. Update Handwriting
  const handleUpdateHandwriting = async () => {
    try {
      const profile = buildCurrentProfile(profileId);
      await saveProfile(profile);
      setSavedSuccess(`Updated "${profile.name}"!`);
      setTimeout(() => setSavedSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to update profile');
    }
  };

  // 4. Save as New
  const handleSaveAsNew = async () => {
    try {
      const newId = `ai_clone_${Date.now()}`;
      const newName = `${profileName} (Copy)`;
      const profile = buildCurrentProfile(newId);
      profile.name = newName;
      await saveProfile(profile);
      setProfileId(newId);
      setProfileName(newName);
      setIsExistingProfile(true);
      setSavedSuccess(`Saved as new profile "${newName}"!`);
      setTimeout(() => setSavedSuccess(null), 3000);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to save as new profile');
    }
  };

  // Filter extracted glyphs according to active category tab
  const getFilteredCharacters = (): string[] => {
    const keys = Object.keys(extractedGlyphs);
    if (activeTab === 'all') return keys;
    if (activeTab === 'uppercase') return keys.filter((c) => /^[A-Z]$/.test(c));
    if (activeTab === 'lowercase') return keys.filter((c) => /^[a-z]$/.test(c));
    if (activeTab === 'numbers') return keys.filter((c) => /^[0-9]$/.test(c));
    if (activeTab === 'uncertain') return keys.filter((c) => extractedGlyphs[c]?.isUncertain);
    if (activeTab === 'punctuation') return keys.filter((c) => !/^[A-Za-z0-9]$/.test(c));
    return keys;
  };

  // Switch preferred variation for a character
  const handleSelectVariation = (char: string, varIdx: number) => {
    const vars = extractedVariations[char];
    if (vars && vars[varIdx]) {
      const chosen = vars[varIdx];
      setExtractedGlyphs((prev) => ({
        ...prev,
        [char]: {
          ...prev[char],
          svgPath: chosen.svgPath,
          viewBox: chosen.viewBox,
          dataUrl: chosen.dataUrl,
          confidence: chosen.confidence,
          isUncertain: chosen.isUncertain,
          updatedAt: Date.now(),
        },
      }));
    }
  };

  // Delete a character glyph
  const handleDeleteChar = (char: string) => {
    const next = { ...extractedGlyphs };
    delete next[char];
    setExtractedGlyphs(next);
  };

  // Quick edit/redraw canvas handling
  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = editCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    setIsDrawing(true);
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.beginPath();
    ctx.moveTo(x, y);
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = editCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    ctx.lineWidth = 14;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#000000';
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    setIsDrawing(false);
  };

  const handleSaveDrawnChar = () => {
    if (!editingChar) return;
    const canvas = editCanvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');

    setExtractedGlyphs((prev) => ({
      ...prev,
      [editingChar]: {
        char: editingChar,
        svgPath: '', // Canvas image fallback
        viewBox: '0 0 300 300',
        width: 60,
        height: 60,
        dataUrl,
        confidence: 1.0,
        isUncertain: false,
        updatedAt: Date.now(),
      },
    }));
    setEditingChar(null);
  };

  const charsCount = Object.keys(extractedGlyphs).length;
  const filteredChars = getFilteredCharacters();
  const uncertainCount = Object.values(extractedGlyphs).filter((g) => g.isUncertain).length;

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 md:p-6 overflow-y-auto">
      <div className="bg-white rounded-2xl shadow-2xl border border-gray-100 w-full max-w-6xl max-h-[94vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200 flex items-center justify-between bg-gradient-to-r from-blue-50/80 via-indigo-50/40 to-purple-50/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center shadow-md shadow-blue-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold text-gray-900 tracking-tight">
                  AI Handwriting Clone – Import from PDF
                </h2>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-100 text-blue-700 border border-blue-200">
                  CV & PyTorch
                </span>
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700 border border-emerald-200 flex items-center gap-1">
                  <Cpu className="w-3 h-3" /> Local Engine
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Upload handwritten PDFs or scanned notebook pages to extract character variations and clone your handwriting.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-xl transition-colors"
            title="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Saved Success Toast */}
        {savedSuccess && (
          <div className="bg-emerald-500 text-white px-6 py-2.5 text-sm font-medium flex items-center gap-2 justify-center shadow-inner animate-in slide-in-from-top">
            <CheckCircle2 className="w-4 h-4" />
            {savedSuccess}
          </div>
        )}

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Section 1: Upload & Preprocessing Settings */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-gray-50/80 p-5 rounded-2xl border border-gray-200">
            {/* Upload Area */}
            <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  1. Upload Handwritten Document
                </label>
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all flex flex-col items-center justify-center min-h-[160px] ${
                    file
                      ? 'border-blue-400 bg-blue-50/40 hover:bg-blue-50/60'
                      : 'border-gray-300 hover:border-blue-400 hover:bg-white bg-white/60'
                  }`}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".pdf,image/png,image/jpeg,image/jpg"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {file ? (
                    <div className="flex flex-col items-center text-center">
                      <FileText className="w-10 h-10 text-blue-600 mb-2" />
                      <span className="text-sm font-bold text-gray-800 break-all max-w-[260px]">
                        {file.name}
                      </span>
                      <span className="text-xs text-gray-500 mt-1">
                        {(file.size / 1024 / 1024).toFixed(2)} MB • Click to replace
                      </span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center text-center">
                      <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mb-2">
                        <Upload className="w-6 h-6" />
                      </div>
                      <span className="text-sm font-semibold text-gray-800">
                        Drop handwritten PDF or scan here
                      </span>
                      <span className="text-xs text-gray-500 mt-1">
                        Supports PDF (multi-page), JPG, PNG at 300 DPI
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Progress Bar when processing */}
              {isProcessing && (
                <div className="space-y-2 bg-white p-3 rounded-xl border border-blue-200 shadow-sm animate-pulse">
                  <div className="flex justify-between text-xs font-semibold text-blue-700">
                    <span>{progressStep}</span>
                    <span>{progressPercent}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Error message */}
              {errorMsg && (
                <div className="p-3 bg-red-50 text-red-700 text-xs rounded-xl border border-red-200 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}
            </div>

            {/* Preprocessing Options & Configuration */}
            <div className="lg:col-span-7 flex flex-col justify-between space-y-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-2">
                  2. Computer Vision Preprocessing Options
                </label>
                <div className="grid grid-cols-2 gap-2.5">
                  <label className="flex items-center gap-2.5 p-2.5 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-blue-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={options.deskew}
                      onChange={(e) => setOptions({ ...options, deskew: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="text-xs font-semibold text-gray-800">Deskew Page</div>
                      <div className="text-[10px] text-gray-500">Auto-align page tilt angle</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2.5 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-blue-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={options.removeShadows}
                      onChange={(e) => setOptions({ ...options, removeShadows: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="text-xs font-semibold text-gray-800">Remove Shadows</div>
                      <div className="text-[10px] text-gray-500">Normalize camera illumination</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2.5 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-blue-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={options.removeRuling}
                      onChange={(e) => setOptions({ ...options, removeRuling: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="text-xs font-semibold text-gray-800">Remove Notebook Lines</div>
                      <div className="text-[10px] text-gray-500">Mask blue/red paper ruling lines</div>
                    </div>
                  </label>

                  <label className="flex items-center gap-2.5 p-2.5 bg-white rounded-xl border border-gray-200 cursor-pointer hover:border-blue-300 transition-colors">
                    <input
                      type="checkbox"
                      checked={options.enhanceContrast}
                      onChange={(e) => setOptions({ ...options, enhanceContrast: e.target.checked })}
                      className="rounded text-blue-600 focus:ring-blue-500"
                    />
                    <div>
                      <div className="text-xs font-semibold text-gray-800">Enhance Contrast</div>
                      <div className="text-[10px] text-gray-500">Sharpen ink stroke contours</div>
                    </div>
                  </label>
                </div>
              </div>

              {/* Optional Reference Text Input */}
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1 flex items-center justify-between">
                  <span>Reference Document Text (Optional transcript)</span>
                  <span className="text-[11px] text-gray-400 font-normal">Assists character mapping</span>
                </label>
                <input
                  type="text"
                  value={referenceText}
                  onChange={(e) => setReferenceText(e.target.value)}
                  placeholder="e.g. The quick brown fox jumps over the lazy dog..."
                  className="w-full text-xs px-3 py-2 bg-white rounded-xl border border-gray-200 focus:ring-2 focus:ring-blue-500 outline-none text-gray-700"
                />
              </div>

              {/* Action Button to extract */}
              <button
                onClick={handleStartExtraction}
                disabled={isProcessing || !file}
                className="w-full py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-bold text-sm shadow-md shadow-blue-500/20 hover:from-blue-700 hover:to-indigo-700 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isProcessing ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    Extracting Handwriting Style...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    Analyze & Extract Handwriting Style
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Section 2: Review & Correction Workbench */}
          {charsCount > 0 && (
            <div className="space-y-6">
              {/* Style Metrics & Generation Mode Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4 p-4 bg-gradient-to-r from-blue-50/60 to-indigo-50/40 rounded-xl border border-blue-100">
                <div className="flex flex-wrap items-center gap-4 text-xs">
                  <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                    <span className="text-gray-500 font-medium">Extracted Glyphs:</span>
                    <span className="font-bold text-blue-700">{charsCount} characters</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                    <span className="text-gray-500 font-medium">Writing Slant:</span>
                    <span className="font-bold text-gray-800">{extractedMetrics.slant}°</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                    <span className="text-gray-500 font-medium">Stroke Thickness:</span>
                    <span className="font-bold text-gray-800">{extractedMetrics.strokeThickness} px</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-white px-3 py-1.5 rounded-lg border border-gray-200">
                    <span className="text-gray-500 font-medium">Avg Line Height:</span>
                    <span className="font-bold text-gray-800">{extractedMetrics.avgLineHeight} px</span>
                  </div>
                </div>

                {/* Mode Selector */}
                <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-gray-200 shadow-sm text-xs">
                  <button
                    onClick={() => setGenerationMode('font')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      generationMode === 'font'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    Custom Font Mode (Vector SVG)
                  </button>
                  <button
                    onClick={() => setGenerationMode('realistic')}
                    className={`px-3 py-1.5 rounded-lg font-bold transition-all ${
                      generationMode === 'realistic'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    AI Realistic Mode (Fluid Synthesis)
                  </button>
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div className="flex items-center justify-between border-b border-gray-200 pb-2">
                <div className="flex items-center gap-1 overflow-x-auto">
                  {(
                    [
                      { id: 'all', label: 'All Characters', count: charsCount },
                      {
                        id: 'uppercase',
                        label: 'Uppercase',
                        count: Object.keys(extractedGlyphs).filter((c) => /^[A-Z]$/.test(c)).length,
                      },
                      {
                        id: 'lowercase',
                        label: 'Lowercase',
                        count: Object.keys(extractedGlyphs).filter((c) => /^[a-z]$/.test(c)).length,
                      },
                      {
                        id: 'numbers',
                        label: 'Numbers',
                        count: Object.keys(extractedGlyphs).filter((c) => /^[0-9]$/.test(c)).length,
                      },
                      {
                        id: 'punctuation',
                        label: 'Symbols',
                        count: Object.keys(extractedGlyphs).filter((c) => !/^[A-Za-z0-9]$/.test(c)).length,
                      },
                      {
                        id: 'uncertain',
                        label: 'Needs Review',
                        count: uncertainCount,
                        badge: uncertainCount > 0,
                      },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id as CharacterTab)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 ${
                        activeTab === tab.id
                          ? 'bg-gray-900 text-white shadow-sm'
                          : 'text-gray-600 hover:bg-gray-100'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                          tab.id === 'uncertain' && tab.count > 0
                            ? 'bg-amber-500 text-white'
                            : activeTab === tab.id
                            ? 'bg-gray-700 text-white'
                            : 'bg-gray-200 text-gray-700'
                        }`}
                      >
                        {tab.count}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="text-xs text-gray-500">
                  Showing <span className="font-bold text-gray-800">{filteredChars.length}</span> characters
                </div>
              </div>

              {/* Characters Review Grid */}
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 max-h-[360px] overflow-y-auto p-1">
                {filteredChars.map((char) => {
                  const glyph = extractedGlyphs[char];
                  const variations = extractedVariations[char] || [];
                  const isUncertain = glyph?.isUncertain;

                  return (
                    <div
                      key={char}
                      className={`relative bg-white rounded-xl border p-2.5 flex flex-col items-center justify-between transition-all hover:shadow-md group ${
                        isUncertain ? 'border-amber-400 bg-amber-50/20' : 'border-gray-200 hover:border-blue-400'
                      }`}
                    >
                      {/* Character Label & Confidence Header */}
                      <div className="w-full flex items-center justify-between mb-1">
                        <span className="text-xs font-black text-gray-800 bg-gray-100 px-1.5 py-0.5 rounded">
                          {char}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1 rounded flex items-center gap-0.5 ${
                            isUncertain
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-emerald-100 text-emerald-800'
                          }`}
                          title={`Confidence: ${(glyph?.confidence * 100).toFixed(0)}%`}
                        >
                          {isUncertain && <AlertTriangle className="w-2.5 h-2.5" />}
                          {(glyph?.confidence * 100).toFixed(0)}%
                        </span>
                      </div>

                      {/* SVG or Image Preview */}
                      <div className="w-14 h-14 my-1 flex items-center justify-center bg-gray-50 rounded-lg overflow-hidden border border-gray-100">
                        {glyph.svgPath ? (
                          <svg viewBox={glyph.viewBox || '0 0 400 400'} className="w-12 h-12 text-gray-900">
                            <path
                              d={glyph.svgPath}
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="18"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                            />
                          </svg>
                        ) : glyph.dataUrl ? (
                          <img
                            src={glyph.dataUrl}
                            alt={char}
                            className="max-h-12 max-w-12 object-contain"
                          />
                        ) : (
                          <span className="text-gray-300 font-bold">{char}</span>
                        )}
                      </div>

                      {/* Multi-Variation Mini Selectors */}
                      {variations.length > 1 && (
                        <div className="flex items-center gap-1 mt-1">
                          {variations.map((v, vIdx) => (
                            <button
                              key={vIdx}
                              onClick={() => handleSelectVariation(char, vIdx)}
                              className="text-[9px] w-4 h-4 rounded bg-gray-100 hover:bg-blue-600 hover:text-white transition-colors font-medium flex items-center justify-center text-gray-600"
                              title={`Select variation #${vIdx + 1}`}
                            >
                              {vIdx + 1}
                            </button>
                          ))}
                        </div>
                      )}

                      {/* Hover action overlay */}
                      <div className="absolute inset-0 bg-white/90 backdrop-blur-[2px] rounded-xl flex items-center justify-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => {
                            setEditingChar(char);
                            setTimeout(() => {
                              const canvas = editCanvasRef.current;
                              if (canvas) {
                                const ctx = canvas.getContext('2d');
                                ctx?.clearRect(0, 0, canvas.width, canvas.height);
                              }
                            }, 50);
                          }}
                          className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-colors"
                          title="Redraw character"
                        >
                          <PenTool className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteChar(char)}
                          className="p-1.5 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
                          title="Delete character"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Real-time Live Sentence Preview */}
              <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-blue-600" /> Live Cloned Handwriting Preview
                  </label>
                  <span className="text-[11px] text-gray-500">
                    Type below to test cloned handwriting in real time
                  </span>
                </div>
                <input
                  type="text"
                  value={previewText}
                  onChange={(e) => setPreviewText(e.target.value)}
                  className="w-full text-xs px-3 py-1.5 bg-white rounded-xl border border-gray-200 outline-none focus:ring-2 focus:ring-blue-500 text-gray-700"
                />

                {/* Rendered Preview Box */}
                <div className="p-4 bg-white rounded-xl border border-gray-200 min-h-[90px] flex items-center flex-wrap gap-x-3 gap-y-2 font-handwriting select-none shadow-inner overflow-x-auto">
                  {previewText.split(' ').map((word, wIdx) => (
                    <span key={wIdx} className="inline-flex items-center align-baseline">
                      {word.split('').map((c, cIdx) => {
                        const glyph = extractedGlyphs[c];
                        const vars = extractedVariations[c] || [];
                        const activeSvg = vars.length > 0 ? vars[(wIdx + cIdx) % vars.length].svgPath : glyph?.svgPath;

                        if (activeSvg) {
                          return (
                            <span
                              key={cIdx}
                              className="inline-flex items-center justify-center align-baseline"
                              style={{
                                height: '28px',
                                display: 'inline-flex',
                                transform: `rotate(${((wIdx * 7 + cIdx * 3) % 5) - 2}deg)`,
                              }}
                            >
                              <svg viewBox="0 0 400 400" className="h-full w-auto text-blue-900">
                                <path
                                  d={activeSvg}
                                  fill="none"
                                  stroke="currentColor"
                                  strokeWidth="20"
                                  strokeLinecap="round"
                                  strokeLinejoin="round"
                                />
                              </svg>
                            </span>
                          );
                        }

                        if (glyph?.dataUrl) {
                          return (
                            <img
                              key={cIdx}
                              src={glyph.dataUrl}
                              alt={c}
                              className="h-7 w-auto object-contain inline-block"
                            />
                          );
                        }

                        return (
                          <span key={cIdx} className="text-xl text-gray-800 font-sans">
                            {c}
                          </span>
                        );
                      })}
                    </span>
                  ))}
                </div>
              </div>

              {/* Profile Name & 4 Action Buttons */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-2 border-t border-gray-200">
                <div className="flex-1 max-w-sm">
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">
                    Handwriting Profile Name
                  </label>
                  <input
                    type="text"
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                    placeholder="e.g. My Scanned Notes Handwriting"
                    className="w-full text-xs font-semibold px-3 py-2 bg-gray-50 rounded-xl border border-gray-200 focus:bg-white focus:ring-2 focus:ring-blue-500 outline-none text-gray-800"
                  />
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {/* 1. Save Handwriting */}
                  <button
                    onClick={handleSaveHandwriting}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Handwriting
                  </button>

                  {/* 2. Update Handwriting (if existing) */}
                  {isExistingProfile && (
                    <button
                      onClick={handleUpdateHandwriting}
                      className="px-3.5 py-2 rounded-xl text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 transition-colors flex items-center gap-1.5"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Update Handwriting
                    </button>
                  )}

                  {/* 3. Save as New */}
                  <button
                    onClick={handleSaveAsNew}
                    className="px-3.5 py-2 rounded-xl text-xs font-bold text-purple-700 bg-purple-50 hover:bg-purple-100 border border-purple-200 transition-colors flex items-center gap-1.5"
                  >
                    <Layers className="w-3.5 h-3.5" />
                    Save as New
                  </button>

                  {/* 4. Save & Apply */}
                  <button
                    onClick={handleSaveAndApply}
                    className="px-5 py-2 rounded-xl text-xs font-bold text-white bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-500/20 transition-all flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    Save & Apply to Paper
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Inline Quick Redraw Modal */}
        {editingChar && (
          <div className="fixed inset-0 z-60 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-gray-200 p-5 max-w-sm w-full space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-gray-900">
                  Redraw Character: <span className="text-blue-600 text-lg">{editingChar}</span>
                </h3>
                <button
                  onClick={() => setEditingChar(null)}
                  className="p-1 text-gray-400 hover:text-gray-700 rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="border-2 border-dashed border-gray-300 rounded-xl flex items-center justify-center bg-gray-50">
                <canvas
                  ref={editCanvasRef}
                  width={260}
                  height={260}
                  onMouseDown={startDrawing}
                  onMouseMove={draw}
                  onMouseUp={stopDrawing}
                  onMouseLeave={stopDrawing}
                  className="cursor-crosshair bg-white rounded-lg shadow-inner"
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => {
                    const canvas = editCanvasRef.current;
                    if (canvas) {
                      const ctx = canvas.getContext('2d');
                      ctx?.clearRect(0, 0, canvas.width, canvas.height);
                    }
                  }}
                  className="px-3 py-1.5 rounded-lg text-xs font-bold text-gray-600 hover:bg-gray-100 flex items-center gap-1"
                >
                  <RotateCcw className="w-3.5 h-3.5" /> Clear
                </button>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setEditingChar(null)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:bg-gray-100"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveDrawnChar}
                    className="px-4 py-1.5 rounded-lg text-xs font-bold text-white bg-blue-600 hover:bg-blue-700"
                  >
                    Update Character
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};