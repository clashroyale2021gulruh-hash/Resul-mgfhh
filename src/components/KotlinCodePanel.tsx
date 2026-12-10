import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2 } from 'lucide-react';
import { KOTLIN_FILES } from '../data/catalog';

interface KotlinCodePanelProps {
  selectedFileId: string;
  onSelectFile: (id: string) => void;
}

export const KotlinCodePanel: React.FC<KotlinCodePanelProps> = ({
  selectedFileId,
  onSelectFile,
}) => {
  const [copied, setCopied] = useState(false);
  const activeFile =
    KOTLIN_FILES.find((f) => f.id === selectedFileId) ?? KOTLIN_FILES[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeFile.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored
    }
  };

  const handleDownload = () => {
    const blob = new Blob([activeFile.code], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = activeFile.filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">
          Android Jetpack Compose Starter Code
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Production-structured Kotlin modules implementing the unified root container,
          velocity-aware spring state machine, GPU-only depth clock, and rotation vector tilt sensor.
        </p>
      </div>

      {/* File Selector Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-[#11151E] border border-white/10">
        {KOTLIN_FILES.map((file) => {
          const active = file.id === activeFile.id;
          return (
            <button
              key={file.id}
              type="button"
              onClick={() => onSelectFile(file.id)}
              className={`px-3 py-2 rounded-xl text-xs font-mono transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
                active
                  ? 'bg-amber-500 text-slate-950 font-semibold'
                  : 'text-slate-300 hover:bg-white/6 hover:text-white'
              }`}
            >
              <FileCode2 className="w-3.5 h-3.5" />
              <span>{file.filename}</span>
            </button>
          );
        })}
      </div>

      {/* Code Viewer Container */}
      <div className="rounded-2xl bg-[#0D1017] border border-white/10 overflow-hidden">
        <div className="px-4 py-3 border-b border-white/8 flex flex-wrap items-center justify-between gap-3 bg-[#11151E]">
          <div className="min-w-0">
            <div className="text-xs font-mono text-white truncate">
              {activeFile.path}
            </div>
            <div className="text-[11px] text-slate-400 mt-0.5">
              {activeFile.layerTag} · {activeFile.summary}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopy}
              className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-400" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>

            <button
              type="button"
              onClick={handleDownload}
              className="px-3 py-1.5 rounded-lg bg-white/8 hover:bg-white/14 text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>

        <pre className="p-4 text-[12px] leading-relaxed font-mono text-slate-200 overflow-x-auto max-h-[540px]">
          <code>{activeFile.code}</code>
        </pre>
      </div>
    </div>
  );
};
