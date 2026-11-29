import React, { useRef, useState } from 'react';
import { RotateCcw, Upload, FileText, Type, Bold, Italic, Underline, Strikethrough, Heading1, Heading2, Heading3, List, ListOrdered, UploadCloud, FileCheck } from 'lucide-react';
import { InputMode } from '../types';
import { parseDocxFile } from '../lib/docxParser';

interface InputSectionProps {
  mode: InputMode;
  setMode: (m: InputMode) => void;
  text: string;
  setText: (t: string) => void;
  onReset: () => void;
}

export const InputSection: React.FC<InputSectionProps> = ({
  mode,
  setMode,
  text,
  setText,
  onReset,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedName, setUploadedName] = useState<string | null>(null);

  const handleFileUpload = async (file: File) => {
    try {
      setUploadedName(file.name);
      if (file.name.endsWith('.docx')) {
        const parsed = await parseDocxFile(file);
        setText(parsed);
      } else {
        const content = await file.text();
        setText(content);
      }
    } catch (err: any) {
      alert(`Error reading file: ${err.message}`);
    }
  };

  const onFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFileUpload(file);
  };

  // Editor formatting action helpers
  const applyFormatting = (prefix: string, suffix: string = '') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selected = text.substring(start, end);

    const replacement = `${prefix}${selected || 'text'}${suffix}`;
    const newText = text.substring(0, start) + replacement + text.substring(end);
    setText(newText);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(start + prefix.length, start + prefix.length + (selected ? selected.length : 4));
    }, 50);
  };

  const applyHeading = (level: 1 | 2 | 3) => {
    const prefix = '#'.repeat(level) + ' ';
    applyFormatting(prefix, '\n');
  };

  const applyList = (ordered: boolean) => {
    const prefix = ordered ? '1. ' : '- ';
    applyFormatting(prefix, '\n');
  };

  return (
    <div className="w-full bg-white border border-[#e1e1ef] rounded-xl p-4 shadow-sm mb-4">
      {/* Segmented Mode Switcher */}
      <div className="flex items-center justify-between pb-3 border-b border-[#f0f0f8] mb-3">
        <div className="flex items-center bg-[#f0f2f8] p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setMode('text')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              mode === 'text'
                ? 'bg-white text-[#474bff] shadow-sm'
                : 'text-gray-600 hover:text-[#26274b]'
            }`}
          >
            <Type className="w-3.5 h-3.5" />
            <span>Free Text</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('editor')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              mode === 'editor'
                ? 'bg-white text-[#474bff] shadow-sm'
                : 'text-gray-600 hover:text-[#26274b]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Editor</span>
          </button>

          <button
            type="button"
            onClick={() => setMode('upload')}
            className={`flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-all ${
              mode === 'upload'
                ? 'bg-white text-[#474bff] shadow-sm'
                : 'text-gray-600 hover:text-[#26274b]'
            }`}
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Upload</span>
          </button>
        </div>

        {/* Reset Action */}
        <button
          type="button"
          onClick={() => {
            setUploadedName(null);
            onReset();
          }}
          className="flex items-center space-x-1 text-xs font-medium text-gray-500 hover:text-rose-600 transition-colors px-2 py-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset</span>
        </button>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept=".txt,.docx,.pdf,.md"
        onChange={onFileInputChange}
        className="hidden"
      />

      {/* Mode 1: Free Text */}
      {mode === 'text' && (
        <div className="relative">
          <label htmlFor="text" className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Your Text
          </label>
          <textarea
            ref={textareaRef}
            id="text"
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type or paste your text here to convert into realistic handwriting..."
            className="w-full p-3.5 text-sm text-[#26274b] bg-[#fdfdfd] border border-[#e1e1ef] rounded-lg focus:outline-none focus:border-[#474bff] focus:ring-2 focus:ring-[#474bff]/15 resize-y transition-all placeholder:text-gray-400 font-mono"
          />
          <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1.5 px-1">
            <span>{text.split(/\s+/).filter(Boolean).length} words</span>
            <span>{text.length} characters</span>
          </div>
        </div>
      )}

      {/* Mode 2: Rich Text Editor */}
      {mode === 'editor' && (
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1.5">
            Rich Text Editor (WYSIWYG)
          </label>

          {/* Formatting Toolbar */}
          <div className="flex flex-wrap items-center gap-1 p-1.5 bg-[#f8f9fd] border border-[#e1e1ef] rounded-t-lg border-b-0 text-gray-700">
            <button
              type="button"
              onClick={() => applyHeading(1)}
              title="Heading 1"
              className="p-1.5 rounded hover:bg-gray-200 text-xs font-bold text-gray-700"
            >
              <Heading1 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyHeading(2)}
              title="Heading 2"
              className="p-1.5 rounded hover:bg-gray-200 text-xs font-bold text-gray-700"
            >
              <Heading2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyHeading(3)}
              title="Heading 3"
              className="p-1.5 rounded hover:bg-gray-200 text-xs font-bold text-gray-700"
            >
              <Heading3 className="w-4 h-4" />
            </button>

            <div className="w-[1px] h-4 bg-gray-300 mx-1" />

            <button
              type="button"
              onClick={() => applyFormatting('**', '**')}
              title="Bold"
              className="p-1.5 rounded hover:bg-gray-200 text-gray-700"
            >
              <Bold className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormatting('*', '*')}
              title="Italic"
              className="p-1.5 rounded hover:bg-gray-200 text-gray-700"
            >
              <Italic className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormatting('<u>', '</u>')}
              title="Underline"
              className="p-1.5 rounded hover:bg-gray-200 text-gray-700"
            >
              <Underline className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyFormatting('~~', '~~')}
              title="Strikethrough"
              className="p-1.5 rounded hover:bg-gray-200 text-gray-700"
            >
              <Strikethrough className="w-4 h-4" />
            </button>

            <div className="w-[1px] h-4 bg-gray-300 mx-1" />

            <button
              type="button"
              onClick={() => applyList(false)}
              title="Bullet List"
              className="p-1.5 rounded hover:bg-gray-200 text-gray-700"
            >
              <List className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => applyList(true)}
              title="Numbered List"
              className="p-1.5 rounded hover:bg-gray-200 text-gray-700"
            >
              <ListOrdered className="w-4 h-4" />
            </button>
          </div>

          <textarea
            ref={textareaRef}
            rows={6}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type formatted headings, bullet points, or paragraphs here..."
            className="w-full p-3.5 text-sm text-[#26274b] bg-white border border-[#e1e1ef] rounded-b-lg focus:outline-none focus:border-[#474bff] focus:ring-2 focus:ring-[#474bff]/15 resize-y transition-all placeholder:text-gray-400"
          />
          <div className="flex items-center justify-between text-[11px] text-gray-400 mt-1.5 px-1">
            <span>Editor formatting active</span>
            <span>{text.split(/\s+/).filter(Boolean).length} words</span>
          </div>
        </div>
      )}

      {/* Mode 3: Upload Dropzone */}
      {mode === 'upload' && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all ${
            isDragging
              ? 'border-[#474bff] bg-[#474bff]/5 scale-[0.99]'
              : 'border-gray-200 bg-[#fbfbfe] hover:border-[#474bff] hover:bg-indigo-50/20'
          }`}
        >
          <div className="w-12 h-12 rounded-full bg-indigo-50 text-[#474bff] flex items-center justify-center mb-3">
            {uploadedName ? <FileCheck className="w-6 h-6" /> : <UploadCloud className="w-6 h-6" />}
          </div>

          <div className="text-sm font-bold text-[#26274b] mb-1">
            {uploadedName ? `Loaded: ${uploadedName}` : 'Drop your file here, or browse'}
          </div>

          <p className="text-xs text-gray-400 max-w-sm mb-4">
            Supports Word (.docx), plain text (.txt), and Markdown (.md). Text is read securely on your device.
          </p>

          <div className="flex items-center space-x-2">
            <span className="px-2.5 py-1 text-[11px] font-bold text-blue-700 bg-blue-100/70 rounded-full">
              .docx
            </span>
            <span className="px-2.5 py-1 text-[11px] font-bold text-gray-700 bg-gray-100 rounded-full">
              .txt
            </span>
            <span className="px-2.5 py-1 text-[11px] font-bold text-purple-700 bg-purple-100/70 rounded-full">
              .md
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
