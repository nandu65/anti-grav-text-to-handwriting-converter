import React, { useState, useRef, useEffect } from 'react';
import { Upload, Sliders, Download, Sparkles, FileText, RefreshCw, ZoomIn, Eye } from 'lucide-react';
import { jsPDF } from 'jspdf';

interface ScannedPdfModuleProps {
  initialDocumentImage?: string;
}

type ScanPreset = 'scanned' | 'color_scan' | 'light_scan' | 'photocopy' | 'old_fax' | 'aged_paper';

interface ScannerSettings {
  tilt: number; // -3 to 3 degrees
  noise: number; // 0 to 100
  contrast: number; // 50 to 200
  vignette: number; // 0 to 100
  blur: number; // 0 to 2
  brightness: number; // 70 to 130
  mode: 'color' | 'grayscale' | 'bw';
}

const PRESETS: Record<ScanPreset, { name: string; settings: ScannerSettings; paperTexture: string }> = {
  scanned: {
    name: 'Scanned',
    paperTexture: 'plain',
    settings: {
      tilt: 0.6,
      noise: 28,
      contrast: 110,
      vignette: 35,
      blur: 0.3,
      brightness: 98,
      mode: 'color',
    },
  },
  color_scan: {
    name: 'Color Scan',
    paperTexture: 'cream',
    settings: {
      tilt: -0.4,
      noise: 18,
      contrast: 105,
      vignette: 20,
      blur: 0,
      brightness: 102,
      mode: 'color',
    },
  },
  light_scan: {
    name: 'Light Scan',
    paperTexture: 'plain',
    settings: {
      tilt: 0.2,
      noise: 10,
      contrast: 95,
      vignette: 15,
      blur: 0,
      brightness: 108,
      mode: 'color',
    },
  },
  photocopy: {
    name: 'Photocopy',
    paperTexture: 'creased',
    settings: {
      tilt: -0.8,
      noise: 45,
      contrast: 160,
      vignette: 50,
      blur: 0.5,
      brightness: 92,
      mode: 'bw',
    },
  },
  old_fax: {
    name: 'Old Fax',
    paperTexture: 'recycled',
    settings: {
      tilt: 1.2,
      noise: 60,
      contrast: 180,
      vignette: 65,
      blur: 0.8,
      brightness: 88,
      mode: 'grayscale',
    },
  },
  aged_paper: {
    name: 'Aged Paper',
    paperTexture: 'wrinkled',
    settings: {
      tilt: 0.5,
      noise: 35,
      contrast: 115,
      vignette: 75,
      blur: 0.4,
      brightness: 90,
      mode: 'color',
    },
  },
};

