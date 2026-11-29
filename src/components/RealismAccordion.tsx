import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Shuffle } from 'lucide-react';
import { RealismLevel } from '../types';

interface RealismAccordionProps {
  realism: RealismLevel;
  setRealism: (r: RealismLevel) => void;
  onShuffle: () => void;
}

export const RealismAccordion: React.FC<RealismAccordionProps> = ({
  realism,
  setRealism,
  onShuffle,
}) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="w-full bg-white border border-[#e1e1ef] rounded-xl overflow-hidden shadow-sm mb-4">
      {/* Header Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3.5 flex items-center justify-between text-left hover:bg-gray-50/70 transition-colors"
      >
        <div>
          <div className="font-bold text-sm text-[#26274b]">Realism</div>
          <div className="text-xs text-gray-500 mt-0.5 capitalize">
            {realism}
          </div>
        </div>
        {isOpen ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
      </button>

      {/* Accordion Body */}
      {isOpen && (
        <div className="p-4 pt-2 border-t border-[#f0f0f8] space-y-3">
          <p className="text-xs text-gray-500 leading-relaxed">
            No two words or letters come out quite alike, as when written by hand.
          </p>

          {/* Presets: Off, Subtle, Natural, Messy */}
          <div className="grid grid-cols-4 gap-2">
            {(['off', 'subtle', 'natural', 'messy'] as RealismLevel[]).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setRealism(level)}
                className={`py-1.5 text-xs font-semibold capitalize rounded-lg border transition-all ${
                  realism === level
                    ? 'bg-indigo-50 border-[#474bff] text-[#474bff]'
                    : 'border-[#e1e1ef] text-gray-600 hover:bg-gray-50'
                }`}
              >
                {level}
              </button>
            ))}
          </div>

          {/* Shuffle button */}
          <div className="pt-2 flex items-center justify-between">
            <span className="text-xs text-gray-400">
              {realism === 'off' ? 'Realism disabled' : 'An everyday hand variation'}
            </span>
            <button
              type="button"
              onClick={onShuffle}
              disabled={realism === 'off'}
              className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-[#474bff] bg-indigo-50 hover:bg-indigo-100 disabled:opacity-50 disabled:pointer-events-none rounded-lg transition-colors"
            >
              <Shuffle className="w-3.5 h-3.5" />
              <span>Shuffle</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
