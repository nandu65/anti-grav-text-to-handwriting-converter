import React, { useState, useRef } from 'react';
import { Grid, Download, Printer, Sparkles, RefreshCw, ZoomIn } from 'lucide-react';
import { jsPDF } from 'jspdf';

type GridType = 'square' | 'dot' | 'isometric' | 'isometric_dots' | 'hexagons' | 'lined' | 'polar';
type PaperSize = 'a4' | 'letter' | 'a5' | 'a3' | 'legal';
type Orientation = 'portrait' | 'landscape';
type LineWeight = 'fine' | 'regular' | 'bold';

interface PaperDimensions {
  widthMm: number;
  heightMm: number;
}

const PAPER_SIZES: Record<PaperSize, PaperDimensions> = {
  a4: { widthMm: 210, heightMm: 297 },
  letter: { widthMm: 215.9, heightMm: 279.4 },
  a5: { widthMm: 148, heightMm: 210 },
  a3: { widthMm: 297, heightMm: 420 },
  legal: { widthMm: 215.9, heightMm: 355.6 },
};

const GRID_SPACINGS = [
  { label: '2 mm', mm: 2 },
  { label: '4 mm', mm: 4 },
  { label: '5 mm (Standard)', mm: 5 },
  { label: '1 cm', mm: 10 },
  { label: '1/8 inch', mm: 3.175 },
  { label: '1/5 inch (Engineering)', mm: 5.08 },
  { label: '1/4 inch', mm: 6.35 },
  { label: '1/2 inch', mm: 12.7 },
  { label: '7.1 mm (College Ruled)', mm: 7.1 },
  { label: '8.7 mm (Wide Ruled)', mm: 8.7 },
];

const LINE_COLORS = [
  { name: 'Light blue', hex: '#5ca8ff' },
  { name: 'Grey', hex: '#888888' },
  { name: 'Engineering green', hex: '#2e7d32' },
  { name: 'Black', hex: '#111111' },
  { name: 'Red', hex: '#d32f2f' },
];

