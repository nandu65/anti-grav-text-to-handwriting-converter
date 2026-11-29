import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Check,
  RotateCcw,
  Undo2,
  Redo2,
  Trash2,
  Save,
  Sparkles,
  Download,
  Upload,
  ChevronLeft,
  ChevronRight,
  Copy,
  PenTool,
  Sliders,
  AlertCircle,
} from 'lucide-react';
import {
  HandwritingProfile,
  CustomGlyphData,
  saveProfile,
  deleteProfile,
  getAllProfiles,
} from '../lib/storage';

interface CustomHandwritingModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialProfile?: HandwritingProfile | null;
  onApplyProfile: (profile: HandwritingProfile) => void;
  onOpenAIClone?: () => void;
}

const CATEGORIES = {
  uppercase: {
    name: 'Uppercase',
    chars: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''),
  },
  lowercase: {
    name: 'Lowercase',
    chars: 'abcdefghijklmnopqrstuvwxyz'.split(''),
  },
  numbers: {
    name: 'Numbers',
    chars: '0123456789'.split(''),
  },
  punctuation: {
    name: 'Punctuation & Symbols',
    chars: '.,!?:;-\'"()/@#$%&*+=<>[]{}~_'.split(''),
  },
};

type CategoryKey = keyof typeof CATEGORIES;

