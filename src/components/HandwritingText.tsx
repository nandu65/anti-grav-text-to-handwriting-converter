import React, { useMemo } from 'react';
import { RealismLevel } from '../types';
import { generateRealismWords } from '../lib/realism';
import { HandwritingProfile } from '../lib/storage';

interface HandwritingTextProps {
  text: string;
  level: RealismLevel;
  seed: number;
  fontSize: number;
  color: string;
  customProfile?: HandwritingProfile | null;
}

export const HandwritingText: React.FC<HandwritingTextProps> = ({
  text,
  level,
  seed,
  fontSize,
  color,
  customProfile,
}) => {
  const lines = useMemo(() => {
    return text.split('\n');
  }, [text]);

  if (!text.trim()) {
    return (
      <div className="text-gray-300 italic select-none">
        Start typing on the left to see realistic handwritten text rendered here...
      </div>
    );
  }

  return (
    <div>
      {lines.map((rawLine, lineIdx) => {
        let isH1 = false;
        let isH2 = false;
        let isH3 = false;
        let isListItem = false;
        let lineContent = rawLine;

        if (rawLine.startsWith('# ')) {
          isH1 = true;
          lineContent = rawLine.substring(2);
        } else if (rawLine.startsWith('## ')) {
          isH2 = true;
          lineContent = rawLine.substring(3);
        } else if (rawLine.startsWith('### ')) {
          isH3 = true;
          lineContent = rawLine.substring(4);
        } else if (rawLine.startsWith('- ') || /^\d+\.\s/.test(rawLine)) {
          isListItem = true;
        }

        const effectiveFontSize = isH1
          ? fontSize * 1.5
          : isH2
          ? fontSize * 1.3
          : isH3
          ? fontSize * 1.15
          : fontSize;
        const lineWords =
          generateRealismWords(lineContent, level, seed + lineIdx * 17, effectiveFontSize)[0] || [];

        return (
          <div
            key={lineIdx}
            className={`min-h-[1.8em] ${
              isH1
                ? 'text-[1.5em] font-bold mb-2'
                : isH2
                ? 'text-[1.3em] font-bold mb-1.5'
                : isH3
                ? 'text-[1.15em] font-semibold mb-1'
                : ''
            } ${isListItem ? 'pl-6 relative' : ''}`}
          >
            {lineWords.map((wordObj, wordIdx) => (
              <React.Fragment key={wordIdx}>
                <span
                  className="hw"
                  style={{
                    ['--gap' as any]: `${wordObj.gap}px`,
                    ['--l' as any]: `${wordObj.l}px`,
                    ['--t' as any]: `${wordObj.t}deg`,
                    ['--ink' as any]: wordObj.ink,
                    color,
                  }}
                >
                  {wordObj.letters.map((letterObj, letterIdx) => {
                    // Check for multi-variation custom glyphs first
                    const variations = customProfile?.characterVariations?.[letterObj.char];
                    let activeGlyph = customProfile?.glyphs?.[letterObj.char];

                    if (variations && variations.length > 0) {
                      // Cycle or pseudo-randomly pick across variations for natural organic handwriting feel
                      const varIdx = Math.abs(seed + lineIdx * 19 + wordIdx * 11 + letterIdx * 5) % variations.length;
                      const variation = variations[varIdx];
                      if (variation && (variation.svgPath || variation.dataUrl)) {
                        activeGlyph = {
                          ...activeGlyph,
                          svgPath: variation.svgPath || activeGlyph?.svgPath || '',
                          viewBox: variation.viewBox || activeGlyph?.viewBox || '0 0 400 400',
                          dataUrl: variation.dataUrl || activeGlyph?.dataUrl,
                        } as any;
                      }
                    }

                    if (activeGlyph) {
                      const scale = customProfile?.metrics?.scaleRatio || 1.0;
                      const baseOffset = customProfile?.metrics?.baselineOffset || 0;
                      const charSpacing = customProfile?.metrics?.charSpacing || 0;
                      const strokeWidth = (customProfile?.metrics as any)?.strokeWidth || 16;

                      if (activeGlyph.svgPath) {
                        return (
                          <span
                            key={letterIdx}
                            className="hl hl-custom inline-flex items-center justify-center align-baseline select-none"
                            style={{
                              height: `${effectiveFontSize * 1.35 * scale}px`,
                              transform: `translate(${letterObj.ll}px, ${baseOffset}px) rotate(${letterObj.lt}deg)`,
                              marginRight: `${charSpacing}px`,
                              opacity: letterObj.lg,
                              color,
                              display: 'inline-flex',
                              verticalAlign: 'baseline',
                            }}
                            title={`Custom: ${letterObj.char}`}
                          >
                            <svg
                              viewBox={activeGlyph.viewBox || '0 0 400 400'}
                              style={{
                                height: '100%',
                                width: 'auto',
                                display: 'inline-block',
                                overflow: 'visible',
                              }}
                            >
                              <path
                                d={activeGlyph.svgPath}
                                fill="none"
                                stroke="currentColor"
                                strokeWidth={strokeWidth}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </span>
                        );
                      }

                      if (activeGlyph.dataUrl) {
                        return (
                          <span
                            key={letterIdx}
                            className="hl hl-custom inline-flex items-center justify-center align-baseline select-none"
                            style={{
                              height: `${effectiveFontSize * 1.35 * scale}px`,
                              transform: `translate(${letterObj.ll}px, ${baseOffset}px) rotate(${letterObj.lt}deg)`,
                              marginRight: `${charSpacing}px`,
                              opacity: letterObj.lg,
                              display: 'inline-flex',
                              verticalAlign: 'baseline',
                            }}
                            title={`Custom: ${letterObj.char}`}
                          >
                            <img
                              src={activeGlyph.dataUrl}
                              alt={letterObj.char}
                              className="h-full w-auto object-contain"
                            />
                          </span>
                        );
                      }
                    }

                    return (
                      <span
                        key={letterIdx}
                        className="hl"
                        style={{
                          ['--lt' as any]: `${letterObj.lt}deg`,
                          ['--ll' as any]: `${letterObj.ll}px`,
                          ['--lg' as any]: letterObj.lg,
                        }}
                      >
                        {letterObj.char}
                      </span>
                    );
                  })}
                </span>
                {/* Natural space text node between words */}
                {wordIdx < lineWords.length - 1 ? ' ' : ''}
              </React.Fragment>
            ))}
          </div>
        );
      })}
    </div>
  );
};
