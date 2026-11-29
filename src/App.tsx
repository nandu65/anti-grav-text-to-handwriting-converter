import React, { useState, useRef, useMemo, useEffect } from 'react';
import { Header } from './components/Header';
import { ToolHeader } from './components/ToolHeader';
import { InputSection } from './components/InputSection';
import { StyleAccordion } from './components/StyleAccordion';
import { PageLayoutAccordion } from './components/PageLayoutAccordion';
import { RealismAccordion } from './components/RealismAccordion';
import { ExportMenu } from './components/ExportMenu';
import { SheetPreview } from './components/SheetPreview';
import { SheetPaper } from './components/SheetPaper';
import { CustomHandwritingModal } from './components/CustomHandwritingModal';
import { AICloneModal } from './components/AICloneModal';
import { FullscreenModal } from './components/FullscreenModal';
import { CommentsSection } from './components/CommentsSection';

// Modules
import { FontBuilderModule } from './components/modules/FontBuilderModule';
import { ScannedPdfModule } from './components/modules/ScannedPdfModule';
import { GraphPaperModule } from './components/modules/GraphPaperModule';
import { WorksheetsModule } from './components/modules/WorksheetsModule';

import { DocumentState } from './types';
import { exportToImage, exportToPdf, exportAllPagesToPdf } from './lib/exporter';
import { paginateText } from './lib/pagination';
import { HandwritingProfile, getAllProfiles, getProfileById, saveProfile } from './lib/storage';
import { ensureFontLoaded } from './lib/fonts';
import { PenTool, Type, FileSearch, Grid, BookOpen } from 'lucide-react';

export type SuiteTab = 'handwriting' | 'your_font' | 'scanned_pdf' | 'graph_paper' | 'worksheets';

