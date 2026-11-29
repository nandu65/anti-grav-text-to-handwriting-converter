import React, { useState, useEffect, useRef, useMemo } from 'react';
import {
  Search,
  Check,
  Star,
  Plus,
  PenTool,
  Clock,
  Sparkles,
  ChevronDown,
  X,
  ExternalLink,
} from 'lucide-react';
import { HANDWRITING_FONTS, ensureFontLoaded, preloadCommonFonts } from '../lib/fonts';
import {
  HandwritingProfile,
  getAllProfiles,
  getFavoriteFonts,
  toggleFavoriteFont,
  getRecentFonts,
  addRecentFont,
} from '../lib/storage';
import { HandwritingFont } from '../types';

interface FontSelectorProps {
  selectedFontName: string;
  onSelectFont: (font: { name: string; family: string; customProfileId?: string }) => void;
  onOpenHandwritingStudio: (profileToEdit?: HandwritingProfile) => void;
  onOpenAIClone?: (profileToEdit?: HandwritingProfile) => void;
}

export const FontSelector: React.FC<FontSelectorProps> = ({
  selectedFontName,
  onSelectFont,
  onOpenHandwritingStudio,
  onOpenAIClone,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFilter, setSelectedFilter] = useState<string>('all');
  const [customProfiles, setCustomProfiles] = useState<HandwritingProfile[]>([]);
  const [favoriteFonts, setFavoriteFonts] = useState<string[]>([]);
  const [recentFonts, setRecentFonts] = useState<string[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Load custom profiles, favorites, and recent fonts
  const refreshStorageData = async () => {
    try {
      const profiles = await getAllProfiles();
      setCustomProfiles(profiles);
      setFavoriteFonts(getFavoriteFonts());
      setRecentFonts(getRecentFonts());
    } catch {
      // ignore
    }
  };

  useEffect(() => {
    preloadCommonFonts();
    refreshStorageData();
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleOutsideClick);
      setTimeout(() => searchInputRef.current?.focus(), 50);
      refreshStorageData();
    }
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
    };
  }, [isOpen]);

  // Ensure current selected font is loaded
  useEffect(() => {
    if (selectedFontName) {
      ensureFontLoaded(selectedFontName);
    }
  }, [selectedFontName]);

  // Active font info
  const activeProfile = customProfiles.find((p) => p.name === selectedFontName);
  const activeBuiltin = HANDWRITING_FONTS.find((f) => f.name === selectedFontName);

  const handleToggleFavorite = (e: React.MouseEvent, fontName: string) => {
    e.stopPropagation();
    toggleFavoriteFont(fontName);
    setFavoriteFonts(getFavoriteFonts());
  };

  const handleSelectBuiltin = (font: HandwritingFont) => {
    ensureFontLoaded(font.name);
    addRecentFont(font.name);
    onSelectFont({
      name: font.name,
      family: font.family,
    });
    setIsOpen(false);
  };

  const handleSelectProfile = (profile: HandwritingProfile) => {
    addRecentFont(profile.name);
    onSelectFont({
      name: profile.name,
      family: `'Gloria Hallelujah', cursive`, // fallback
      customProfileId: profile.id,
    });
    setIsOpen(false);
  };

  // Filtered font lists
  const filteredFonts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return HANDWRITING_FONTS.filter((font) => {
      const matchesSearch =
        !q ||
        font.name.toLowerCase().includes(q) ||
        font.category.toLowerCase().includes(q) ||
        (font.support && font.support.toLowerCase().includes(q)) ||
        (font.styleCategory && font.styleCategory.toLowerCase().includes(q));

      if (!matchesSearch) return false;

      if (selectedFilter === 'all') return true;
      if (selectedFilter === 'favorites') return favoriteFonts.includes(font.name);
      if (selectedFilter === 'cursive') return font.styleCategory === 'Cursive' || font.joinsLetters;
      if (selectedFilter === 'casual') return font.styleCategory === 'Casual';
      if (selectedFilter === 'neat') return font.styleCategory === 'Neat';
      if (selectedFilter === 'messy') return font.styleCategory === 'Messy';
      if (selectedFilter === 'indic') {
        return (
          font.category === 'Devanagari' ||
          font.category === 'Telugu' ||
          font.category === 'Kannada' ||
          font.category === 'Tamil' ||
          font.category === 'Bengali' ||
          font.category === 'Gujarati' ||
          font.category === 'Malayalam'
        );
      }
      if (selectedFilter === 'urdu_arabic') return font.category === 'Urdu' || font.category === 'Arabic';
      if (selectedFilter === 'cyrillic_greek') {
        return (
          font.category.includes('Cyrillic') ||
          font.category.includes('Greek') ||
          (font.support && (font.support.includes('Cyrillic') || font.support.includes('Greek')))
        );
      }
      if (selectedFilter === 'east_asian') {
        return font.category === 'Korean' || font.category === 'Japanese' || font.category === 'Chinese';
      }

      return true;
    });
  }, [searchQuery, selectedFilter, favoriteFonts]);

  // Filtered custom profiles
  const filteredProfiles = useMemo(() => {
    if (selectedFilter !== 'all' && selectedFilter !== 'my_handwriting' && selectedFilter !== 'favorites') {
      return [];
    }
    const q = searchQuery.toLowerCase().trim();
    return customProfiles.filter((p) => !q || p.name.toLowerCase().includes(q));
  }, [customProfiles, searchQuery, selectedFilter]);

  const recentBuiltins = useMemo(() => {
    return recentFonts
      .map((name) => HANDWRITING_FONTS.find((f) => f.name === name))
      .filter((f): f is HandwritingFont => Boolean(f))
      .slice(0, 4);
  }, [recentFonts]);

  return (
    <div className="relative w-full" ref={dropdownRef}>
      {/* Trigger Button */}
      <button
        type="button"
        id="font-family"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between px-3.5 py-2.5 bg-white border border-[#e1e1ef] hover:border-[#474bff]/50 rounded-xl shadow-sm text-left transition-all group focus:outline-none focus:ring-2 focus:ring-[#474bff]/20"
      >
        <div className="flex items-center space-x-3 overflow-hidden">
          <div className="w-8 h-8 rounded-lg bg-indigo-50 text-[#474bff] flex items-center justify-center flex-shrink-0 font-bold text-xs">
            {activeProfile ? '✍' : 'Aa'}
          </div>
          <div className="truncate">
            <div
              className="text-base sm:text-lg text-[#26274b] font-medium truncate leading-tight"
              style={{
                fontFamily: activeProfile
                  ? "'Gloria Hallelujah', cursive"
                  : activeBuiltin?.family || "'Gloria Hallelujah', cursive",
              }}
            >
              {selectedFontName || 'Gloria Hallelujah'}
            </div>
            <div className="text-[11px] text-gray-400 flex items-center gap-1.5 mt-0.5">
              {activeProfile ? (
                <span className="text-emerald-600 font-semibold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Custom Handwriting ({Object.keys(activeProfile.glyphs).length} glyphs)
                </span>
              ) : (
                <>
                  <span>{activeBuiltin?.category || 'Handwriting'}</span>
                  {activeBuiltin?.styleCategory && (
                    <>
                      <span>•</span>
                      <span>{activeBuiltin.styleCategory}</span>
                    </>
                  )}
                </>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-2 flex-shrink-0 ml-2">
          {favoriteFonts.includes(selectedFontName) && (
            <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          )}
          <ChevronDown
            className={`w-4 h-4 text-gray-400 transition-transform duration-200 ${
              isOpen ? 'rotate-180 text-[#474bff]' : ''
            }`}
          />
        </div>
      </button>

      {/* Dropdown Menu Modal / Panel */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 bg-white rounded-2xl border border-[#d0d0e6] shadow-2xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-150 min-h-[380px] max-h-[520px] flex flex-col ring-1 ring-black/10">
          {/* Search Header */}
          <div className="p-3 border-b border-[#f0f0f8] bg-[#fbfbff] space-y-2 flex-shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by font name, language (Hindi, Telugu, Kannada), or style..."
                className="w-full pl-9 pr-8 py-2 text-xs sm:text-sm bg-white border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff] focus:ring-2 focus:ring-[#474bff]/15"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Filter Pills with hidden scrollbar */}
            <div className="flex items-center space-x-1.5 overflow-x-auto pb-1 text-[11px] no-scrollbar">
              {[
                { id: 'all', label: 'All Fonts' },
                { id: 'favorites', label: `⭐ Favorites (${favoriteFonts.length})` },
                { id: 'my_handwriting', label: `✍ My Handwritings (${customProfiles.length})` },
                { id: 'cursive', label: 'Cursive' },
                { id: 'casual', label: 'Casual' },
                { id: 'neat', label: 'Neat' },
                { id: 'messy', label: 'Messy' },
                { id: 'indic', label: 'Hindi / Telugu / Kannada' },
                { id: 'urdu_arabic', label: 'Urdu & Arabic' },
                { id: 'cyrillic_greek', label: 'Cyrillic & Greek' },
                { id: 'east_asian', label: 'East Asian' },
              ].map((pill) => (
                <button
                  key={pill.id}
                  type="button"
                  onClick={() => setSelectedFilter(pill.id)}
                  className={`px-2.5 py-1 rounded-full whitespace-nowrap font-medium transition-all ${
                    selectedFilter === pill.id
                      ? 'bg-[#474bff] text-white shadow-sm'
                      : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {pill.label}
                </button>
              ))}
            </div>
          </div>

          {/* Scrollable Font Options List */}
          <div className="overflow-y-auto flex-1 divide-y divide-[#f5f5fc] p-1.5">
            {/* 1. MY HANDWRITINGS SECTION */}
            {(selectedFilter === 'all' || selectedFilter === 'my_handwriting' || selectedFilter === 'favorites') && (
              <div className="mb-2">
                <div className="px-3 py-1.5 flex items-center justify-between text-[11px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/70 rounded-md">
                  <span>My Handwritings ({customProfiles.length})</span>
                  <div className="flex items-center gap-2">
                    {onOpenAIClone && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setIsOpen(false);
                          onOpenAIClone();
                        }}
                        className="flex items-center gap-1 text-blue-600 hover:underline normal-case font-semibold text-xs"
                      >
                        <Sparkles className="w-3 h-3 text-blue-500" />
                        <span>AI Clone from PDF</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setIsOpen(false);
                        onOpenHandwritingStudio();
                      }}
                      className="flex items-center gap-1 text-[#474bff] hover:underline normal-case font-semibold text-xs"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Draw New</span>
                    </button>
                  </div>
                </div>

                {filteredProfiles.length === 0 ? (
                  <div className="px-4 py-3 text-center bg-indigo-50/30 rounded-xl my-1 border border-dashed border-indigo-100">
                    <p className="text-xs text-gray-500 mb-1.5">No custom handwritings created yet.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setIsOpen(false);
                        onOpenHandwritingStudio();
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#474bff] text-white font-medium text-xs shadow-sm hover:bg-[#383be0]"
                    >
                      <PenTool className="w-3 h-3" />
                      <span>Draw Your Handwriting Now</span>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-1 mt-1">
                    {filteredProfiles.map((profile) => {
                      const isSelected = selectedFontName === profile.name;
                      const drawnGlyphCount = Object.keys(profile.glyphs).length;
                      return (
                        <div
                          key={profile.id}
                          onClick={() => handleSelectProfile(profile)}
                          className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all border ${
                            isSelected
                              ? 'bg-indigo-50/70 border-[#474bff]/40 shadow-sm'
                              : 'bg-white hover:bg-gray-50/80 border-transparent hover:border-gray-200'
                          }`}
                        >
                          <div className="flex-1 min-w-0 mr-3">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-sm text-[#26274b]">{profile.name}</span>
                              <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                                {drawnGlyphCount} glyphs
                              </span>
                              {profile.isAiCloned && (
                                <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-blue-100 text-blue-700 border border-blue-200 flex items-center gap-0.5">
                                  <Sparkles className="w-2.5 h-2.5 text-blue-600" /> AI Cloned
                                </span>
                              )}
                            </div>

                            {/* Render small row of drawn glyphs */}
                            <div className="flex items-center gap-1 mt-1 overflow-hidden h-6">
                              {Object.keys(profile.glyphs)
                                .slice(0, 10)
                                .map((char) => {
                                  const g = profile.glyphs[char];
                                  return (
                                    <div
                                      key={char}
                                      className="w-5 h-5 flex items-center justify-center bg-gray-100/80 rounded"
                                    >
                                      {g.svgPath ? (
                                        <svg viewBox={g.viewBox || '0 0 100 100'} className="w-4 h-4">
                                          <path
                                            d={g.svgPath}
                                            fill="none"
                                            stroke="#1e293b"
                                            strokeWidth="8"
                                            strokeLinecap="round"
                                          />
                                        </svg>
                                      ) : (
                                        <span className="text-[10px] font-bold text-gray-700">{char}</span>
                                      )}
                                    </div>
                                  );
                                })}
                            </div>
                          </div>

                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setIsOpen(false);
                                onOpenHandwritingStudio(profile);
                              }}
                              title="Edit this handwriting"
                              className="p-1.5 rounded-lg text-gray-400 hover:text-[#474bff] hover:bg-indigo-50 transition-colors"
                            >
                              <PenTool className="w-3.5 h-3.5" />
                            </button>
                            {isSelected && <Check className="w-4 h-4 text-[#474bff]" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* 2. RECENTLY USED SECTION (when no search query) */}
            {!searchQuery && selectedFilter === 'all' && recentBuiltins.length > 0 && (
              <div className="mb-2">
                <div className="px-3 py-1 flex items-center gap-1.5 text-[11px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/50 rounded">
                  <Clock className="w-3 h-3 text-gray-400" />
                  <span>Recently Used</span>
                </div>
                <div className="grid grid-cols-2 gap-1 mt-1 px-1">
                  {recentBuiltins.map((f) => (
                    <button
                      key={f.name}
                      type="button"
                      onClick={() => handleSelectBuiltin(f)}
                      className="px-2.5 py-1.5 rounded-lg border border-gray-200 text-left hover:border-[#474bff] hover:bg-indigo-50/30 transition-all truncate"
                    >
                      <div
                        className="text-xs font-semibold text-[#26274b] truncate"
                        style={{ fontFamily: f.family }}
                      >
                        {f.name}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 3. BUILT-IN HANDWRITING FONTS LIST */}
            <div className="space-y-1">
              <div className="px-3 py-1 text-[11px] font-bold text-gray-400 uppercase tracking-wider bg-gray-50/50 rounded">
                <span>Handwriting Fonts ({filteredFonts.length})</span>
              </div>

              {filteredFonts.length === 0 ? (
                <div className="p-6 text-center text-xs text-gray-400">
                  No handwriting fonts matched your search.
                </div>
              ) : (
                filteredFonts.map((font) => {
                  const isSelected = selectedFontName === font.name;
                  const isFav = favoriteFonts.includes(font.name);

                  // Trigger dynamic font loading on render
                  ensureFontLoaded(font.name);

                  return (
                    <div
                      key={font.name}
                      onClick={() => handleSelectBuiltin(font)}
                      className={`p-3 rounded-xl flex items-center justify-between cursor-pointer transition-all border ${
                        isSelected
                          ? 'bg-indigo-50/70 border-[#474bff]/40 shadow-sm'
                          : 'bg-white hover:bg-gray-50/80 border-transparent hover:border-gray-200'
                      }`}
                    >
                      <div className="flex-1 min-w-0 mr-3">
                        {/* Font Title in its ACTUAL font family */}
                        <div className="flex items-center space-x-2">
                          <span
                            className="text-base sm:text-lg text-[#26274b] font-medium leading-none"
                            style={{ fontFamily: font.family }}
                          >
                            {font.name}
                          </span>
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-gray-100 text-gray-600">
                            {font.category}
                          </span>
                          {font.joinsLetters && (
                            <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-50 text-amber-700">
                              Cursive
                            </span>
                          )}
                        </div>

                        {/* Sample Preview Text Rendered in that font */}
                        <div
                          className="text-xs text-gray-500 mt-1 truncate"
                          style={{ fontFamily: font.family }}
                        >
                          {font.sampleText || 'Sphinx of black quartz, judge my vow.'}
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 flex-shrink-0">
                        {/* Star Favorite Toggle */}
                        <button
                          type="button"
                          onClick={(e) => handleToggleFavorite(e, font.name)}
                          title={isFav ? 'Remove from favorites' : 'Add to favorites'}
                          className="p-1 rounded text-gray-300 hover:text-amber-400 transition-colors"
                        >
                          <Star
                            className={`w-4 h-4 ${
                              isFav ? 'text-amber-400 fill-amber-400' : 'text-gray-300'
                            }`}
                          />
                        </button>

                        {isSelected && <Check className="w-4 h-4 text-[#474bff]" />}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Footer with Quick Action */}
          <div className="p-3 border-t border-[#f0f0f8] bg-[#fbfbff] flex items-center justify-between text-xs">
            <span className="text-gray-500 font-medium">
              {HANDWRITING_FONTS.length} fonts available • {customProfiles.length} custom styles
            </span>
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                onOpenHandwritingStudio();
              }}
              className="font-bold text-[#474bff] hover:underline flex items-center gap-1"
            >
              <PenTool className="w-3.5 h-3.5" />
              <span>Handwriting Studio</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
