import React, { useState, useRef, useEffect } from 'react';
import { PenTool, Undo2, Trash2, CheckCircle2, Download, Sparkles, ArrowRight, RefreshCw } from 'lucide-react';

interface FontBuilderModuleProps {
  onApplyFontToHandwriting?: (fontData: { name: string; glyphs: Record<string, string> }) => void;
  onSwitchTab?: (tab: string) => void;
  onOpenAIClone?: () => void;
}

const ALPHABETS = {
  latin: {
    name: 'Latin',
    uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
    lowercase: 'abcdefghijklmnopqrstuvwxyz'.split(''),
    numbers: '0123456789'.split(''),
    punctuation: '!?,.-:;()\'"&@#%'.split(''),
  },
  cyrillic: {
    name: 'Cyrillic',
    uppercase: 'АБВГДЕЁЖЗИЙКЛМНОПРСТУФХЦЧШЩЪЫЬЭЮЯ'.split(''),
    lowercase: 'абвгдеёжзийклмнопрстуфхцчшщъыьэюя'.split(''),
    numbers: '0123456789'.split(''),
    punctuation: '!?,.-:;()\'"'.split(''),
  },
  greek: {
    name: 'Greek',
    uppercase: 'ΑΒΓΔΕΖΗΘΙΚΛΜΝΞΟΠΡΣΤΥΦΧΨΩ'.split(''),
    lowercase: 'αβγδεζηθικλμνξοπρστυφχψω'.split(''),
    numbers: '0123456789'.split(''),
    punctuation: '!?,.-:;()'.split(''),
  },
  hebrew: {
    name: 'Hebrew',
    uppercase: 'אבגדהוזחטיכלמנסעפצקרשת'.split(''),
    lowercase: 'אבגדהוזחטיכלמנסעפצקרשת'.split(''),
    numbers: '0123456789'.split(''),
    punctuation: '!?,.-:;()'.split(''),
  },
};

type AlphabetKey = keyof typeof ALPHABETS;
type CategoryKey = 'uppercase' | 'lowercase' | 'numbers' | 'punctuation';