export const GraphPaperModule: React.FC = () => {
  const [gridType, setGridType] = useState<GridType>('square');
  const [paperSize, setPaperSize] = useState<PaperSize>('a4');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [spacingIndex, setSpacingIndex] = useState<number>(2); // 5mm
  const [accentInterval, setAccentInterval] = useState<number>(5); // every 5 squares
  const [lineColor, setLineColor] = useState<string>('#5ca8ff');
  const [paperBg, setPaperBg] = useState<string>('#ffffff');
  const [lineWeight, setLineWeight] = useState<LineWeight>('regular');
  const [hasMargin, setHasMargin] = useState<boolean>(true);
  const [isExporting, setIsExporting] = useState<boolean>(false);

  const previewContainerRef = useRef<HTMLDivElement>(null);

  // Compute paper dimensions in mm and px (at 96 DPI screen scale, 1mm = 3.7795px)
  const baseDim = PAPER_SIZES[paperSize];
  const widthMm = orientation === 'portrait' ? baseDim.widthMm : baseDim.heightMm;
  const heightMm = orientation === 'portrait' ? baseDim.heightMm : baseDim.widthMm;

  const mmToPx = 3.7795275591;
  const widthPx = widthMm * mmToPx;
  const heightPx = heightMm * mmToPx;

  const gridPitchMm = GRID_SPACINGS[spacingIndex].mm;
  const gridPitchPx = gridPitchMm * mmToPx;

  const strokeWidth = lineWeight === 'fine' ? 0.6 : lineWeight === 'regular' ? 1.0 : 1.8;
  const accentStrokeWidth = strokeWidth * 1.8;

  const marginMm = hasMargin ? 12 : 0;
  const marginPx = marginMm * mmToPx;

  // Render SVG procedural patterns
  const renderSvgGrid = () => {
    const startX = marginPx;
    const endX = widthPx - marginPx;
    const startY = marginPx;
    const endY = heightPx - marginPx;

    switch (gridType) {
      case 'square': {
        const vLines: React.ReactNode[] = [];
        const hLines: React.ReactNode[] = [];
        let col = 0;
        for (let x = startX; x <= endX; x += gridPitchPx) {
          const isAccent = accentInterval > 0 && col % accentInterval === 0;
          vLines.push(
            <line
              key={`v-${col}`}
              x1={x}
              y1={startY}
              x2={x}
              y2={endY}
              stroke={lineColor}
              strokeWidth={isAccent ? accentStrokeWidth : strokeWidth}
              strokeOpacity={isAccent ? 0.9 : 0.65}
            />
          );
          col++;
        }
        let row = 0;
        for (let y = startY; y <= endY; y += gridPitchPx) {
          const isAccent = accentInterval > 0 && row % accentInterval === 0;
          hLines.push(
            <line
              key={`h-${row}`}
              x1={startX}
              y1={y}
              x2={endX}
              y2={y}
              stroke={lineColor}
              strokeWidth={isAccent ? accentStrokeWidth : strokeWidth}
              strokeOpacity={isAccent ? 0.9 : 0.65}
            />
          );
          row++;
        }
        return (
          <>
            {vLines}
            {hLines}
          </>
        );
      }

      case 'dot': {
        const dots: React.ReactNode[] = [];
        let i = 0;
        const radius = strokeWidth * 0.9;
        for (let x = startX; x <= endX; x += gridPitchPx) {
          for (let y = startY; y <= endY; y += gridPitchPx) {
            dots.push(
              <circle
                key={`dot-${i++}`}
                cx={x}
                cy={y}
                r={radius}
                fill={lineColor}
                fillOpacity={0.75}
              />
            );
          }
        }
        return <>{dots}</>;
      }

      case 'isometric': {
        const lines: React.ReactNode[] = [];
        const dx = gridPitchPx;
        const dy = dx * Math.sin(Math.PI / 3);
        let id = 0;
        // Horizontal lines
        for (let y = startY; y <= endY; y += dy) {
          lines.push(
            <line
              key={`iso-h-${id++}`}
              x1={startX}
              y1={y}
              x2={endX}
              y2={y}
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeOpacity={0.6}
            />
          );
        }
        // Diagonal 60 deg & 120 deg
        const span = Math.max(widthPx, heightPx) * 2;
        for (let offset = -span; offset <= span; offset += dx) {
          lines.push(
            <line
              key={`iso-d1-${id++}`}
              x1={startX + offset}
              y1={startY}
              x2={startX + offset + span * Math.cos(Math.PI / 3)}
              y2={startY + span * Math.sin(Math.PI / 3)}
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeOpacity={0.6}
            />
          );
          lines.push(
            <line
              key={`iso-d2-${id++}`}
              x1={startX + offset}
              y1={startY}
              x2={startX + offset - span * Math.cos(Math.PI / 3)}
              y2={startY + span * Math.sin(Math.PI / 3)}
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeOpacity={0.6}
            />
          );
        }
        return <>{lines}</>;
      }

      case 'isometric_dots': {
        const dots: React.ReactNode[] = [];
        const dx = gridPitchPx;
        const dy = dx * Math.sin(Math.PI / 3);
        let row = 0;
        const radius = strokeWidth * 0.9;
        for (let y = startY; y <= endY; y += dy) {
          const shift = row % 2 === 0 ? 0 : dx / 2;
          for (let x = startX + shift; x <= endX; x += dx) {
            dots.push(
              <circle
                key={`isodot-${row}-${x}`}
                cx={x}
                cy={y}
                r={radius}
                fill={lineColor}
                fillOpacity={0.75}
              />
            );
          }
          row++;
        }
        return <>{dots}</>;
      }

      case 'hexagons': {
        const hexPaths: React.ReactNode[] = [];
        const r = gridPitchPx / 2;
        const wHex = Math.sqrt(3) * r;
        const hHex = 2 * r;
        let row = 0;
        let id = 0;
        for (let y = startY; y <= endY + r; y += hHex * 0.75) {
          const shift = row % 2 === 0 ? 0 : wHex / 2;
          for (let x = startX + shift; x <= endX + r; x += wHex) {
            const pts: string[] = [];
            for (let a = 0; a < 6; a++) {
              const angle = (Math.PI / 180) * (60 * a + 30);
              pts.push(`${x + r * Math.cos(angle)},${y + r * Math.sin(angle)}`);
            }
            hexPaths.push(
              <polygon
                key={`hex-${id++}`}
                points={pts.join(' ')}
                fill="none"
                stroke={lineColor}
                strokeWidth={strokeWidth}
                strokeOpacity={0.6}
              />
            );
          }
          row++;
        }
        return <>{hexPaths}</>;
      }

      case 'lined': {
        const lines: React.ReactNode[] = [];
        let row = 0;
        for (let y = startY; y <= endY; y += gridPitchPx) {
          lines.push(
            <line
              key={`line-${row++}`}
              x1={startX}
              y1={y}
              x2={endX}
              y2={y}
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeOpacity={0.7}
            />
          );
        }
        return <>{lines}</>;
      }

      case 'polar': {
        const elements: React.ReactNode[] = [];
        const cx = widthPx / 2;
        const cy = heightPx / 2;
        const maxR = Math.min(widthPx - marginPx * 2, heightPx - marginPx * 2) / 2;
        let ring = 0;
        for (let r = gridPitchPx; r <= maxR; r += gridPitchPx) {
          elements.push(
            <circle
              key={`polar-r-${ring++}`}
              cx={cx}
              cy={cy}
              r={r}
              fill="none"
              stroke={lineColor}
              strokeWidth={strokeWidth}
              strokeOpacity={0.65}
            />
          );
        }
        // Rays every 15 degrees
        for (let deg = 0; deg < 360; deg += 15) {
          const rad = (deg * Math.PI) / 180;
          elements.push(
            <line
              key={`polar-ray-${deg}`}
              x1={cx}
              y1={cy}
              x2={cx + maxR * Math.cos(rad)}
              y2={cy + maxR * Math.sin(rad)}
              stroke={lineColor}
              strokeWidth={deg % 45 === 0 ? accentStrokeWidth : strokeWidth}
              strokeOpacity={deg % 45 === 0 ? 0.8 : 0.45}
            />
          );
        }
        return <>{elements}</>;
      }

      default:
        return null;
    }
  };

  const handleDownloadPdf = () => {
    setIsExporting(true);
    try {
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: [PAPER_SIZES[paperSize].widthMm, PAPER_SIZES[paperSize].heightMm],
      });

      // Export using SVG vector data URL or direct canvas render
      const svgEl = previewContainerRef.current?.querySelector('svg');
      if (!svgEl) return;

      const svgData = new XMLSerializer().serializeToString(svgEl);
      const canvas = document.createElement('canvas');
      canvas.width = widthPx * 2;
      canvas.height = heightPx * 2;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const img = new Image();
      img.onload = () => {
        ctx.fillStyle = paperBg;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        const imgData = canvas.toDataURL('image/jpeg', 0.98);
        pdf.addImage(imgData, 'JPEG', 0, 0, widthMm, heightMm);
        pdf.save(`graph_paper_${gridType}_${paperSize}.pdf`);
        setIsExporting(false);
      };
      img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
    } catch (e: any) {
      alert(`PDF Export failed: ${e.message}`);
      setIsExporting(false);
    }
  };

  const handleDownloadPng = () => {
    const svgEl = previewContainerRef.current?.querySelector('svg');
    if (!svgEl) return;

    const svgData = new XMLSerializer().serializeToString(svgEl);
    const canvas = document.createElement('canvas');
    canvas.width = widthPx * 3; // 300 DPI scale
    canvas.height = heightPx * 3;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = paperBg;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const link = document.createElement('a');
      link.download = `graph_paper_${gridType}_300dpi.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    };
    img.src = 'data:image/svg+xml;base64,' + btoa(unescape(encodeURIComponent(svgData)));
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-6 rounded-2xl border border-blue-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-100 text-blue-800 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Module 4: Graph Paper Generator
          </span>
          <h2 className="text-xl font-bold text-[#26274b]">Printable Grid, Dot, Isometric & Hexagonal Paper</h2>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Create millimeter-accurate vector graph papers, engineering grids, bullet journal dot grids, lined notebooks, and polar coordinate diagrams.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={handleDownloadPng}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-sm transition-all"
          >
            <Download className="w-4 h-4 text-gray-500" />
            PNG (300 dpi)
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={isExporting}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#474bff] hover:bg-[#383be0] text-white font-semibold text-sm shadow-md transition-all"
          >
            <Download className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      </div>

      {/* Grid Type Selector Tabs */}
      <div className="bg-white p-3 rounded-2xl border border-gray-200 shadow-sm flex flex-wrap gap-2">
        {[
          { id: 'square', label: 'Square grid' },
          { id: 'dot', label: 'Dot grid' },
          { id: 'isometric', label: 'Isometric' },
          { id: 'isometric_dots', label: 'Isometric dots' },
          { id: 'hexagons', label: 'Hexagons' },
          { id: 'lined', label: 'Lined' },
          { id: 'polar', label: 'Polar' },
        ].map((g) => (
          <button
            key={g.id}
            onClick={() => setGridType(g.id as GridType)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              gridType === g.id
                ? 'bg-[#474bff] text-white shadow-sm'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Workspace: Left Form Controls, Right High-Res Sheet Preview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-5">
          {/* Paper Size & Orientation */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Page Format</span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs text-gray-600 block mb-1">Paper Size</label>
                <select
                  value={paperSize}
                  onChange={(e) => setPaperSize(e.target.value as PaperSize)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="a4">A4 (210 × 297 mm)</option>
                  <option value="letter">US Letter (8.5 × 11 in)</option>
                  <option value="a5">A5 (148 × 210 mm)</option>
                  <option value="a3">A3 (297 × 420 mm)</option>
                  <option value="legal">US Legal (8.5 × 14 in)</option>
                </select>
              </div>

              <div>
                <label className="text-xs text-gray-600 block mb-1">Orientation</label>
                <select
                  value={orientation}
                  onChange={(e) => setOrientation(e.target.value as Orientation)}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value="portrait">Portrait</option>
                  <option value="landscape">Landscape</option>
                </select>
              </div>
            </div>
          </div>

          {/* Grid Spacing / Pitch */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Grid Spacing / Pitch</span>
            <select
              value={spacingIndex}
              onChange={(e) => setSpacingIndex(Number(e.target.value))}
              className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
            >
              {GRID_SPACINGS.map((sp, idx) => (
                <option key={idx} value={idx}>
                  {sp.label}
                </option>
              ))}
            </select>

            {/* Accent Subdivision Lines (for square grid) */}
            {gridType === 'square' && (
              <div className="pt-2 border-t border-gray-100">
                <label className="text-xs text-gray-600 block mb-1">Accent Line Intervals</label>
                <select
                  value={accentInterval}
                  onChange={(e) => setAccentInterval(Number(e.target.value))}
                  className="w-full px-3 py-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 font-medium"
                >
                  <option value={0}>Never</option>
                  <option value={2}>Every 2 squares</option>
                  <option value={4}>Every 4 squares</option>
                  <option value={5}>Every 5 squares</option>
                  <option value={10}>Every 10 squares</option>
                </select>
              </div>
            )}
          </div>

          {/* Line Appearance & Paper Background */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Appearance & Colors</span>

            {/* Line Color */}
            <div>
              <label className="text-xs text-gray-600 block mb-1.5">Line Color</label>
              <div className="flex items-center gap-2">
                {LINE_COLORS.map((col) => (
                  <button
                    key={col.hex}
                    onClick={() => setLineColor(col.hex)}
                    title={col.name}
                    className={`w-7 h-7 rounded-full border-2 transition-transform ${
                      lineColor === col.hex ? 'border-gray-800 scale-110 shadow-sm' : 'border-transparent hover:scale-105'
                    }`}
                    style={{ backgroundColor: col.hex }}
                  />
                ))}
              </div>
            </div>

            {/* Paper Background */}
            <div className="pt-2 border-t border-gray-100">
              <label className="text-xs text-gray-600 block mb-1.5">Paper Background</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setPaperBg('#ffffff')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    paperBg === '#ffffff'
                      ? 'border-blue-600 bg-blue-50 text-blue-800'
                      : 'border-gray-200 bg-white text-gray-700'
                  }`}
                >
                  White Paper
                </button>
                <button
                  onClick={() => setPaperBg('#fbf8f1')}
                  className={`py-1.5 px-3 rounded-lg text-xs font-semibold border transition-all ${
                    paperBg === '#fbf8f1'
                      ? 'border-amber-600 bg-amber-50 text-amber-900'
                      : 'border-gray-200 bg-[#fbf8f1] text-gray-700'
                  }`}
                >
                  Cream Paper
                </button>
              </div>
            </div>

            {/* Line Weight */}
            <div className="pt-2 border-t border-gray-100">
              <label className="text-xs text-gray-600 block mb-1.5">Line Thickness</label>
              <div className="grid grid-cols-3 gap-2">
                {(['fine', 'regular', 'bold'] as LineWeight[]).map((lw) => (
                  <button
                    key={lw}
                    onClick={() => setLineWeight(lw)}
                    className={`py-1.5 px-2 rounded-lg text-xs font-semibold capitalize border transition-all ${
                      lineWeight === lw
                        ? 'border-blue-600 bg-blue-50 text-blue-800'
                        : 'border-gray-200 bg-gray-50 text-gray-600'
                    }`}
                  >
                    {lw}
                  </button>
                ))}
              </div>
            </div>

            {/* Margins */}
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs text-gray-700 font-medium">Leave 12mm Border Margin</span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={hasMargin}
                  onChange={(e) => setHasMargin(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-9 h-5 bg-gray-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-blue-600"></div>
              </label>
            </div>
          </div>
        </div>

        {/* Right Column: Sheet Bed Preview */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <span className="text-xs font-mono text-gray-500 uppercase">
              {paperSize.toUpperCase()} · {orientation} ({widthMm} × {heightMm} mm)
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrint}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 flex items-center gap-1 transition-colors"
              >
                <Printer className="w-3.5 h-3.5 text-gray-500" />
                Print
              </button>
            </div>
          </div>

          {/* Visual Sheet Paper Preview */}
          <div className="w-full bg-[#393b44] p-6 rounded-xl flex items-center justify-center overflow-auto shadow-inner">
            <div
              ref={previewContainerRef}
              className="bg-white shadow-2xl rounded-sm overflow-hidden transition-all duration-300 max-h-[750px]"
              style={{
                width: orientation === 'portrait' ? '460px' : '650px',
                aspectRatio: `${widthMm} / ${heightMm}`,
                backgroundColor: paperBg,
              }}
            >
              <svg
                viewBox={`0 0 ${widthPx} ${heightPx}`}
                className="w-full h-full block"
                style={{ backgroundColor: paperBg }}
              >
                {renderSvgGrid()}
              </svg>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
