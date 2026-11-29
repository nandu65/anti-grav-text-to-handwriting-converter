import React from 'react';
import { Search, Sparkles } from 'lucide-react';

export const Header: React.FC = () => {
  return (
    <header className="w-full bg-white border-b border-[#e1e1ef] sticky top-0 z-50">
      <div className="max-w-[1400px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <div className="flex items-center space-x-3">
          <a href="#" className="flex items-center space-x-2 text-decoration-none">
            <div className="w-9 h-9 rounded-lg bg-[#474bff] flex items-center justify-center text-white font-black text-xl shadow-md shadow-indigo-100">
              1
            </div>
            <div className="flex flex-col">
              <span className="font-extrabold text-xl tracking-tight text-[#26274b]">
                10015<span className="text-[#474bff]">.io</span>
              </span>
            </div>
          </a>
          <span className="hidden sm:inline-block text-xs font-semibold px-2.5 py-0.5 rounded-full bg-indigo-50 text-[#474bff]">
            Clean-Room Edition
          </span>
        </div>

        {/* Global Search Bar */}
        <div className="hidden md:flex items-center flex-1 max-w-md mx-8 relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-3.5" />
          <input
            type="text"
            placeholder="Search Tools (e.g. text, handwriting, pdf)..."
            className="w-full pl-10 pr-4 py-2 bg-[#f8f9fc] border border-[#e1e1ef] rounded-lg text-sm text-[#26274b] focus:outline-none focus:border-[#474bff] focus:ring-2 focus:ring-[#474bff]/20 transition-all"
            readOnly
            value=""
          />
        </div>

        {/* User / Actions */}
        <div className="flex items-center space-x-3">
          <button className="flex items-center space-x-1.5 px-3 py-1.5 text-xs font-medium text-amber-700 bg-amber-50 border border-amber-200/60 rounded-md">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>All Features Unlocked</span>
          </button>
          <button className="px-4 py-2 text-sm font-semibold text-white bg-[#474bff] hover:bg-[#383bd9] rounded-lg shadow-sm transition-colors">
            Sign in
          </button>
        </div>
      </div>
    </header>
  );
};