export const FontBuilderModule: React.FC<FontBuilderModuleProps> = ({
  onApplyFontToHandwriting,
  onSwitchTab,
  onOpenAIClone,
}) => {
  const [activeAlphabet, setActiveAlphabet] = useState<AlphabetKey>('latin');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('uppercase');
  const [selectedChar, setSelectedChar] = useState<string>('A');
  const [strokeWidth, setStrokeWidth] = useState<number>(4);
  const [smooth, setSmooth] = useState<boolean>(true);
  const [glyphs, setGlyphs] = useState<Record<string, string>>({});
  const [previewSentence, setPreviewSentence] = useState<string>('The quick brown fox jumps over the lazy dog.');

  // Canvas drawing state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [history, setHistory] = useState<ImageData[]>([]);

  // Update selected character when category or alphabet changes
  useEffect(() => {
    const chars = ALPHABETS[activeAlphabet][activeCategory];
    if (!chars.includes(selectedChar)) {
      setSelectedChar(chars[0] || 'A');
    }
  }, [activeAlphabet, activeCategory]);

  // Load existing glyph onto canvas when selected character changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Reset canvas and history
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setHistory([]);

    const existingDataUrl = glyphs[selectedChar];
    if (existingDataUrl) {
      const img = new Image();
      img.onload = () => {
        ctx.drawImage(img, 0, 0);
        saveCanvasState();
      };
      img.src = existingDataUrl;
    }
  }, [selectedChar]);

  const saveCanvasState = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    try {
      const state = ctx.getImageData(0, 0, canvas.width, canvas.height);
      setHistory((prev) => [...prev.slice(-15), state]);
    } catch {
      // ignore
    }
  };

  const getCanvasCoordinates = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  };

  const startDrawing = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveCanvasState();
    setIsDrawing(true);

    const { x, y } = getCanvasCoordinates(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = '#181920';
  };

  const draw = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getCanvasCoordinates(e);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Automatically store glyph
    const dataUrl = canvas.toDataURL('image/png');
    setGlyphs((prev) => ({
      ...prev,
      [selectedChar]: dataUrl,
    }));
  };

  const handleUndo = () => {
    const canvas = canvasRef.current;
    if (!canvas || history.length === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const newHistory = [...history];
    newHistory.pop(); // discard current state
    const previousState = newHistory[newHistory.length - 1];

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    if (previousState) {
      ctx.putImageData(previousState, 0, 0);
      setGlyphs((prev) => ({
        ...prev,
        [selectedChar]: canvas.toDataURL('image/png'),
      }));
    } else {
      setGlyphs((prev) => {
        const copy = { ...prev };
        delete copy[selectedChar];
        return copy;
      });
    }
    setHistory(newHistory);
  };

  const handleClear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    saveCanvasState();
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setGlyphs((prev) => {
      const copy = { ...prev };
      delete copy[selectedChar];
      return copy;
    });
  };

  const handleApplyToHandwriting = () => {
    if (Object.keys(glyphs).length === 0) {
      alert('Please draw at least one letter before applying to the converter.');
      return;
    }
    if (onApplyFontToHandwriting) {
      onApplyFontToHandwriting({
        name: 'My Custom Handwriting Font',
        glyphs,
      });
    }
    if (onSwitchTab) {
      onSwitchTab('handwriting');
    }
  };

  const handleDownloadGlyphsJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(glyphs, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', 'my_custom_handwriting_glyphs.json');
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const currentChars = ALPHABETS[activeAlphabet][activeCategory];
  const drawnCount = Object.keys(glyphs).length;

  return (
    <div className="space-y-6">
      {/* AI Handwriting Clone Callout Card */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white p-5 rounded-2xl shadow-lg flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-base">AI Handwriting Clone – Import from PDF / Scan</h3>
              <span className="bg-amber-400 text-gray-900 text-[10px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider">
                New Feature
              </span>
            </div>
            <p className="text-xs text-blue-100 mt-0.5">
              Have scanned notes or a handwritten PDF? Let our local AI engine deskew, extract multiple character variations, and build your custom font automatically!
            </p>
          </div>
        </div>
        <button
          onClick={onOpenAIClone}
          className="whitespace-nowrap px-5 py-2.5 rounded-xl bg-white text-blue-700 hover:bg-blue-50 font-bold text-xs shadow-md transition-all flex items-center gap-2 flex-shrink-0"
        >
          <Sparkles className="w-4 h-4 text-blue-600" />
          Import Handwriting from PDF
        </button>
      </div>

      {/* Top Banner / Description */}
      <div className="bg-gradient-to-r from-indigo-50 to-purple-50 p-6 rounded-2xl border border-indigo-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-700 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Module 2: Handwriting to Font
          </span>
          <h2 className="text-xl font-bold text-[#26274b]">Draw Your Own Handwriting Font</h2>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Draw characters on the guide canvas. Your custom glyphs are synthesized into a custom handwriting model that can be directly applied to the Handwriting Converter or exported.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleApplyToHandwriting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#474bff] hover:bg-[#383be0] text-white font-semibold text-sm shadow-md transition-all"
          >
            Use in Converter
            <ArrowRight className="w-4 h-4" />
          </button>
          <button
            onClick={handleDownloadGlyphsJson}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-sm transition-all"
          >
            <Download className="w-4 h-4 text-gray-500" />
            Export JSON
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls & Selector, Right Drawing Canvas & Live Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Col: Alphabet Selection & Character Grid */}
        <div className="lg:col-span-6 space-y-5">
          {/* Alphabet Tabs */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">Select Alphabet</div>
            <div className="grid grid-cols-4 gap-2">
              {(Object.keys(ALPHABETS) as AlphabetKey[]).map((key) => (
                <button
                  key={key}
                  onClick={() => setActiveAlphabet(key)}
                  className={`py-2 px-3 rounded-lg text-xs font-bold transition-all text-center ${
                    activeAlphabet === key
                      ? 'bg-[#474bff] text-white shadow-sm'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {ALPHABETS[key].name}
                </button>
              ))}
            </div>

            {/* Category Filter */}
            <div className="text-xs font-bold text-gray-500 uppercase tracking-wider mt-4 mb-2">Category</div>
            <div className="grid grid-cols-4 gap-2">
              {(['uppercase', 'lowercase', 'numbers', 'punctuation'] as CategoryKey[]).map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={`py-1.5 px-2 rounded-lg text-xs font-medium capitalize transition-all text-center ${
                    activeCategory === cat
                      ? 'bg-indigo-50 border border-indigo-200 text-indigo-700 font-bold'
                      : 'bg-gray-50 border border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Character Matrix */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-semibold text-gray-700">Select Character to Draw</span>
              <span className="text-xs font-medium text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">
                {drawnCount} drawn glyphs
              </span>
            </div>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 max-h-[300px] overflow-y-auto p-1">
              {currentChars.map((char) => {
                const isDrawn = Boolean(glyphs[char]);
                const isSelected = selectedChar === char;
                return (
                  <button
                    key={char}
                    onClick={() => setSelectedChar(char)}
                    className={`h-12 flex flex-col items-center justify-center rounded-xl border relative font-medium transition-all ${
                      isSelected
                        ? 'border-[#474bff] bg-indigo-50/50 shadow-sm ring-2 ring-indigo-300'
                        : isDrawn
                        ? 'border-emerald-300 bg-emerald-50/30 text-emerald-800'
                        : 'border-gray-200 bg-white text-gray-800 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <span className="text-lg leading-none">{char}</span>
                    {isDrawn && (
                      <span className="absolute top-1 right-1 w-2 h-2 rounded-full bg-emerald-500 ring-1 ring-white" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Live Typing Preview with Drawn Glyphs */}
          <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-gray-700">Live Preview with Your Glyphs</span>
              <button
                onClick={() => setPreviewSentence('The quick brown fox jumps over the lazy dog.')}
                className="text-xs text-indigo-600 hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reset Text
              </button>
            </div>
            <input
              type="text"
              value={previewSentence}
              onChange={(e) => setPreviewSentence(e.target.value)}
              placeholder="Type something to preview your handwriting..."
              className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <div className="p-4 bg-[#fbfbfb] rounded-xl border border-gray-200 min-h-[90px] flex flex-wrap items-baseline gap-x-1.5 gap-y-2">
              {previewSentence.split('').map((char, idx) => {
                const customGlyph = glyphs[char];
                if (customGlyph) {
                  return (
                    <img
                      key={idx}
                      src={customGlyph}
                      alt={char}
                      className="inline-block h-8 w-auto object-contain align-baseline"
                    />
                  );
                }
                return (
                  <span
                    key={idx}
                    className="inline-block text-xl font-handwriting text-gray-800 leading-none align-baseline"
                    style={{ fontFamily: "'Gloria Hallelujah', cursive" }}
                  >
                    {char === ' ' ? '\u00A0' : char}
                  </span>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Col: Interactive Drawing Board with Guidelines */}
        <div className="lg:col-span-6 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-bold text-[#26274b]">
                Draw glyph: <span className="text-[#474bff] font-extrabold text-2xl ml-1">{selectedChar}</span>
              </h3>
              <p className="text-xs text-gray-500">Stay within the dashed guidelines for natural vertical alignment.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleUndo}
                title="Undo last stroke"
                className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
              >
                <Undo2 className="w-4 h-4" />
              </button>
              <button
                onClick={handleClear}
                title="Clear canvas"
                className="p-2 rounded-lg bg-gray-100 hover:bg-rose-50 text-gray-700 hover:text-rose-600 transition-colors"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Canvas Wrapper with Guidelines */}
          <div className="relative w-full aspect-square max-w-[420px] mx-auto bg-[#fafafa] rounded-2xl border-2 border-dashed border-gray-300 overflow-hidden shadow-inner flex items-center justify-center">
            {/* Guide Lines */}
            <div className="absolute inset-0 pointer-events-none">
              {/* Ascender line (20%) */}
              <div className="absolute top-[20%] left-0 right-0 border-b border-gray-300 border-dashed" />
              <span className="absolute top-[20%] right-2 text-[10px] text-gray-400 select-none">Ascender</span>

              {/* Midline / x-height (45%) */}
              <div className="absolute top-[45%] left-0 right-0 border-b border-blue-300 border-dashed" />
              <span className="absolute top-[45%] right-2 text-[10px] text-blue-400 select-none">Midline</span>

              {/* Baseline (70%) */}
              <div className="absolute top-[70%] left-0 right-0 border-b-2 border-rose-400" />
              <span className="absolute top-[70%] right-2 text-[10px] text-rose-500 font-semibold select-none">Baseline</span>

              {/* Descender line (88%) */}
              <div className="absolute top-[88%] left-0 right-0 border-b border-gray-300 border-dashed" />
              <span className="absolute top-[88%] right-2 text-[10px] text-gray-400 select-none">Descender</span>

              {/* Faint reference character watermark */}
              <div className="absolute inset-0 flex items-center justify-center select-none opacity-10">
                <span className="text-[180px] font-sans font-light">{selectedChar}</span>
              </div>
            </div>

            {/* Drawing Canvas */}
            <canvas
              ref={canvasRef}
              width={400}
              height={400}
              className="w-full h-full relative z-10 cursor-crosshair touch-none"
              onMouseDown={startDrawing}
              onMouseMove={draw}
              onMouseUp={stopDrawing}
              onMouseLeave={stopDrawing}
              onTouchStart={startDrawing}
              onTouchMove={draw}
              onTouchEnd={stopDrawing}
            />
          </div>

          {/* Stroke Width and Smoothing Controls */}
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-gray-700">Stroke Thickness: {strokeWidth}px</label>
              <input
                type="range"
                min="1"
                max="10"
                step="1"
                value={strokeWidth}
                onChange={(e) => setStrokeWidth(Number(e.target.value))}
                className="w-40 accent-[#474bff]"
              />
            </div>
            <div className="flex items-center justify-between pt-2 border-t border-gray-200">
              <span className="text-xs text-gray-600">Smooth stroke curves</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={smooth}
                  onChange={(e) => setSmooth(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#474bff]"></div>
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