export const CustomHandwritingModal: React.FC<CustomHandwritingModalProps> = ({
  isOpen,
  onClose,
  initialProfile,
  onApplyProfile,
  onOpenAIClone,
}) => {
  const [profiles, setProfiles] = useState<HandwritingProfile[]>([]);
  const [currentProfileId, setCurrentProfileId] = useState<string>('');
  const [profileName, setProfileName] = useState<string>('My Handwriting');
  const [activeCategory, setActiveCategory] = useState<CategoryKey>('uppercase');
  const [selectedChar, setSelectedChar] = useState<string>('A');
  const [strokeWidth, setStrokeWidth] = useState<number>(3.5);
  const [smooth, setSmooth] = useState<boolean>(true);
  const [previewSentence, setPreviewSentence] = useState<string>(
    'The quick brown fox jumps over the lazy dog. 1234567890'
  );

  // Glyphs map: char -> CustomGlyphData
  const [glyphs, setGlyphs] = useState<Record<string, CustomGlyphData>>({});
  const [metrics, setMetrics] = useState({
    charSpacing: 1,
    wordSpacing: 4,
    scaleRatio: 1.0,
    baselineOffset: 0,
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Canvas drawing state
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const currentStrokeRef = useRef<Array<{ x: number; y: number }>>([]);
  const [strokesHistory, setStrokesHistory] = useState<Array<Array<{ x: number; y: number }>>>([]);
  const [redoStack, setRedoStack] = useState<Array<Array<{ x: number; y: number }>>>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Load profiles from storage on open
  useEffect(() => {
    if (!isOpen) return;

    const init = async () => {
      const all = await getAllProfiles();
      setProfiles(all);

      if (initialProfile) {
        loadProfileData(initialProfile);
      } else if (all.length > 0) {
        loadProfileData(all[0]);
      } else {
        createNewProfileDraft('Handwriting A');
      }
    };
    init();
  }, [isOpen, initialProfile]);

  const loadProfileData = (profile: HandwritingProfile) => {
    setCurrentProfileId(profile.id);
    setProfileName(profile.name);
    setGlyphs(profile.glyphs || {});
    setMetrics(
      profile.metrics || {
        charSpacing: 1,
        wordSpacing: 4,
        scaleRatio: 1.0,
        baselineOffset: 0,
      }
    );
    setHasUnsavedChanges(false);
  };

  const createNewProfileDraft = (name?: string) => {
    const newId = `profile_${Date.now()}`;
    const defaultName = name || `Handwriting ${String.fromCharCode(65 + profiles.length)}`;
    setCurrentProfileId(newId);
    setProfileName(defaultName);
    setGlyphs({});
    setMetrics({
      charSpacing: 1,
      wordSpacing: 4,
      scaleRatio: 1.0,
      baselineOffset: 0,
    });
    setHasUnsavedChanges(true);
  };

  // Load selected character strokes onto canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    setRedoStack([]);

    const glyph = glyphs[selectedChar];
    if (glyph && glyph.strokes) {
      setStrokesHistory(glyph.strokes);
      redrawCanvasStrokes(glyph.strokes);
    } else {
      setStrokesHistory([]);
    }
  }, [selectedChar, currentProfileId]);

  const redrawCanvasStrokes = (strokes: Array<Array<{ x: number; y: number }>>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = strokeWidth;
    ctx.strokeStyle = '#181920';

    strokes.forEach((stroke) => {
      if (stroke.length < 2) return;
      ctx.beginPath();
      ctx.moveTo(stroke[0].x, stroke[0].y);
      for (let i = 1; i < stroke.length; i++) {
        ctx.lineTo(stroke[i].x, stroke[i].y);
      }
      ctx.stroke();
    });
  };

  const getCanvasCoords = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;

    let cx = 0;
    let cy = 0;
    if ('touches' in e && e.touches.length > 0) {
      cx = e.touches[0].clientX;
      cy = e.touches[0].clientY;
    } else if ('clientX' in e) {
      cx = (e as React.MouseEvent).clientX;
      cy = (e as React.MouseEvent).clientY;
    }

    return {
      x: (cx - rect.left) * scaleX,
      y: (cy - rect.top) * scaleY,
    };
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    setIsDrawing(true);
    setRedoStack([]); // Clear redo on new action
    const coords = getCanvasCoords(e);
    currentStrokeRef.current = [coords];

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.beginPath();
      ctx.moveTo(coords.x, coords.y);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = strokeWidth;
      ctx.strokeStyle = '#181920';
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement> | React.TouchEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    e.preventDefault();
    const coords = getCanvasCoords(e);
    currentStrokeRef.current.push(coords);

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx) {
      ctx.lineTo(coords.x, coords.y);
      ctx.stroke();
    }
  };

  const handleMouseUp = () => {
    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentStrokeRef.current.length > 1) {
      const updatedStrokes = [...strokesHistory, currentStrokeRef.current];
      setStrokesHistory(updatedStrokes);
      saveCurrentGlyphFromStrokes(updatedStrokes);
    }
    currentStrokeRef.current = [];
  };

  // Convert stroke coordinates into optimized SVG path and bounding box data
  const saveCurrentGlyphFromStrokes = (strokes: Array<Array<{ x: number; y: number }>>) => {
    if (strokes.length === 0) {
      setGlyphs((prev) => {
        const copy = { ...prev };
        delete copy[selectedChar];
        return copy;
      });
      setHasUnsavedChanges(true);
      return;
    }

    // Build SVG path
    let path = '';
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;

    strokes.forEach((stroke) => {
      if (stroke.length < 2) return;
      path += ` M ${stroke[0].x.toFixed(1)} ${stroke[0].y.toFixed(1)}`;
      stroke.forEach((pt) => {
        minX = Math.min(minX, pt.x);
        maxX = Math.max(maxX, pt.x);
        minY = Math.min(minY, pt.y);
        maxY = Math.max(maxY, pt.y);
        path += ` L ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      });
    });

    // Add safe padding
    const width = Math.max(20, maxX - minX + 16);
    const height = Math.max(20, maxY - minY + 16);

    const glyphData: CustomGlyphData = {
      char: selectedChar,
      svgPath: path.trim(),
      viewBox: '0 0 400 400',
      width,
      height,
      strokes,
      dataUrl: canvasRef.current?.toDataURL('image/png'),
      updatedAt: Date.now(),
    };

    setGlyphs((prev) => ({
      ...prev,
      [selectedChar]: glyphData,
    }));
    setHasUnsavedChanges(true);
  };

  const handleUndo = () => {
    if (strokesHistory.length === 0) return;
    const newHistory = [...strokesHistory];
    const undone = newHistory.pop()!;
    setRedoStack((prev) => [...prev, undone]);
    setStrokesHistory(newHistory);
    redrawCanvasStrokes(newHistory);
    saveCurrentGlyphFromStrokes(newHistory);
  };

  const handleRedo = () => {
    if (redoStack.length === 0) return;
    const newRedo = [...redoStack];
    const redone = newRedo.pop()!;
    const newHistory = [...strokesHistory, redone];
    setStrokesHistory(newHistory);
    setRedoStack(newRedo);
    redrawCanvasStrokes(newHistory);
    saveCurrentGlyphFromStrokes(newHistory);
  };

  const handleClearCurrentChar = () => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (ctx && canvas) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStrokesHistory([]);
    setRedoStack([]);
    setGlyphs((prev) => {
      const copy = { ...prev };
      delete copy[selectedChar];
      return copy;
    });
    setHasUnsavedChanges(true);
  };

  // Character navigation
  const currentCategoryChars = CATEGORIES[activeCategory].chars;
  const currentCharIndex = currentCategoryChars.indexOf(selectedChar);

  const goToNextChar = () => {
    if (currentCharIndex < currentCategoryChars.length - 1) {
      setSelectedChar(currentCategoryChars[currentCharIndex + 1]);
    } else {
      // Loop to next category
      const categories = Object.keys(CATEGORIES) as CategoryKey[];
      const catIdx = categories.indexOf(activeCategory);
      if (catIdx < categories.length - 1) {
        const nextCat = categories[catIdx + 1];
        setActiveCategory(nextCat);
        setSelectedChar(CATEGORIES[nextCat].chars[0]);
      }
    }
  };

  const goToPrevChar = () => {
    if (currentCharIndex > 0) {
      setSelectedChar(currentCategoryChars[currentCharIndex - 1]);
    }
  };

  // --- Profile Saving & Actions ---

  const buildProfileObject = (id: string, name: string): HandwritingProfile => {
    return {
      id,
      name: name.trim() || 'My Handwriting',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      glyphs,
      metrics,
    };
  };

  // 1. Save Handwriting (permanently saves to IndexedDB)
  const handleSaveHandwriting = async () => {
    if (!profileName.trim()) {
      showToast('Please enter a name for your handwriting.');
      return;
    }

    const profile = buildProfileObject(currentProfileId, profileName);
    await saveProfile(profile);
    const all = await getAllProfiles();
    setProfiles(all);
    setHasUnsavedChanges(false);
    showToast(`Handwriting "${profile.name}" saved successfully!`);
  };

  // 2. Save & Apply (saves and immediately applies to currently edited paper)
  const handleSaveAndApply = async () => {
    if (!profileName.trim()) {
      showToast('Please enter a name for your handwriting.');
      return;
    }
    const profile = buildProfileObject(currentProfileId, profileName);
    await saveProfile(profile);
    const all = await getAllProfiles();
    setProfiles(all);
    setHasUnsavedChanges(false);

    onApplyProfile(profile);
    showToast(`Handwriting "${profile.name}" applied to paper!`);
    onClose();
  };

  // 3. Update Handwriting (updates modified characters without affecting other profiles)
  const handleUpdateHandwriting = async () => {
    const profile = buildProfileObject(currentProfileId, profileName);
    await saveProfile(profile);
    const all = await getAllProfiles();
    setProfiles(all);
    setHasUnsavedChanges(false);
    showToast(`Handwriting "${profile.name}" updated!`);
  };

  // 4. Save as New Profile
  const handleSaveAsNew = async () => {
    const newName = `${profileName} (Copy)`;
    const newId = `profile_${Date.now()}`;
    const newProfile = buildProfileObject(newId, newName);
    await saveProfile(newProfile);
    const all = await getAllProfiles();
    setProfiles(all);
    setCurrentProfileId(newId);
    setProfileName(newName);
    setHasUnsavedChanges(false);
    showToast(`Created new handwriting profile "${newName}"!`);
  };

  // Delete profile
  const handleDeleteProfile = async (id: string) => {
    if (confirm('Are you sure you want to delete this handwriting profile?')) {
      await deleteProfile(id);
      const all = await getAllProfiles();
      setProfiles(all);
      if (currentProfileId === id) {
        if (all.length > 0) {
          loadProfileData(all[0]);
        } else {
          createNewProfileDraft('Handwriting A');
        }
      }
      showToast('Profile deleted.');
    }
  };

  // Export Profile to JSON
  const handleExportProfileJson = () => {
    const profile = buildProfileObject(currentProfileId, profileName);
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(profile, null, 2));
    const dlAnchor = document.createElement('a');
    dlAnchor.setAttribute('href', dataStr);
    dlAnchor.setAttribute('download', `${profile.name.toLowerCase().replace(/\s+/g, '_')}_profile.json`);
    document.body.appendChild(dlAnchor);
    dlAnchor.click();
    dlAnchor.remove();
  };

  // Import Profile from JSON
  const handleImportProfileJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (!imported.glyphs) {
          throw new Error('Invalid profile file format');
        }
        imported.id = `profile_${Date.now()}`;
        imported.name = `${imported.name || 'Imported'} (Imported)`;
        await saveProfile(imported);
        const all = await getAllProfiles();
        setProfiles(all);
        loadProfileData(imported);
        showToast(`Imported "${imported.name}" successfully!`);
      } catch (err: any) {
        alert('Failed to import handwriting: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  const handleCancel = () => {
    if (hasUnsavedChanges) {
      if (confirm('You have unsaved strokes. Are you sure you want to discard them?')) {
        onClose();
      }
    } else {
      onClose();
    }
  };

  if (!isOpen) return null;

  const totalDrawnCount = Object.keys(glyphs).length;
  const totalAvailableChars = 26 + 26 + 10 + CATEGORIES.punctuation.chars.length;
  const completionPercent = Math.round((totalDrawnCount / totalAvailableChars) * 100);

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5 overflow-y-auto animate-in fade-in duration-150">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden border border-gray-200">
        {/* Toast Notification */}
        {toastMessage && (
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-xs sm:text-sm font-semibold px-4 py-2 rounded-xl shadow-lg flex items-center gap-2 animate-in fade-in slide-in-from-top-2">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            <span>{toastMessage}</span>
          </div>
        )}

        {/* Header Bar */}
        <div className="px-6 py-4 border-b border-gray-100 bg-[#fbfbff] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-[#474bff] text-white flex items-center justify-center shadow-md shadow-indigo-100 flex-shrink-0">
              <PenTool className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => {
                    setProfileName(e.target.value);
                    setHasUnsavedChanges(true);
                  }}
                  placeholder="Handwriting Name..."
                  className="font-extrabold text-lg sm:text-xl text-[#26274b] bg-transparent border-b border-dashed border-gray-300 hover:border-[#474bff] focus:border-[#474bff] focus:outline-none px-1"
                />
                <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                  {totalDrawnCount} / {totalAvailableChars} drawn ({completionPercent}%)
                </span>
              </div>
              <p className="text-xs text-gray-500 mt-0.5">
                Draw characters once. Your custom glyphs will be used across all documents and exports.
              </p>
            </div>
          </div>

          {/* Quick Header Actions */}
          <div className="flex items-center space-x-2">
            {onOpenAIClone && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAIClone();
                }}
                title="AI Handwriting Clone - Import from PDF or scanned notes"
                className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold hover:from-blue-700 hover:to-indigo-700 flex items-center gap-1.5 shadow-sm transition-all"
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-300" />
                <span>Import from PDF</span>
              </button>
            )}
            <input
              type="file"
              ref={fileInputRef}
              accept=".json"
              onChange={handleImportProfileJson}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              title="Import JSON handwriting file"
              className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1 transition-all"
            >
              <Upload className="w-3.5 h-3.5 text-gray-400" />
              <span>Import</span>
            </button>
            <button
              type="button"
              onClick={handleExportProfileJson}
              title="Export profile as JSON"
              className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-600 hover:bg-gray-100 flex items-center gap-1 transition-all"
            >
              <Download className="w-3.5 h-3.5 text-gray-400" />
              <span>Export</span>
            </button>
            <button
              type="button"
              onClick={handleCancel}
              className="p-2 rounded-xl text-gray-400 hover:text-gray-600 hover:bg-gray-100 transition-colors ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Body: Left Character Grid & Selector, Right Drawing Canvas & Live Preview */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* LEFT COLUMN: Categories & Character Selector (5 cols) */}
          <div className="lg:col-span-5 space-y-4">
            {/* Category Selector Tabs */}
            <div className="bg-gray-100 p-1 rounded-xl grid grid-cols-4 gap-1 text-center">
              {(Object.keys(CATEGORIES) as CategoryKey[]).map((catKey) => {
                const count = CATEGORIES[catKey].chars.filter((c) => Boolean(glyphs[c])).length;
                return (
                  <button
                    key={catKey}
                    type="button"
                    onClick={() => {
                      setActiveCategory(catKey);
                      setSelectedChar(CATEGORIES[catKey].chars[0]);
                    }}
                    className={`py-1.5 px-1 rounded-lg text-xs font-bold transition-all ${
                      activeCategory === catKey
                        ? 'bg-white text-[#474bff] shadow-sm'
                        : 'text-gray-600 hover:text-gray-900'
                    }`}
                  >
                    <div>{CATEGORIES[catKey].name.split(' ')[0]}</div>
                    <div className="text-[10px] text-gray-400 font-normal">
                      {count}/{CATEGORIES[catKey].chars.length}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Character Matrix */}
            <div className="bg-[#fbfbff] p-3 rounded-2xl border border-gray-200 shadow-inner">
              <div className="flex items-center justify-between mb-2 px-1">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Select Character
                </span>
                <span className="text-xs font-semibold text-[#474bff]">
                  Active: <span className="font-extrabold text-sm">{selectedChar}</span>
                </span>
              </div>

              <div className="grid grid-cols-6 sm:grid-cols-7 gap-1.5 max-h-[220px] overflow-y-auto p-1">
                {currentCategoryChars.map((char) => {
                  const glyph = glyphs[char];
                  const isDrawn = Boolean(glyph);
                  const isSelected = selectedChar === char;

                  return (
                    <button
                      key={char}
                      type="button"
                      data-char={char}
                      aria-label={`Character ${char}`}
                      onClick={() => setSelectedChar(char)}
                      className={`h-11 rounded-xl border flex flex-col items-center justify-center relative font-semibold transition-all ${
                        isSelected
                          ? 'border-[#474bff] bg-indigo-50/70 text-[#474bff] ring-2 ring-indigo-200'
                          : isDrawn
                          ? 'border-emerald-300 bg-emerald-50/40 text-emerald-900'
                          : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      {glyph?.svgPath ? (
                        <svg viewBox={glyph.viewBox || '0 0 400 400'} className="w-6 h-6 pointer-events-none">
                          <path
                            d={glyph.svgPath}
                            fill="none"
                            stroke={isSelected ? '#474bff' : '#047857'}
                            strokeWidth="18"
                            strokeLinecap="round"
                          />
                        </svg>
                      ) : (
                        <span className="text-base">{char}</span>
                      )}

                      {isDrawn && (
                        <span className="absolute top-1 right-1 w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Live Typing Preview with Drawn Glyphs */}
            <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Live Preview with Your Glyphs
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setPreviewSentence('Turn digital text into realistic handwriting.')
                  }
                  className="text-[11px] text-[#474bff] hover:underline"
                >
                  Reset text
                </button>
              </div>

              <input
                type="text"
                value={previewSentence}
                onChange={(e) => setPreviewSentence(e.target.value)}
                placeholder="Type here to test your handwriting..."
                className="w-full px-2.5 py-1.5 text-xs border border-gray-200 rounded-lg focus:outline-none focus:border-[#474bff]"
              />

              {/* Rendered Live Sentence */}
              <div className="p-3 bg-[#fdfdfd] rounded-xl border border-dashed border-gray-300 min-h-[75px] max-h-[140px] overflow-y-auto flex flex-wrap items-baseline gap-x-1 gap-y-2">
                {previewSentence.split('').map((char, idx) => {
                  const g = glyphs[char];
                  if (g && g.svgPath) {
                    return (
                      <span
                        key={idx}
                        className="inline-flex items-center justify-center"
                        style={{
                          height: `${24 * metrics.scaleRatio}px`,
                          transform: `translateY(${metrics.baselineOffset}px)`,
                          marginRight: `${metrics.charSpacing}px`,
                        }}
                      >
                        <svg
                          viewBox={g.viewBox || '0 0 400 400'}
                          className="h-full w-auto"
                          style={{ minWidth: '10px' }}
                        >
                          <path
                            d={g.svgPath}
                            fill="none"
                            stroke="#181920"
                            strokeWidth="16"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </span>
                    );
                  }
                  return (
                    <span
                      key={idx}
                      className="inline-block text-lg font-handwriting text-gray-700 leading-none"
                      style={{
                        fontFamily: "'Gloria Hallelujah', cursive",
                        marginRight: char === ' ' ? `${metrics.wordSpacing}px` : `${metrics.charSpacing}px`,
                      }}
                    >
                      {char === ' ' ? '\u00A0' : char}
                    </span>
                  );
                })}
              </div>
            </div>

            {/* Handwriting Metrics Tuning */}
            <div className="bg-white p-3.5 rounded-2xl border border-gray-200 shadow-sm space-y-2.5">
              <span className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <Sliders className="w-3.5 h-3.5 text-[#474bff]" /> Character Spacing & Alignment
              </span>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <div className="flex justify-between text-gray-500 mb-1">
                    <span>Letter Spacing</span>
                    <span className="font-mono">{metrics.charSpacing}px</span>
                  </div>
                  <input
                    type="range"
                    min="-2"
                    max="8"
                    step="0.5"
                    value={metrics.charSpacing}
                    onChange={(e) => {
                      setMetrics({ ...metrics, charSpacing: parseFloat(e.target.value) });
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full accent-[#474bff]"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-gray-500 mb-1">
                    <span>Glyph Scale</span>
                    <span className="font-mono">{metrics.scaleRatio.toFixed(1)}x</span>
                  </div>
                  <input
                    type="range"
                    min="0.8"
                    max="1.4"
                    step="0.05"
                    value={metrics.scaleRatio}
                    onChange={(e) => {
                      setMetrics({ ...metrics, scaleRatio: parseFloat(e.target.value) });
                      setHasUnsavedChanges(true);
                    }}
                    className="w-full accent-[#474bff]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Drawing Canvas & Guidelines (7 cols) */}
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            {/* Canvas Header & Action Controls */}
            <div className="flex items-center justify-between pb-2 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={goToPrevChar}
                  title="Previous character"
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <div className="text-base font-extrabold text-[#26274b] flex items-center gap-1.5">
                  <span>Draw:</span>
                  <span className="text-2xl text-[#474bff]">{selectedChar}</span>
                </div>
                <button
                  type="button"
                  onClick={goToNextChar}
                  title="Next character"
                  className="p-1.5 rounded-lg border border-gray-200 hover:bg-gray-50 text-gray-600"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>

              {/* Undo / Redo / Clear */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handleUndo}
                  disabled={strokesHistory.length === 0}
                  title="Undo stroke"
                  className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <Undo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleRedo}
                  disabled={redoStack.length === 0}
                  title="Redo stroke"
                  className="p-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                >
                  <Redo2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={handleClearCurrentChar}
                  title="Clear character"
                  className="p-2 rounded-xl bg-gray-100 hover:bg-rose-50 text-gray-700 hover:text-rose-600 transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Drawing Canvas Viewport with Authentic Guidelines */}
            <div className="relative w-full aspect-square max-w-[420px] mx-auto bg-[#fafafa] rounded-2xl border-2 border-dashed border-gray-300 overflow-hidden shadow-inner flex items-center justify-center select-none">
              {/* Guidelines Overlay */}
              <div className="absolute inset-0 pointer-events-none">
                {/* Ascender Guide (20%) */}
                <div className="absolute top-[20%] left-0 right-0 border-b border-gray-300 border-dashed" />
                <span className="absolute top-[20%] right-2 text-[10px] text-gray-400">Ascender</span>

                {/* Midline / x-height Guide (45%) */}
                <div className="absolute top-[45%] left-0 right-0 border-b border-blue-300 border-dashed" />
                <span className="absolute top-[45%] right-2 text-[10px] text-blue-400">Midline</span>

                {/* Baseline Guide (70%) */}
                <div className="absolute top-[70%] left-0 right-0 border-b-2 border-rose-400" />
                <span className="absolute top-[70%] right-2 text-[10px] text-rose-500 font-semibold">
                  Baseline
                </span>

                {/* Descender Guide (88%) */}
                <div className="absolute top-[88%] left-0 right-0 border-b border-gray-300 border-dashed" />
                <span className="absolute top-[88%] right-2 text-[10px] text-gray-400">Descender</span>

                {/* Faint character watermark */}
                <div className="absolute inset-0 flex items-center justify-center opacity-10">
                  <span className="text-[200px] font-sans font-light select-none">{selectedChar}</span>
                </div>
              </div>

              {/* Active Drawing Canvas */}
              <canvas
                ref={canvasRef}
                width={400}
                height={400}
                className="w-full h-full relative z-10 cursor-crosshair touch-none"
                onMouseDown={handleMouseDown}
                onMouseMove={handleMouseMove}
                onMouseUp={handleMouseUp}
                onMouseLeave={handleMouseUp}
                onTouchStart={handleMouseDown}
                onTouchMove={handleMouseMove}
                onTouchEnd={handleMouseUp}
              />
            </div>

            {/* Canvas Stroke Settings */}
            <div className="bg-gray-50 p-3.5 rounded-xl border border-gray-200 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <span className="font-bold text-gray-700">Pen Width: {strokeWidth}px</span>
                <input
                  type="range"
                  min="1.5"
                  max="8"
                  step="0.5"
                  value={strokeWidth}
                  onChange={(e) => setStrokeWidth(parseFloat(e.target.value))}
                  className="w-28 accent-[#474bff]"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-gray-600">Smooth strokes</span>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={smooth}
                    onChange={(e) => setSmooth(e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-8 h-4 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-[#474bff]"></div>
                </label>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Action Bar with the Required Specific Buttons */}
        <div className="px-6 py-4 border-t border-gray-200 bg-[#f8f9fc] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCancel}
              className="px-4 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs sm:text-sm font-semibold hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSaveAsNew}
              className="px-3.5 py-2 rounded-xl border border-gray-200 text-gray-700 text-xs sm:text-sm font-semibold hover:bg-gray-100 flex items-center gap-1.5 transition-colors"
            >
              <Copy className="w-3.5 h-3.5 text-gray-500" />
              <span>Save as New</span>
            </button>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleUpdateHandwriting}
              className="px-4 py-2 rounded-xl bg-white border border-[#474bff] text-[#474bff] text-xs sm:text-sm font-bold hover:bg-indigo-50 transition-colors"
            >
              Update Handwriting
            </button>
            <button
              type="button"
              onClick={handleSaveHandwriting}
              className="px-4 py-2 rounded-xl bg-gray-800 text-white text-xs sm:text-sm font-bold hover:bg-gray-900 shadow-sm flex items-center gap-1.5 transition-colors"
            >
              <Save className="w-4 h-4" />
              <span>Save Handwriting</span>
            </button>
            <button
              type="button"
              onClick={handleSaveAndApply}
              className="px-5 py-2 rounded-xl bg-[#474bff] hover:bg-[#383be0] text-white text-xs sm:text-sm font-bold shadow-md shadow-indigo-200 flex items-center gap-2 transition-all"
            >
              <Check className="w-4 h-4" />
              <span>Save & Apply</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
