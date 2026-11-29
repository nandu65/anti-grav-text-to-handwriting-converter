import React from 'react';
import { Share2, Heart, Flag, PenTool } from 'lucide-react';

export const ToolHeader: React.FC = () => {
  return (
    <div className="w-full mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#e1e1ef]">
        <div className="flex items-center space-x-3.5">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#474bff] to-[#6c70ff] flex items-center justify-center text-white shadow-md shadow-indigo-100 flex-shrink-0">
            <PenTool className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-[#26274b] tracking-tight">
              Text to Handwriting Converter
            </h1>
            <p className="text-sm text-[#8a8ca3] mt-0.5">
              Turn digital text, Word documents or notes into realistic handwriting on paper.
            </p>
          </div>
        </div>

        {/* Tool Actions */}
        <div className="flex items-center space-x-2">
          <button 
            title="Share tool"
            onClick={() => {
              if (navigator.share) {
                navigator.share({ title: 'Text to Handwriting Converter', url: window.location.href });
              } else {
                navigator.clipboard.writeText(window.location.href);
                alert('Tool link copied to clipboard!');
              }
            }}
            className="flex items-center space-x-1.5 px-3 py-1.5 text-sm font-medium text-[#26274b] bg-white border border-[#e1e1ef] hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Share2 className="w-4 h-4 text-gray-500" />
            <span className="hidden sm:inline">Share</span>
          </button>
          <button 
            title="Add to favorites"
            onClick={(e) => {
              e.currentTarget.classList.toggle('text-rose-500');
            }}
            className="p-2 text-[#26274b] bg-white border border-[#e1e1ef] hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Heart className="w-4 h-4" />
          </button>
          <button 
            title="Report problem"
            onClick={() => alert('Feedback submitted! Thank you.')}
            className="p-2 text-[#26274b] bg-white border border-[#e1e1ef] hover:bg-gray-50 rounded-lg transition-colors"
          >
            <Flag className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
