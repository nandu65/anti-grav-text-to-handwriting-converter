import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Palette, Pen, UploadCloud, Sparkles } from 'lucide-react';
import { HANDWRITING_FONTS } from '../lib/fonts';
import { INK_COLORS, PAPER_OPTIONS } from '../lib/papers';
import { FontSelector } from './FontSelector';
import { HandwritingProfile } from '../lib/storage';

interface StyleAccordionProps {
  fontFamily: string;
  setFontFamily: (f: string) => void;
  onSelectFont: (font: { name: string; family: string; customProfileId?: string }) => void;
  fontSize: number;
  setFontSize: (s: number) => void;
  inkColor: string;
  setInkColor: (c: string) => void;
  paperId: string;
  setPaperId: (p: string) => void;
  onOpenDrawingModal: (profileToEdit?: HandwritingProfile) => void;
  onOpenAIClone?: (profileToEdit?: HandwritingProfile) => void;
  onCustomPaperUpload: (url: string) => void;
}

export const StyleAccordion: React.FC<StyleAccordionProps> = ({
  fontFamily,
  setFontFamily,
  onSelectFont,
  fontSize,
  setFontSize,
  inkColor,
  setInkColor,
  paperId,
  setPaperId,
  onOpenDrawingModal,
  onOpenAIClone,
  onCustomPaperUpload,
}) => {
  const [isOpen, setIsOpen] = useState(true);

  const activeFont = HANDWRITING_FONTS.find((f) => f.name === fontFamily) || {
    name: fontFamily || 'Gloria Hallelujah',
    category: 'Handwriting',
  };
  const activeColor = INK_COLORS.find((c) => c.hex === inkColor) || { name: 'Custom Color' };
  const activePaper = PAPER_OPTIONS.find((p) => p.id === paperId) || PAPER_OPTIONS[0];

  const handlePaperFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      onCustomPaperUpload(url);
    }
  };

  return (
    <div
      className={`w-full bg-white border border-[#e1e1ef] rounded-xl shadow-sm mb-4 transition-all ${
        isOpen ? 'overflow-visible relative z-30' : 'overflow-hidden'
      }`}
    >
      {/* Header Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors"
      >
        <div>
          <div className="font-bold text-sm text-[#26274b]">Style</div>
          <div className="text-xs text-gray-500 mt-0.5">
            {activeFont.name}, {fontSize}px, {activeColor.name}, {activePaper.name}
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {/* Accordion Body */}
      {isOpen && (
        <div className="p-4 pt-2 border-t border-[#f0f0f8] space-y-4">
          {/* Custom Searchable Font Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="font-family" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Handwriting Font
              </label>
              <div className="flex items-center gap-3">
                {onOpenAIClone && (
                  <button
                    type="button"
                    onClick={() => onOpenAIClone()}
                    className="flex items-center space-x-1 text-xs font-semibold text-blue-600 hover:underline"
                  >
                    <Sparkles className="w-3 h-3 text-blue-500" />
                    <span>AI Clone from PDF</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => onOpenDrawingModal()}
                  className="flex items-center space-x-1 text-xs font-semibold text-[#474bff] hover:underline"
                >
                  <Pen className="w-3 h-3" />
                  <span>Draw your handwriting</span>
                </button>
              </div>
            </div>

            <FontSelector
              selectedFontName={fontFamily}
              onSelectFont={onSelectFont}
              onOpenHandwritingStudio={(profile) => onOpenDrawingModal(profile)}
              onOpenAIClone={(profile) => onOpenAIClone && onOpenAIClone(profile)}
            />
          </div>

          {/* Size & Ink Color Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Font Size */}
            <div>
              <label htmlFor="font-size" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Size
              </label>
              <select
                id="font-size"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full px-3 py-2 text-sm text-[#26274b] bg-white border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff]"
              >
                <option value={12}>12px (Compact)</option>
                <option value={14}>14px (Standard)</option>
                <option value={16}>16px (Default)</option>
                <option value={18}>18px (Medium)</option>
                <option value={20}>20px (Large)</option>
                <option value={24}>24px (Extra Large)</option>
              </select>
            </div>

            {/* Ink Color */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
                Ink Color
              </label>
              <div className="flex items-center space-x-2">
                {INK_COLORS.map((color) => (
                  <button
                    key={color.id}
                    type="button"
                    title={color.name}
                    onClick={() => setInkColor(color.hex)}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      inkColor.toLowerCase() === color.hex.toLowerCase()
                        ? 'border-gray-900 scale-110 shadow-sm'
                        : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.hex }}
                  />
                ))}
                {/* Custom Color Input */}
                <label
                  title="Choose custom ink color"
                  className="w-7 h-7 rounded-lg border border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:border-gray-400 relative overflow-hidden"
                >
                  <Palette className="w-3.5 h-3.5 text-gray-500" />
                  <input
                    type="color"
                    value={inkColor}
                    onChange={(e) => setInkColor(e.target.value)}
                    className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Paper Type Selector */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="paper-type" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                Paper Type (32 Options)
              </label>
              <label className="flex items-center space-x-1 text-xs font-semibold text-[#474bff] hover:underline cursor-pointer">
                <UploadCloud className="w-3 h-3" />
                <span>Upload Custom Paper</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePaperFileChange}
                  className="hidden"
                />
              </label>
            </div>
            <select
              id="paper-type"
              value={paperId}
              onChange={(e) => setPaperId(e.target.value)}
              className="w-full px-3 py-2 text-sm text-[#26274b] bg-white border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff]"
            >
              <optgroup label="White Paper Series">
                {PAPER_OPTIONS.filter((p) => p.id.startsWith('white-')).map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Ruled & College Paper Series">
                {PAPER_OPTIONS.filter((p) => p.id.startsWith('ruled-')).map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Graph & Engineering Grids">
                {PAPER_OPTIONS.filter((p) => p.id.startsWith('grid-')).map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Dotted Bullet Journal">
                {PAPER_OPTIONS.filter((p) => p.id.startsWith('dot-')).map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.name}
                  </option>
                ))}
              </optgroup>
              <optgroup label="Parchment, Legal & Dark Pads">
                {PAPER_OPTIONS.filter(
                  (p) =>
                    !p.id.startsWith('white-') &&
                    !p.id.startsWith('ruled-') &&
                    !p.id.startsWith('grid-') &&
                    !p.id.startsWith('dot-')
                ).map((paper) => (
                  <option key={paper.id} value={paper.id}>
                    {paper.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </div>
        </div>
      )}
    </div>
  );
};
