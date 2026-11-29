import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Calendar } from 'lucide-react';
import { MarginPreset, SpacingPreset } from '../types';

interface PageLayoutAccordionProps {
  headerName: string;
  setHeaderName: (v: string) => void;
  headerDate: string;
  setHeaderDate: (v: string) => void;
  headerTitle: string;
  setHeaderTitle: (v: string) => void;
  margin: MarginPreset;
  setMargin: (m: MarginPreset) => void;
  lineSpacing: SpacingPreset;
  setLineSpacing: (s: SpacingPreset) => void;
  wordSpacing: SpacingPreset;
  setWordSpacing: (s: SpacingPreset) => void;
  letterSpacing: SpacingPreset;
  setLetterSpacing: (s: SpacingPreset) => void;
  showMarginLine: boolean;
  setShowMarginLine: (v: boolean) => void;
  showPageNumbers: boolean;
  setShowPageNumbers: (v: boolean) => void;
}

export const PageLayoutAccordion: React.FC<PageLayoutAccordionProps> = ({
  headerName,
  setHeaderName,
  headerDate,
  setHeaderDate,
  headerTitle,
  setHeaderTitle,
  margin,
  setMargin,
  lineSpacing,
  setLineSpacing,
  wordSpacing,
  setWordSpacing,
  letterSpacing,
  setLetterSpacing,
  showMarginLine,
  setShowMarginLine,
  showPageNumbers,
  setShowPageNumbers,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const setTodayDate = () => {
    const today = new Date().toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
    setHeaderDate(today);
  };

  return (
    <div className="w-full bg-white border border-[#e1e1ef] rounded-xl overflow-hidden shadow-sm mb-4">
      {/* Header Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors"
      >
        <div>
          <div className="font-bold text-sm text-[#26274b]">Page layout</div>
          <div className="text-xs text-gray-500 mt-0.5">
            Margins, spacing, header, page numbers
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {/* Accordion Body */}
      {isOpen && (
        <div className="p-4 pt-2 border-t border-[#f0f0f8] space-y-4">
          {/* Header Inputs: Name & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor="header-name" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
                Name
              </label>
              <input
                id="header-name"
                type="text"
                placeholder="e.g. John Doe"
                value={headerName}
                onChange={(e) => setHeaderName(e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff]"
              />
            </div>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="header-date" className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                  Date
                </label>
                <button
                  type="button"
                  onClick={setTodayDate}
                  className="text-[11px] font-semibold text-[#474bff] hover:underline flex items-center space-x-1"
                >
                  <Calendar className="w-3 h-3" />
                  <span>Today</span>
                </button>
              </div>
              <input
                id="header-date"
                type="text"
                placeholder="e.g. Nov 29, 2026"
                value={headerDate}
                onChange={(e) => setHeaderDate(e.target.value)}
                className="w-full px-3 py-1.5 text-sm border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff]"
              />
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="header-title" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">
              Title
            </label>
            <input
              id="header-title"
              type="text"
              placeholder="e.g. Physics Assignment 1"
              value={headerTitle}
              onChange={(e) => setHeaderTitle(e.target.value)}
              className="w-full px-3 py-1.5 text-sm border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff]"
            />
          </div>

          {/* Margins */}
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Margins
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['narrow', 'normal', 'wide'] as MarginPreset[]).map((m) => (
                <button
                  key={m}
                  data-testid={`margin-${m}`}
                  type="button"
                  onClick={() => setMargin(m)}
                  className={`py-1.5 text-xs font-semibold capitalize rounded-lg border transition-all ${
                    margin === m
                      ? 'bg-indigo-50 border-[#474bff] text-[#474bff]'
                      : 'border-[#e1e1ef] text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
          </div>

          {/* Line Spacing */}
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Line Spacing
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['tight', 'normal', 'loose'] as SpacingPreset[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setLineSpacing(s)}
                  className={`py-1.5 text-xs font-semibold capitalize rounded-lg border transition-all ${
                    lineSpacing === s
                      ? 'bg-indigo-50 border-[#474bff] text-[#474bff]'
                      : 'border-[#e1e1ef] text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Word Spacing */}
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Word Spacing
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['tight', 'normal', 'wide'] as SpacingPreset[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setWordSpacing(s)}
                  className={`py-1.5 text-xs font-semibold capitalize rounded-lg border transition-all ${
                    wordSpacing === s
                      ? 'bg-indigo-50 border-[#474bff] text-[#474bff]'
                      : 'border-[#e1e1ef] text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Letter Spacing */}
          <div>
            <span className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
              Letter Spacing
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(['tight', 'normal', 'wide'] as SpacingPreset[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setLetterSpacing(s)}
                  className={`py-1.5 text-xs font-semibold capitalize rounded-lg border transition-all ${
                    letterSpacing === s
                      ? 'bg-indigo-50 border-[#474bff] text-[#474bff]'
                      : 'border-[#e1e1ef] text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          {/* Red Margin Line & Page Numbers Toggles */}
          <div className="pt-2 border-t border-[#f0f0f8] flex items-center justify-between">
            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showMarginLine}
                onChange={(e) => setShowMarginLine(e.target.checked)}
                className="w-4 h-4 text-[#474bff] rounded border-gray-300 focus:ring-[#474bff]"
              />
              <span className="text-xs font-medium text-[#26274b]">Red margin line</span>
            </label>

            <label className="flex items-center space-x-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showPageNumbers}
                onChange={(e) => setShowPageNumbers(e.target.checked)}
                className="w-4 h-4 text-[#474bff] rounded border-gray-300 focus:ring-[#474bff]"
              />
              <span className="text-xs font-medium text-[#26274b]">Page numbers</span>
            </label>
          </div>
        </div>
      )}
    </div>
  );
};
