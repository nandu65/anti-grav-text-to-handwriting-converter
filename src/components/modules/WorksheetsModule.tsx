import React, { useState, useRef } from 'react';
import { BookOpen, Download, Printer, Sparkles, RefreshCw, Type } from 'lucide-react';
import { jsPDF } from 'jspdf';

type PracticeMode = 'name' | 'alphabet' | 'numbers' | 'custom';
type LetterStyle = 'dotted' | 'dashed' | 'light_grey';
type LetterSize = 'large' | 'medium' | 'small';
type LinePattern = 'two_trace_one_empty' | 'all_trace' | 'one_trace_two_empty';
type LineStyle = 'blue_red' | 'classic_grey' | 'cursive_4line';

export const WorksheetsModule: React.FC = () => {
  const [mode, setMode] = useState<PracticeMode>('name');
  const [practiceText, setPracticeText] = useState<string>('Emma');
  const [worksheetTitle, setWorksheetTitle] = useState<string>('Practise Writing Your Name');
  const [letterStyle, setLetterStyle] = useState<LetterStyle>('dotted');
  const [letterSize, setLetterSize] = useState<LetterSize>('large');
  const [linePattern, setLinePattern] = useState<LinePattern>('two_trace_one_empty');
  const [lineStyle, setLineStyle] = useState<LineStyle>('blue_red');
  const [showStudentHeader, setShowStudentHeader] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const sheetRef = useRef<HTMLDivElement>(null);

  // Line height based on letter size
  const lineHeightPx = letterSize === 'large' ? 84 : letterSize === 'medium' ? 64 : 48;
  const fontSizePx = letterSize === 'large' ? 52 : letterSize === 'medium' ? 40 : 30;

  // Generate lines based on selected mode
  const getLinesToRender = () => {
    if (mode === 'name') {
      const name = practiceText.trim() || 'Emma';
      return Array(8).fill(name);
    } else if (mode === 'alphabet') {
      return [
        'Aa  Bb  Cc  Dd',
        'Ee  Ff  Gg  Hh',
        'Ii  Jj  Kk  Ll',
        'Mm  Nn  Oo  Pp',
        'Qq  Rr  Ss  Tt',
        'Uu  Vv  Ww  Xx',
        'Yy  Zz',
      ];
    } else if (mode === 'numbers') {
      return [
        '0  1  2  3  4',
        '5  6  7  8  9',
        '0  1  2  3  4  5',
        '6  7  8  9  10',
        '1 2 3 4 5 6 7 8 9 10',
        '0  1  2  3  4',
        '5  6  7  8  9',
      ];
    } else {
      // Custom words/sentences
      const splitted = practiceText
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean);
      return splitted.length > 0 ? splitted : ['Practice makes perfect.', 'Always write neatly.'];
    }
  };

  const lines = getLinesToRender();

  const handleDownloadPdf = () => {
    const el = sheetRef.current;
    if (!el) return;

    setIsExporting(true);
    try {
      // Use SVG/Canvas raster export for crisp printing
      const svgEl = el.querySelector('svg');
      if (!svgEl) return;

      const svgData = new XMLSerializer().serializeToString(svgEl);
      const canvas = document.createElement('canvas');
      canvas.width = 794 * 2;
      canvas.height = 1123 * 2;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const pdf = new jsPDF({
          orientation: 'portrait',
          unit: 'mm',
          format: 'a4',
        });

        const imgData = canvas.toDataURL('image/jpeg', 0.98);
        pdf.addImage(imgData, 'JPEG', 0, 0, 210, 297);
        pdf.save('handwriting_practice_worksheet.pdf');
        setIsExporting(false);
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch (e: any) {
      alert(`PDF Export failed: ${e.message}`);
      setIsExporting(false);
    }
  };

  const handlePrint = () => {
    window.print();
  };

  // Render SVG tracing line
  const renderLine = (text: string, rowIndex: number, yOffset: number) => {
    // Determine whether this row is a trace line or empty practice line
    let shouldTrace = true;
    if (linePattern === 'two_trace_one_empty') {
      shouldTrace = (rowIndex + 1) % 3 !== 0;
    } else if (linePattern === 'one_trace_two_empty') {
      shouldTrace = (rowIndex + 1) % 3 === 1;
    }

    const baselineY = yOffset + lineHeightPx * 0.72;
    const midlineY = yOffset + lineHeightPx * 0.38;
    const topLineY = yOffset + lineHeightPx * 0.08;
    const descenderLineY = yOffset + lineHeightPx * 0.98;

    const topStroke = lineStyle === 'blue_red' ? '#3b82f6' : '#9ca3af';
    const midStroke = lineStyle === 'blue_red' ? '#ef4444' : '#d1d5db';
    const baseStroke = lineStyle === 'blue_red' ? '#3b82f6' : '#9ca3af';

    let textStyle = {};
    if (letterStyle === 'dotted') {
      textStyle = {
        fill: 'none',
        stroke: '#475569',
        strokeWidth: '1.8',
        strokeDasharray: '3 4',
        strokeLinecap: 'round',
      };
    } else if (letterStyle === 'dashed') {
      textStyle = {
        fill: 'none',
        stroke: '#475569',
        strokeWidth: '1.8',
        strokeDasharray: '6 4',
        strokeLinecap: 'round',
      };
    } else {
      textStyle = {
        fill: '#cbd5e1',
        stroke: 'none',
      };
    }

    return (
      <g key={`row-${rowIndex}`}>
        {/* Guidelines */}
        {/* Top line */}
        <line x1="60" y1={topLineY} x2="734" y2={topLineY} stroke={topStroke} strokeWidth="1.2" />
        {/* Midline (Dashed) */}
        <line
          x1="60"
          y1={midlineY}
          x2="734"
          y2={midlineY}
          stroke={midStroke}
          strokeWidth="1.2"
          strokeDasharray="5 4"
        />
        {/* Baseline */}
        <line x1="60" y1={baselineY} x2="734" y2={baselineY} stroke={baseStroke} strokeWidth="1.5" />
        {/* Optional 4th line for cursive descenders */}
        {lineStyle === 'cursive_4line' && (
          <line
            x1="60"
            y1={descenderLineY}
            x2="734"
            y2={descenderLineY}
            stroke="#e2e8f0"
            strokeWidth="1"
            strokeDasharray="2 3"
          />
        )}

        {/* Tracing Text */}
        {shouldTrace && (
          <text
            x="75"
            y={baselineY - 2}
            fontFamily="'Comic Sans MS', 'Chalkboard SE', 'Fredoka', cursive, sans-serif"
            fontSize={fontSizePx}
            fontWeight="bold"
            {...textStyle}
          >
            {text}
          </text>
        )}
      </g>
    );
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-amber-50 to-orange-50 p-6 rounded-2xl border border-amber-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Module 5: Handwriting Worksheet Generator
          </span>
          <h2 className="text-xl font-bold text-[#26274b]">Create Custom Tracing & Practice Worksheets</h2>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Generate printable kindergarten and elementary handwriting practice sheets: dotted name tracing, alphabet drills, numbers, and cursive guidelines.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handlePrint}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-sm transition-all"
          >
            <Printer className="w-4 h-4 text-gray-500" />
            Print
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm shadow-md transition-all"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Mode Selector Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-sm flex flex-wrap gap-2">
        {[
          { id: 'name', label: 'A Name' },
          { id: 'alphabet', label: 'The Alphabet' },
          { id: 'numbers', label: 'Numbers 0–9' },
          { id: 'custom', label: 'Words & Sentences' },
        ].map((m) => (
          <button
            key={m.id}
            onClick={() => {
              setMode(m.id as PracticeMode);
              if (m.id === 'name') {
                setWorksheetTitle('Practise Writing Your Name');
                setPracticeText('Emma');
              } else if (m.id === 'alphabet') {
                setWorksheetTitle('Alphabet Tracing Practice');
              } else if (m.id === 'numbers') {
                setWorksheetTitle('Numbers 0 to 9 Practice');
              } else {
                setWorksheetTitle('Daily Handwriting Practice');
                setPracticeText('The sun shines bright in the morning.\nBirds sing happily in the trees.');
              }
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              mode === m.id
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {m.label}
          </button>
        ))}
      </div>

      {/* Main Grid: Left Controls, Right Live A4 Sheet Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Practice Configuration */}
        <div className="lg:col-span-5 space-y-5">
          {/* Practice Content */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Worksheet Details</span>

            <div>
              <label className="text-xs text-gray-600 block mb-1">Worksheet Header Title</label>
              <input
                type="text"
                value={worksheetTitle}
                onChange={(e) => setWorksheetTitle(e.target.value)}
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
              />
            </div>

            {(mode === 'name' || mode === 'custom') && (
              <div>
                <label className="text-xs text-gray-600 block mb-1">
                  {mode === 'name' ? 'Child’s Name' : 'Custom Text / Sentences (one per line)'}
                </label>
                {mode === 'name' ? (
                  <input
                    type="text"
                    value={practiceText}
                    onChange={(e) => setPracticeText(e.target.value)}
                    placeholder="Enter name (e.g. Emma)"
                    className="w-full px-3 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
                  />
                ) : (
                  <textarea
                    rows={4}
                    value={practiceText}
                    onChange={(e) => setPracticeText(e.target.value)}
                    placeholder="Type practice lines..."
                    className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500"
                  />
                )}
              </div>
            )}
          </div>

          {/* Letter Style & Size */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Tracing Typography</span>

            {/* Letter Style */}
            <div>
              <label className="text-xs text-gray-600 block mb-1.5">Letter Tracing Style</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'dotted', label: 'Dotted' },
                  { id: 'dashed', label: 'Dashed' },
                  { id: 'light_grey', label: 'Light Grey' },
                ].map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setLetterStyle(s.id as LetterStyle)}
                    className={`py-2 px-2 text-xs font-semibold rounded-xl border transition-all text-center ${
                      letterStyle === s.id
                        ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Letter Size */}
            <div className="pt-2 border-t border-gray-100">
              <label className="text-xs text-gray-600 block mb-1.5">Size / Age Level</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'large', label: 'Large (Preschool)' },
                  { id: 'medium', label: 'Medium (Kindergarten)' },
                  { id: 'small', label: 'Small (Grade 1–2)' },
                ].map((sz) => (
                  <button
                    key={sz.id}
                    onClick={() => setLetterSize(sz.id as LetterSize)}
                    className={`py-2 px-1 text-[11px] font-semibold rounded-xl border transition-all text-center ${
                      letterSize === sz.id
                        ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {sz.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Guidelines & Line Pattern */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Guidelines & Line Pattern</span>

            {/* Guideline Color Scheme */}
            <div>
              <label className="text-xs text-gray-600 block mb-1.5">Guideline Colors</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'blue_red', label: 'Blue & Red' },
                  { id: 'classic_grey', label: 'Subtle Grey' },
                  { id: 'cursive_4line', label: '4-Line Cursive' },
                ].map((g) => (
                  <button
                    key={g.id}
                    onClick={() => setLineStyle(g.id as LineStyle)}
                    className={`py-1.5 px-2 text-xs font-semibold rounded-xl border transition-all text-center ${
                      lineStyle === g.id
                        ? 'border-amber-600 bg-amber-50 text-amber-900 font-bold'
                        : 'border-gray-200 bg-white text-gray-700 hover:bg-gray-50'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tracing distribution */}
            <div className="pt-2 border-t border-gray-100">
              <label className="text-xs text-gray-600 block mb-1.5">Line Repetition</label>
              <select
                value={linePattern}
                onChange={(e) => setLinePattern(e.target.value as LinePattern)}
                className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-amber-500 font-medium"
              >
                <option value="two_trace_one_empty">2 to trace · 1 empty</option>
                <option value="all_trace">All lines to trace</option>
                <option value="one_trace_two_empty">1 to trace · 2 empty</option>
              </select>
            </div>

            {/* Header toggle */}
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-700 font-medium">Include Student Name & Date Lines</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={showStudentHeader}
                  onChange={(e) => setShowStudentHeader(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-amber-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Printable A4 Worksheet Sheet Bed */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <span className="text-xs font-mono text-gray-500 uppercase">A4 Printable Worksheet Preview</span>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-1 transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-gray-500" />
                Print Sheet
              </button>
            </div>
          </div>

          {/* Centered A4 Worksheet Viewport */}
          <div className="w-full bg-[#393b44] p-6 rounded-xl flex items-center justify-center overflow-auto shadow-inner">
            <div
              ref={sheetRef}
              className="bg-white shadow-2xl rounded-sm overflow-hidden"
              style={{
                width: '460px',
                aspectRatio: '794 / 1123',
              }}
            >
              <svg viewBox="0 0 794 1123" className="w-full h-full block bg-white">
                {/* Worksheet Title */}
                <text
                  x="397"
                  y="70"
                  textAnchor="middle"
                  fontFamily="'Comic Sans MS', 'Chalkboard SE', cursive, sans-serif"
                  fontSize="28"
                  fontWeight="bold"
                  fill="#1e293b"
                >
                  {worksheetTitle}
                </text>

                {/* Student Name & Date Header */}
                {showStudentHeader && (
                  <g>
                    <text
                      x="60"
                      y="110"
                      fontFamily="sans-serif"
                      fontSize="14"
                      fontWeight="bold"
                      fill="#64748b"
                    >
                      Name: _______________________________
                    </text>
                    <text
                      x="520"
                      y="110"
                      fontFamily="sans-serif"
                      fontSize="14"
                      fontWeight="bold"
                      fill="#64748b"
                    >
                      Date: _______________
                    </text>
                    <line x1="60" y1="130" x2="734" y2="130" stroke="#e2e8f0" strokeWidth="1.5" />
                  </g>
                )}

                {/* Practice Lines */}
                {lines.slice(0, 9).map((text, idx) => {
                  const yStart = (showStudentHeader ? 160 : 120) + idx * (lineHeightPx + 24);
                  if (yStart + lineHeightPx > 1080) return null;
                  return renderLine(text, idx, yStart);
                })}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
