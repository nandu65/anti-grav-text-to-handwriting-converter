import React from 'react';
import { DocumentState } from '../types';
import { PAPER_OPTIONS } from '../lib/papers';
import { HandwritingText } from './HandwritingText';

interface SheetPaperProps {
  state: DocumentState;
  pageIndex?: number;
}

export const SheetPaper: React.FC<SheetPaperProps> = ({ state, pageIndex }) => {
  const paper = PAPER_OPTIONS.find((p) => p.id === state.paperId) || PAPER_OPTIONS[0];
  const activePageIndex = pageIndex !== undefined ? pageIndex : state.currentPage - 1;
  const pageText = state.pages && state.pages.length > 0 ? state.pages[activePageIndex] || '' : state.text;

  // Dynamic padding based on margin setting
  const paddingMap = {
    narrow: '48px 32px 64px 44px',
    normal: '88px 42px 108px 64px',
    wide: '112px 64px 132px 88px',
  };

  const lineSpacingMap = {
    tight: '1.5',
    normal: '1.85',
    loose: '2.2',
    wide: '2.2',
  };

  const wordSpacingMap = {
    tight: '-1px',
    normal: '0px',
    loose: '2px',
    wide: '4px',
  };

  const isFirstPage = activePageIndex === 0;

  return (
    <div
      className="relative w-[794px] h-[1123px] overflow-hidden"
      style={{
        background: state.customPaperUrl
          ? `url(${state.customPaperUrl}) center / cover no-repeat`
          : paper.cssBackground,
        padding: paddingMap[state.margin],
      }}
    >
      {/* Red margin vertical line */}
      {state.showMarginLine && (
        <div
          className="margin-line"
          style={{
            left: state.margin === 'narrow' ? '44px' : state.margin === 'wide' ? '88px' : '64px',
          }}
        />
      )}

      {/* Sheet Content Wrapper */}
      <div
        className="text-wrapper"
        style={{
          fontFamily: state.fontFamily,
          fontSize: `${state.fontSize}px`,
          lineHeight: lineSpacingMap[state.lineSpacing],
          wordSpacing: wordSpacingMap[state.wordSpacing || 'normal'],
          color: state.inkColor,
        }}
      >
        {/* Sheet Head: Name, Date, Title (shown on first page) */}
        {isFirstPage && (state.headerName || state.headerDate || state.headerTitle) && (
          <div className="mb-4">
            <div className="flex items-center justify-between text-sm pb-1 border-b border-gray-300/40">
              {state.headerName && <span className="font-medium">{state.headerName}</span>}
              {state.headerDate && <span className="font-medium">{state.headerDate}</span>}
            </div>
            {state.headerTitle && (
              <div className="text-center font-bold text-lg pt-1">
                {state.headerTitle}
              </div>
            )}
          </div>
        )}

        {/* Handwriting Content for this page */}
        <div className="text-main">
          <HandwritingText
            text={pageText}
            level={state.realism}
            seed={state.seed + activePageIndex * 31}
            fontSize={state.fontSize}
            color={state.inkColor}
            customProfile={state.customProfile}
          />
        </div>
      </div>

      {/* Page Numbers */}
      {state.showPageNumbers && (
        <div
          className="page-number"
          style={{
            fontFamily: state.fontFamily,
            color: state.inkColor,
          }}
        >
          {activePageIndex + 1}
        </div>
      )}
    </div>
  );
};