const INITIAL_TEXT = `Turn digital text into realistic handwriting.
Notebook papers and 42 fonts, Hindi to Urdu.
Every word is subtly tilted, margins adjust cleanly, and ink density flows like a natural pen.

Free JPG or PDF export with optional realistic scanner effect.`;

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SuiteTab>('handwriting');
  const resultRef = useRef<HTMLDivElement>(null);
  const hiddenPagesRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isCustomHandwritingOpen, setIsCustomHandwritingOpen] = useState(false);
  const [editingProfile, setEditingProfile] = useState<HandwritingProfile | null>(null);
  const [isAICloneOpen, setIsAICloneOpen] = useState(false);
  const [editingAIProfile, setEditingAIProfile] = useState<HandwritingProfile | null>(null);
  const [isFullscreenOpen, setIsFullscreenOpen] = useState(false);
  const [handoffImage, setHandoffImage] = useState<string | undefined>(undefined);

  const [state, setState] = useState<DocumentState>({
    mode: 'text',
    text: INITIAL_TEXT,
    editorHtml: '',
    headerName: '',
    headerDate: '',
    headerTitle: '',
    fontFamily: 'Gloria Hallelujah',
    customProfileId: undefined,
    customProfile: null,
    fontSize: 16,
    inkColor: '#000000',
    paperId: 'white-paper-1',
    margin: 'normal',
    lineSpacing: 'normal',
    wordSpacing: 'normal',
    letterSpacing: 'normal',
    showMarginLine: true,
    showPageNumbers: false,
    realism: 'natural',
    seed: 42,
    highQuality: true,
    pages: [INITIAL_TEXT],
    currentPage: 1,
    totalPages: 1,
    zoomScale: 0.6,
  });

  // Load saved state or active profile on startup from IndexedDB / LocalStorage
  useEffect(() => {
    const initStorage = async () => {
      try {
        const lastFontName = localStorage.getItem('hw_last_selected_font');
        const lastProfileId = localStorage.getItem('hw_last_selected_profile_id');

        if (lastProfileId) {
          const profile = await getProfileById(lastProfileId);
          if (profile) {
            setState((prev) => ({
              ...prev,
              fontFamily: profile.name,
              customProfileId: profile.id,
              customProfile: profile,
            }));
            return;
          }
        }

        if (lastFontName) {
          ensureFontLoaded(lastFontName);
          setState((prev) => ({
            ...prev,
            fontFamily: lastFontName,
            customProfileId: undefined,
            customProfile: null,
          }));
        }
      } catch (err) {
        console.warn('Could not restore last font session:', err);
      }
    };
    initStorage();
  }, []);

  // Calculate pages whenever text, font, spacing, or margins change
  const computedPages = useMemo(() => {
    return paginateText(state.text, {
      fontSize: state.fontSize,
      lineSpacing: state.lineSpacing as any,
      margin: state.margin,
      hasHeader: Boolean(state.headerName || state.headerDate || state.headerTitle),
    });
  }, [state.text, state.fontSize, state.lineSpacing, state.margin, state.headerName, state.headerDate, state.headerTitle]);

  useEffect(() => {
    setState((prev) => ({
      ...prev,
      pages: computedPages,
      totalPages: computedPages.length,
      currentPage: Math.min(prev.currentPage, Math.max(1, computedPages.length)),
    }));
  }, [computedPages]);

  const handleSelectFont = async (font: { name: string; family: string; customProfileId?: string }) => {
    if (font.customProfileId) {
      const profile = await getProfileById(font.customProfileId);
      setState((prev) => ({
        ...prev,
        fontFamily: font.name,
        customProfileId: font.customProfileId,
        customProfile: profile || null,
      }));
      localStorage.setItem('hw_last_selected_profile_id', font.customProfileId);
      localStorage.removeItem('hw_last_selected_font');
    } else {
      ensureFontLoaded(font.name);
      setState((prev) => ({
        ...prev,
        fontFamily: font.name,
        customProfileId: undefined,
        customProfile: null,
      }));
      localStorage.setItem('hw_last_selected_font', font.name);
      localStorage.removeItem('hw_last_selected_profile_id');
    }
  };

  const handleApplyCustomProfile = (profile: HandwritingProfile) => {
    setState((prev) => ({
      ...prev,
      fontFamily: profile.name,
      customProfileId: profile.id,
      customProfile: profile,
    }));
    localStorage.setItem('hw_last_selected_profile_id', profile.id);
    localStorage.removeItem('hw_last_selected_font');
  };

  const handleReset = () => {
    setState((prev) => ({
      ...prev,
      mode: 'text',
      text: INITIAL_TEXT,
      headerName: '',
      headerDate: '',
      headerTitle: '',
      fontFamily: 'Gloria Hallelujah',
      customProfileId: undefined,
      customProfile: null,
      fontSize: 16,
      inkColor: '#000000',
      paperId: 'white-paper-1',
      customPaperUrl: undefined,
      margin: 'normal',
      lineSpacing: 'normal',
      wordSpacing: 'normal',
      letterSpacing: 'normal',
      showMarginLine: true,
      showPageNumbers: false,
      realism: 'natural',
      seed: 42,
      currentPage: 1,
    }));
    localStorage.removeItem('hw_last_selected_profile_id');
    localStorage.setItem('hw_last_selected_font', 'Gloria Hallelujah');
  };

  const handleShuffle = () => {
    setState((prev) => ({
      ...prev,
      seed: Math.floor(Math.random() * 100000),
    }));
  };

  const handleExportImage = async (scanned: boolean = false) => {
    if (!resultRef.current) return;
    setIsExporting(true);
    try {
      await exportToImage({
        element: resultRef.current,
        highQuality: state.highQuality,
        scanned,
        filenamePrefix: `handwriting_page_${state.currentPage}`,
      });
    } catch (err: any) {
      alert(`Export failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportPdf = async (scanned: boolean = false) => {
    if (!resultRef.current) return;
    setIsExporting(true);
    try {
      await exportToPdf({
        element: resultRef.current,
        highQuality: state.highQuality,
        scanned,
        filenamePrefix: `handwriting_page_${state.currentPage}`,
      });
    } catch (err: any) {
      alert(`PDF Export failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  const handleExportAllPdf = async (scanned: boolean = false) => {
    if (!hiddenPagesRef.current) return;
    setIsExporting(true);
    try {
      const pageElements = Array.from(hiddenPagesRef.current.children) as HTMLElement[];
      await exportAllPagesToPdf({
        elements: pageElements.length > 0 ? pageElements : [resultRef.current!],
        highQuality: state.highQuality,
        scanned,
        filenamePrefix: 'handwriting_full_document',
      });
    } catch (err: any) {
      alert(`All Pages Export failed: ${err.message}`);
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9fc]">
      <Header />

      <main className="flex-1 max-w-[1400px] w-full mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <ToolHeader />

        {/* 5-Module Navigation Bar */}
        <div className="mb-8">
          <div className="bg-white p-1.5 rounded-2xl border border-[#e1e1ef] shadow-sm flex flex-wrap gap-1 sm:gap-2">
            {[
              { id: 'handwriting', label: 'Handwriting', icon: PenTool, desc: 'Text to Handwriting' },
              { id: 'your_font', label: 'Your Font', icon: Type, desc: 'Draw Your Font' },
              { id: 'scanned_pdf', label: 'Scanned PDF', icon: FileSearch, desc: 'Make It Look Scanned' },
              { id: 'graph_paper', label: 'Graph Paper', icon: Grid, desc: 'Grid & Isometric' },
              { id: 'worksheets', label: 'Worksheets', icon: BookOpen, desc: 'Practice & Tracing' },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as SuiteTab)}
                  className={`flex-1 min-w-[120px] sm:min-w-[160px] flex items-center justify-center gap-2 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    isActive
                      ? 'bg-[#474bff] text-white shadow-md shadow-indigo-200'
                      : 'text-[#50526a] hover:bg-gray-100/80 hover:text-[#26274b]'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab 1: Handwriting (Core Converter) */}
        {activeTab === 'handwriting' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Form Controls */}
            <div className="lg:col-span-5 space-y-4">
              <InputSection
                mode={state.mode}
                setMode={(m) => setState((prev) => ({ ...prev, mode: m }))}
                text={state.text}
                setText={(t) => setState((prev) => ({ ...prev, text: t }))}
                onReset={handleReset}
              />

              <StyleAccordion
                fontFamily={state.fontFamily}
                setFontFamily={(f) => setState((prev) => ({ ...prev, fontFamily: f }))}
                onSelectFont={handleSelectFont}
                fontSize={state.fontSize}
                setFontSize={(s) => setState((prev) => ({ ...prev, fontSize: s }))}
                inkColor={state.inkColor}
                setInkColor={(c) => setState((prev) => ({ ...prev, inkColor: c }))}
                paperId={state.paperId}
                setPaperId={(p) => setState((prev) => ({ ...prev, paperId: p, customPaperUrl: undefined }))}
                onOpenDrawingModal={(profile) => {
                  setEditingProfile(profile || null);
                  setIsCustomHandwritingOpen(true);
                }}
                onOpenAIClone={(profile) => {
                  setEditingAIProfile(profile || null);
                  setIsAICloneOpen(true);
                }}
                onCustomPaperUpload={(url) => setState((prev) => ({ ...prev, customPaperUrl: url }))}
              />

              <PageLayoutAccordion
                headerName={state.headerName}
                setHeaderName={(v) => setState((prev) => ({ ...prev, headerName: v }))}
                headerDate={state.headerDate}
                setHeaderDate={(v) => setState((prev) => ({ ...prev, headerDate: v }))}
                headerTitle={state.headerTitle}
                setHeaderTitle={(v) => setState((prev) => ({ ...prev, headerTitle: v }))}
                margin={state.margin}
                setMargin={(m) => setState((prev) => ({ ...prev, margin: m }))}
                lineSpacing={state.lineSpacing}
                setLineSpacing={(s) => setState((prev) => ({ ...prev, lineSpacing: s }))}
                wordSpacing={state.wordSpacing}
                setWordSpacing={(s) => setState((prev) => ({ ...prev, wordSpacing: s }))}
                letterSpacing={state.letterSpacing}
                setLetterSpacing={(s) => setState((prev) => ({ ...prev, letterSpacing: s }))}
                showMarginLine={state.showMarginLine}
                setShowMarginLine={(v) => setState((prev) => ({ ...prev, showMarginLine: v }))}
                showPageNumbers={state.showPageNumbers}
                setShowPageNumbers={(v) => setState((prev) => ({ ...prev, showPageNumbers: v }))}
              />

              <RealismAccordion
                realism={state.realism}
                setRealism={(r) => setState((prev) => ({ ...prev, realism: r }))}
                onShuffle={handleShuffle}
              />

              <ExportMenu
                onExportImage={handleExportImage}
                onExportPdf={handleExportPdf}
                onExportAllPdf={handleExportAllPdf}
                totalPages={state.totalPages}
                isLoading={isExporting}
              />
            </div>

            {/* Right Column: Sheet Bed Preview */}
            <div className="lg:col-span-7 sticky top-24">
              <SheetPreview
                state={state}
                setState={setState}
                resultRef={resultRef}
                onOpenFullscreen={() => setIsFullscreenOpen(true)}
              />
            </div>
          </div>
        )}

        {/* Tab 2: Your Font (Handwriting to Font Converter) */}
        {activeTab === 'your_font' && (
          <FontBuilderModule
            onApplyFontToHandwriting={async (fontData) => {
              // Convert glyph data to persistent profile
              const profileId = `profile_${Date.now()}`;
              const profile: HandwritingProfile = {
                id: profileId,
                name: fontData.name || 'Handwriting Font',
                createdAt: Date.now(),
                updatedAt: Date.now(),
                glyphs: {},
                metrics: {
                  charSpacing: 1,
                  wordSpacing: 4,
                  scaleRatio: 1.0,
                  baselineOffset: 0,
                },
              };

              Object.entries(fontData.glyphs).forEach(([char, dataUrl]) => {
                profile.glyphs[char] = {
                  char,
                  svgPath: '', // Will use image glyph fallback
                  viewBox: '0 0 400 400',
                  width: 60,
                  height: 60,
                  dataUrl,
                  updatedAt: Date.now(),
                };
              });

              await saveProfile(profile);
              handleApplyCustomProfile(profile);
              alert('Custom handwriting applied to paper!');
            }}
            onSwitchTab={(t) => setActiveTab(t as SuiteTab)}
            onOpenAIClone={() => {
              setEditingAIProfile(null);
              setIsAICloneOpen(true);
            }}
          />
        )}

        {/* Tab 3: Scanned PDF (Scanned PDF Converter) */}
        {activeTab === 'scanned_pdf' && (
          <ScannedPdfModule initialDocumentImage={handoffImage} />
        )}

        {/* Tab 4: Graph Paper (Graph Paper Generator) */}
        {activeTab === 'graph_paper' && <GraphPaperModule />}

        {/* Tab 5: Worksheets (Handwriting Worksheet Generator) */}
        {activeTab === 'worksheets' && <WorksheetsModule />}

        {/* Discussion / Comments Section */}
        <CommentsSection />
      </main>

      {/* Hidden container to render all pages for multi-page PDF generation */}
      <div ref={hiddenPagesRef} className="hidden" aria-hidden="true">
        {state.pages.map((_, idx) => (
          <div key={idx} id={`page-render-${idx}`} className="result">
            <SheetPaper state={state} pageIndex={idx} />
          </div>
        ))}
      </div>

      {/* Custom Handwriting Studio Modal */}
      <CustomHandwritingModal
        isOpen={isCustomHandwritingOpen}
        onClose={() => setIsCustomHandwritingOpen(false)}
        initialProfile={editingProfile}
        onApplyProfile={handleApplyCustomProfile}
        onOpenAIClone={() => {
          setIsCustomHandwritingOpen(false);
          setEditingAIProfile(editingProfile);
          setIsAICloneOpen(true);
        }}
      />

      {/* AI Handwriting Clone Modal */}
      <AICloneModal
        isOpen={isAICloneOpen}
        onClose={() => setIsAICloneOpen(false)}
        onApplyProfile={handleApplyCustomProfile}
        initialProfile={editingAIProfile}
      />

      {/* Fullscreen Preview Modal */}
      <FullscreenModal
        isOpen={isFullscreenOpen}
        onClose={() => setIsFullscreenOpen(false)}
        state={state}
      />
    </div>
  );
};
