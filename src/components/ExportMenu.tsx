import React, { useState, useRef, useEffect } from 'react';
import { Download, Image, FileText, Scan, ChevronDown, Layers } from 'lucide-react';

interface ExportMenuProps {
  onExportImage: (scanned?: boolean) => void;
  onExportPdf: (scanned?: boolean) => void;
  onExportAllPdf?: (scanned?: boolean) => void;
  totalPages?: number;
  disabled?: boolean;
  isLoading?: boolean;
}

export const ExportMenu: React.FC<ExportMenuProps> = ({
  onExportImage,
  onExportPdf,
  onExportAllPdf,
  totalPages = 1,
  disabled = false,
  isLoading = false,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const isMultiPage = totalPages > 1;

  return (
    <div className="relative w-full" ref={menuRef}>
      <button
        type="button"
        disabled={disabled || isLoading}
        onClick={() => setIsOpen(!isOpen)}
        className="w-full h-12 flex items-center justify-between px-5 font-bold text-sm text-white bg-[#474bff] hover:bg-[#383bd9] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-md shadow-indigo-200 transition-all"
      >
        <div className="flex items-center space-x-2">
          <Download className="w-4 h-4" />
          <span>{isLoading ? 'Processing Export...' : 'Export Handwriting'}</span>
        </div>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <div className="absolute left-0 right-0 mt-2 bg-white border border-[#e1e1ef] rounded-xl shadow-xl z-30 py-1.5 overflow-hidden animate-in fade-in-50 slide-in-from-top-2 duration-150">
          {/* Multi-page option: Download All Pages as Single PDF */}
          {isMultiPage && onExportAllPdf && (
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onExportAllPdf(false);
              }}
              className="w-full px-4 py-2.5 flex items-center space-x-3 text-left hover:bg-indigo-50/70 transition-colors"
            >
              <Layers className="w-4 h-4 text-[#474bff]" />
              <div>
                <div className="text-sm font-semibold text-[#26274b]">Download All Pages as Single PDF</div>
                <div className="text-xs text-gray-400">All {totalPages} pages compiled in one document</div>
              </div>
            </button>
          )}

          {/* Download Current Page as Image */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onExportImage(false);
            }}
            className={`w-full px-4 py-2.5 flex items-center space-x-3 text-left hover:bg-indigo-50/70 transition-colors ${
              isMultiPage ? 'border-t border-gray-100' : ''
            }`}
          >
            <Image className="w-4 h-4 text-[#474bff]" />
            <div>
              <div className="text-sm font-semibold text-[#26274b]">
                {isMultiPage ? 'Download Current Page as Image' : 'Download Image'}
              </div>
              <div className="text-xs text-gray-400">High-resolution JPG format</div>
            </div>
          </button>

          {/* Download Current Page as PDF */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onExportPdf(false);
            }}
            className="w-full px-4 py-2.5 flex items-center space-x-3 text-left hover:bg-indigo-50/70 transition-colors border-t border-gray-100"
          >
            <FileText className="w-4 h-4 text-[#474bff]" />
            <div>
              <div className="text-sm font-semibold text-[#26274b]">
                {isMultiPage ? 'Download Current Page as PDF' : 'Download PDF'}
              </div>
              <div className="text-xs text-gray-400">Standard printable A4 document</div>
            </div>
          </button>

          {/* Make It Look Scanned */}
          <button
            type="button"
            onClick={() => {
              setIsOpen(false);
              onExportPdf(true);
            }}
            className="w-full px-4 py-2.5 flex items-center space-x-3 text-left hover:bg-indigo-50/70 transition-colors border-t border-gray-100"
          >
            <Scan className="w-4 h-4 text-[#474bff]" />
            <div>
              <div className="text-sm font-semibold text-[#26274b]">Make It Look Scanned</div>
              <div className="text-xs text-gray-400">Adds scanner tilt, paper grain and shadow</div>
            </div>
          </button>
        </div>
      )}
    </div>
  );
};
