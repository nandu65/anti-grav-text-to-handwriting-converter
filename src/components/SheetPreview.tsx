import React, { useRef, useEffect, useState } from 'react';
import { Maximize2, Sparkles, ChevronLeft, ChevronRight } from 'lucide-react';
import { DocumentState } from '../types';
import { SheetPaper } from './SheetPaper';

interface SheetPreviewProps {
  state: DocumentState;
  setState: React.Dispatch<React.SetStateAction<DocumentState>>;
  resultRef: React.RefObject<HTMLDivElement>;
  onOpenFullscreen: () => void;
}

export const SheetPreview: React.FC<SheetPreviewProps> = ({
  state,
  setState,
  resultRef,
  onOpenFullscreen,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.6);

  // ResizeObserver to calculate dynamic --scale
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const updateScale = () => {
      const containerWidth = el.clientWidth - 32;
      const computedScale = Math.min(1, Math.max(0.3, containerWidth / 794));
      setScale(computedScale);
    };

    updateScale();
    const ro = new ResizeObserver(updateScale);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const totalPages = Math.max(1, state.pages?.length || 1);

  return (
    <div className="w-full flex flex-col items-center">
      {/* High Quality Export switch bar */}
      <div className="w-full bg-white border border-[#e1e1ef] rounded-xl px-4 py-3 mb-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-2.5">
          <Sparkles className="w-4 h-4 text-[#474bff]" />
          <div>
            <div className="text-xs font-bold text-[#26274b]">High quality export</div>
            <div className="text-[11px] text-gray-400">Twice the resolution (192 DPI), sharper on screen and in print</div>
          </div>
        </div>
        <label className="relative inline-flex items-center cursor-pointer">
          <input
            type="checkbox"
            checked={state.highQuality}
            onChange={(e) => setState((prev) => ({ ...prev, highQuality: e.target.checked }))}
            className="sr-only peer"
          />
          <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#474bff]"></div>
        </label>
      </div>

      {/* The Workspace Bed */}
      <div ref={containerRef} className="workspace-sheet w-full flex justify-center">
        <div className="sheet-bed relative">
          <div className="sheet-frame relative">
            {/* Fullscreen Button */}
            <button
              type="button"
              onClick={onOpenFullscreen}
              title="View full screen"
              className="absolute -top-3 -right-3 z-20 w-8 h-8 rounded-full bg-white border border-[#e1e1ef] shadow-md flex items-center justify-center text-gray-600 hover:text-[#474bff] transition-colors"
            >
              <Maximize2 className="w-4 h-4" />
            </button>

            {/* Scaled Wrapper */}
            <div
              className="result-wrapper is-scaled shadow-lg rounded-sm"
              style={{
                width: `${Math.round(794 * scale)}px`,
                height: `${Math.round(1123 * scale)}px`,
                ['--scale' as any]: scale,
              }}
            >
              <div
                className="result-scaler"
                style={{
                  transform: `scale(${scale})`,
                  transformOrigin: 'top left',
                }}
              >
                {/* The Target Printable / Exportable Page */}
                <div ref={resultRef} id="result" className="result">
                  <SheetPaper state={state} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Viewer Pager for Multi-Page Navigation */}
      {totalPages > 1 && (
        <div className="mt-4 flex items-center space-x-3 px-4 py-2 bg-white border border-[#e1e1ef] rounded-full shadow-sm text-xs text-[#26274b]">
          <button
            type="button"
            disabled={state.currentPage <= 1}
            onClick={() => setState((prev) => ({ ...prev, currentPage: Math.max(1, prev.currentPage - 1) }))}
            className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Previous page"
          >
            <ChevronLeft className="w-4 h-4 text-[#474bff]" />
          </button>

          <span className="font-semibold select-none">
            Page <b className="text-[#474bff]">{state.currentPage}</b> of {totalPages}
          </span>

          <button
            type="button"
            disabled={state.currentPage >= totalPages}
            onClick={() => setState((prev) => ({ ...prev, currentPage: Math.min(totalPages, prev.currentPage + 1) }))}
            className="p-1 rounded-full hover:bg-gray-100 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            title="Next page"
          >
            <ChevronRight className="w-4 h-4 text-[#474bff]" />
          </button>
        </div>
      )}
    </div>
  );
};