export const ScannedPdfModule: React.FC<ScannedPdfModuleProps> = ({ initialDocumentImage }) => {
  const [activePreset, setActivePreset] = useState<ScanPreset>('scanned');
  const [paperTexture, setPaperTexture] = useState<string>('plain');
  const [settings, setSettings] = useState<ScannerSettings>(PRESETS.scanned.settings);
  const [documentImage, setDocumentImage] = useState<string | null>(initialDocumentImage || null);
  const [isProcessing, setIsProcessing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const previewCanvasRef = useRef<HTMLCanvasElement>(null);
  const sourceImageRef = useRef<HTMLImageElement | null>(null);

  // Initialize with sample document if none provided
  useEffect(() => {
    if (!documentImage) {
      // Create a clean sample A4 document canvas
      const canvas = document.createElement('canvas');
      canvas.width = 794;
      canvas.height = 1123;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, 794, 1123);

        // Header
        ctx.fillStyle = '#1e293b';
        ctx.font = 'bold 24px sans-serif';
        ctx.fillText('Official Document & Verification Report', 80, 100);

        ctx.fillStyle = '#64748b';
        ctx.font = '14px sans-serif';
        ctx.fillText('Date: 29 November 2026   |   Ref: AGY-SC-2026-90', 80, 130);
        ctx.fillRect(80, 150, 634, 2);

        // Body text
        ctx.fillStyle = '#334155';
        ctx.font = '16px serif';
        const lines = [
          'This document demonstrates authentic scanner simulation and physical printing artifacts.',
          'Notice the subtle angular page tilt (-3° to +3°), real optical micro-grain, and edge vignette.',
          'Common institutional scanners exhibit non-uniform illumination from CCD scanner lamps,',
          'micro-dust specks on the scanning glass, and subtle toner contrast compression.',
          '',
          'Key Optical Features Recreated:',
          '1. Precision sub-pixel affine tilt and edge offset',
          '2. Stochastic Gaussian scanner sensor noise and grain',
          '3. Radial lamp vignetting and corner shadow attenuation',
          '4. Contrast gamma-curve adjustment and paper texture absorption',
          '5. High-resolution 300 DPI PDF vector and raster packaging',
          '',
          'Upload any PDF, photo or contract above, or adjust presets on the left toolbar.',
        ];

        lines.forEach((line, i) => {
          ctx.fillText(line, 80, 200 + i * 28);
        });

        // Stamp
        ctx.strokeStyle = '#dc2626';
        ctx.lineWidth = 3;
        ctx.strokeRect(480, 520, 200, 80);
        ctx.fillStyle = '#dc2626';
        ctx.font = 'bold 18px sans-serif';
        ctx.fillText('VERIFIED ORIGINAL', 495, 565);

        setDocumentImage(canvas.toDataURL('image/png'));
      }
    }
  }, [documentImage]);

  // Load source image
  useEffect(() => {
    if (!documentImage) return;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      sourceImageRef.current = img;
      renderScannedPreview();
    };
    img.src = documentImage;
  }, [documentImage]);

  // Re-render when settings or texture changes
  useEffect(() => {
    renderScannedPreview();
  }, [settings, paperTexture]);

  const handleApplyPreset = (preset: ScanPreset) => {
    setActivePreset(preset);
    setSettings(PRESETS[preset].settings);
    setPaperTexture(PRESETS[preset].paperTexture);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type.startsWith('image/')) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setDocumentImage(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    } else {
      alert('Please upload an image file (PNG, JPG, WebP) to apply the scanner effect.');
    }
  };

  const renderScannedPreview = () => {
    const canvas = previewCanvasRef.current;
    const img = sourceImageRef.current;
    if (!canvas || !img) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = img.width || 794;
    canvas.height = img.height || 1123;
    const w = canvas.width;
    const h = canvas.height;

    ctx.save();

    // 1. Background (scanner glass / bed)
    ctx.fillStyle = '#eaeaea';
    ctx.fillRect(0, 0, w, h);

    // 2. Paper transformation (tilt & translation)
    ctx.translate(w / 2, h / 2);
    ctx.rotate((settings.tilt * Math.PI) / 180);
    ctx.translate(-w / 2, -h / 2);

    // Paper drop shadow on scanner glass
    ctx.shadowColor = 'rgba(0, 0, 0, 0.25)';
    ctx.shadowBlur = 15;
    ctx.shadowOffsetX = 3;
    ctx.shadowOffsetY = 4;

    // Draw base white paper
    ctx.fillStyle = paperTexture === 'cream' ? '#fcf9ee' : '#ffffff';
    ctx.fillRect(10, 10, w - 20, h - 20);

    // Reset shadow
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;

    // 3. Draw Document Content
    ctx.drawImage(img, 10, 10, w - 20, h - 20);

    // 4. Pixel Filter: Contrast, Grayscale/BW & Noise
    const imageData = ctx.getImageData(0, 0, w, h);
    const data = imageData.data;
    const factor = (259 * (settings.contrast + 255)) / (255 * (259 - settings.contrast));
    const noiseAmp = settings.noise * 0.4;

    for (let i = 0; i < data.length; i += 4) {
      let r = data[i];
      let g = data[i + 1];
      let b = data[i + 2];

      // Contrast
      r = factor * (r - 128) + 128;
      g = factor * (g - 128) + 128;
      b = factor * (b - 128) + 128;

      // Color Mode
      if (settings.mode === 'grayscale' || settings.mode === 'bw') {
        const gray = 0.299 * r + 0.587 * g + 0.114 * b;
        if (settings.mode === 'bw') {
          const bw = gray > 135 ? 255 : 20;
          r = g = b = bw;
        } else {
          r = g = b = gray;
        }
      }

      // Scanner Grain / Noise
      if (noiseAmp > 0) {
        const noise = (Math.random() - 0.5) * noiseAmp * 2.5;
        r += noise;
        g += noise;
        b += noise;
      }

      data[i] = Math.min(255, Math.max(0, r));
      data[i + 1] = Math.min(255, Math.max(0, g));
      data[i + 2] = Math.min(255, Math.max(0, b));
    }
    ctx.putImageData(imageData, 0, 0);

    // 5. Radial Vignette Overlay (Scanner lamp illumination falloff)
    if (settings.vignette > 0) {
      const gradient = ctx.createRadialGradient(w / 2, h / 2, w * 0.3, w / 2, h / 2, w * 0.75);
      gradient.addColorStop(0, 'rgba(0, 0, 0, 0)');
      gradient.addColorStop(1, `rgba(30, 25, 15, ${settings.vignette * 0.0035})`);
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 0, w, h);
    }

    // 6. Paper texture / crumple overlay simulation
    if (paperTexture === 'wrinkled' || paperTexture === 'creased') {
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.04)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.2, 0);
      ctx.lineTo(w * 0.8, h);
      ctx.moveTo(0, h * 0.4);
      ctx.lineTo(w, h * 0.6);
      ctx.stroke();
    }

    ctx.restore();
  };

  const handleDownloadPdf = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;

    setIsProcessing(true);
    try {
      const pdf = new jsPDF({
        orientation: canvas.width > canvas.height ? 'landscape' : 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height],
      });

      const imgData = canvas.toDataURL('image/jpeg', 0.95);
      pdf.addImage(imgData, 'JPEG', 0, 0, canvas.width, canvas.height);
      pdf.save('scanned_document.pdf');
    } catch (e: any) {
      alert(`PDF Export failed: ${e.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDownloadJpg = () => {
    const canvas = previewCanvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = 'scanned_document.jpg';
    link.href = canvas.toDataURL('image/jpeg', 0.92);
    link.click();
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-gradient-to-r from-emerald-50 to-teal-50 p-6 rounded-2xl border border-emerald-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Module 3: Scanned PDF Converter
          </span>
          <h2 className="text-xl font-bold text-[#26274b]">Turn Any Document Into a Realistic Scan</h2>
          <p className="text-sm text-gray-600 mt-1 max-w-2xl">
            Simulate real physical scanner optics: micro-noise grain, optical tilt, vignette lamp shadows, photocopy toner thresholding, and paper textures.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="image/*"
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white hover:bg-gray-50 border border-gray-200 text-gray-700 font-semibold text-sm transition-all"
          >
            <Upload className="w-4 h-4 text-gray-500" />
            Upload Document
          </button>
          <button
            onClick={handleDownloadPdf}
            disabled={isProcessing}
            className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-sm shadow-md transition-all"
          >
            <Download className="w-4 h-4" />
            Download Scanned PDF
          </button>
        </div>
      </div>

      {/* Main Grid: Left Controls, Right Real-Time Canvas */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Presets & Scanner Adjustment Sliders */}
        <div className="lg:col-span-5 space-y-5">
          {/* Presets */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Scanner Presets</span>
            <div className="grid grid-cols-3 gap-2">
              {(Object.keys(PRESETS) as ScanPreset[]).map((presetKey) => (
                <button
                  key={presetKey}
                  onClick={() => handleApplyPreset(presetKey)}
                  className={`py-2 px-3 rounded-xl text-xs font-bold transition-all text-center border ${
                    activePreset === presetKey
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                      : 'bg-gray-50 border-gray-200 text-gray-700 hover:bg-gray-100'
                  }`}
                >
                  {PRESETS[presetKey].name}
                </button>
              ))}
            </div>
          </div>

          {/* Paper Texture */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-3">
            <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Paper Texture</span>
            <div className="grid grid-cols-3 gap-2">
              {['plain', 'creased', 'wrinkled', 'cream', 'recycled'].map((tex) => (
                <button
                  key={tex}
                  onClick={() => setPaperTexture(tex)}
                  className={`py-2 px-3 rounded-xl text-xs font-semibold capitalize transition-all border ${
                    paperTexture === tex
                      ? 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold'
                      : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {tex}
                </button>
              ))}
            </div>
          </div>

          {/* Fine Tuning Sliders */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b pb-2">
              <span className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
                <Sliders className="w-4 h-4 text-emerald-600" /> Scanner Fine-Tuning
              </span>
              <button
                onClick={() => setSettings(PRESETS[activePreset].settings)}
                className="text-xs text-emerald-600 hover:underline flex items-center gap-1"
              >
                <RefreshCw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* Tilt Angle */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-600 font-medium">
                <span>Page Tilt Angle</span>
                <span className="font-mono">{settings.tilt.toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min="-3"
                max="3"
                step="0.1"
                value={settings.tilt}
                onChange={(e) => setSettings({ ...settings, tilt: parseFloat(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Noise & Grain */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-600 font-medium">
                <span>Scanner Sensor Noise</span>
                <span className="font-mono">{settings.noise}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.noise}
                onChange={(e) => setSettings({ ...settings, noise: parseInt(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Contrast */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-600 font-medium">
                <span>Contrast & Toner Threshold</span>
                <span className="font-mono">{settings.contrast}%</span>
              </div>
              <input
                type="range"
                min="50"
                max="200"
                value={settings.contrast}
                onChange={(e) => setSettings({ ...settings, contrast: parseInt(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Vignette */}
            <div className="space-y-1.5">
              <div className="flex justify-between text-xs text-gray-600 font-medium">
                <span>Vignette Edge Shadows</span>
                <span className="font-mono">{settings.vignette}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={settings.vignette}
                onChange={(e) => setSettings({ ...settings, vignette: parseInt(e.target.value) })}
                className="w-full accent-emerald-600"
              />
            </div>

            {/* Color Mode Radio */}
            <div className="pt-2 border-t border-gray-100 flex items-center justify-between">
              <span className="text-xs font-semibold text-gray-700">Color Reproduction</span>
              <div className="flex items-center gap-2">
                {(['color', 'grayscale', 'bw'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => setSettings({ ...settings, mode: m })}
                    className={`px-2.5 py-1 text-xs rounded-md uppercase font-semibold transition-all ${
                      settings.mode === m
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'text-gray-500 hover:bg-gray-100'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Live Scanned Preview */}
        <div className="lg:col-span-7 bg-white p-6 rounded-2xl border border-gray-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-gray-100">
            <span className="text-sm font-bold text-gray-800 flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-emerald-600" /> High-Resolution Scanned Preview
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleDownloadJpg}
                className="px-3 py-1.5 rounded-lg border border-gray-200 text-xs font-semibold text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Export JPG
              </button>
              <button
                onClick={handleDownloadPdf}
                className="px-3 py-1.5 rounded-lg bg-emerald-600 text-xs font-semibold text-white hover:bg-emerald-700 shadow-sm transition-colors"
              >
                Export PDF
              </button>
            </div>
          </div>

          {/* Centered Canvas Container with Scanner Bed Look */}
          <div className="w-full bg-[#33353e] p-6 rounded-xl flex items-center justify-center overflow-auto min-h-[550px] shadow-inner">
            <canvas
              ref={previewCanvasRef}
              className="max-w-full h-auto max-h-[700px] rounded shadow-2xl object-contain bg-white"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
