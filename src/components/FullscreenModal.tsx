import React from 'react';
import { X } from 'lucide-react';
import { DocumentState } from '../types';
import { SheetPaper } from './SheetPaper';

interface FullscreenModalProps {
  isOpen: boolean;
  onClose: () => void;
  state: DocumentState;
}

export const FullscreenModal: React.FC<FullscreenModalProps> = ({
  isOpen,
  onClose,
  state,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex flex-col items-center overflow-y-auto p-4 sm:p-8 animate-in fade-in-50">
      <div className="w-full max-w-4xl flex items-center justify-between pb-4 text-white">
        <div>
          <h2 className="font-bold text-lg">Full Screen Preview</h2>
          <p className="text-xs text-gray-400">Exact 100% scale representation of the output page</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          <X className="w-6 h-6" />
        </button>
      </div>

      <div className="my-auto shadow-2xl rounded-sm overflow-hidden">
        <SheetPaper state={state} />
      </div>
    </div>
  );
};
