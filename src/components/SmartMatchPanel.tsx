import React, { useRef, useState } from 'react';
import {
  ArrowRight,
  AudioLines,
  ImagePlus,
  Loader2,
  Search,
  X,
} from 'lucide-react';
import type { SmartCatalogItem } from '../data/catalog';

export interface SmartMatchResult extends SmartCatalogItem {
  similarity: number;
}

interface SmartMatchPanelProps {
  onSelectMatch: (item: SmartMatchResult) => void;
}

const SAMPLE_QUERIES = [
  'плавный параллакс и 120 FPS без лагов',
  'перекрытие часов маской глубины',
  'системные права поверх окон и уведомления',
  'industrial titanium dark lockscreen mood',
];

function fileToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result ?? '');
      const commaIdx = result.indexOf(',');
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      resolve({ base64, mimeType: file.type || 'application/octet-stream' });
    };
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });
}

export const SmartMatchPanel: React.FC<SmartMatchPanelProps> = ({
  onSelectMatch,
}) => {
  const [query, setQuery] = useState('');
  const [kindFilter, setKindFilter] = useState<string>('all');
  const [imageFile, setImageFile] = useState<{
    name: string;
    previewUrl: string;
    base64: string;
    mimeType: string;
  } | null>(null);
  const [audioFile, setAudioFile] = useState<{
    name: string;
    base64: string;
    mimeType: string;
  } | null>(null);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [results, setResults] = useState<SmartMatchResult[] | null>(null);
  const [meta, setMeta] = useState<{ model: string; dimensions: number } | null>(null);

  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const audioInputRef = useRef<HTMLInputElement | null>(null);

  const runSearch = async (overrideQuery?: string) => {
    const textToSend = overrideQuery !== undefined ? overrideQuery : query;
    if (!textToSend.trim() && !imageFile && !audioFile) {
      setError('Enter a search phrase, or attach an image or audio clip.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/smart-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: textToSend.trim() || undefined,
          imageBase64: imageFile?.base64,
          imageMimeType: imageFile?.mimeType,
          audioBase64: audioFile?.base64,
          audioMimeType: audioFile?.mimeType,
          kindFilter,
        }),
      });

      const payload = await res.json();
      if (!res.ok) {
        throw new Error(payload.error || `Request failed (${res.status})`);
      }

      setResults(payload.results ?? []);
      setMeta({ model: payload.model, dimensions: payload.dimensions });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Semantic matching failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleAttachImage = async (file: File) => {
    try {
      const { base64, mimeType } = await fileToBase64(file);
      const previewUrl = URL.createObjectURL(file);
      setImageFile({ name: file.name, previewUrl, base64, mimeType });
      setError(null);
    } catch {
      setError('Could not read the selected image.');
    }
  };

  const handleAttachAudio = async (file: File) => {
    try {
      const { base64, mimeType } = await fileToBase64(file);
      setAudioFile({ name: file.name, base64, mimeType });
      setError(null);
    } catch {
      setError('Could not read the selected audio file.');
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-white tracking-tight">
          Smart Search & Match
        </h2>
        <p className="text-sm text-slate-400 mt-1 max-w-2xl">
          Semantic and multimodal similarity search across lockscreen presets, depth shaders,
          Kotlin starter modules, and Android system permissions using server-side{' '}
          <span className="font-mono text-slate-200">gemini-embedding-2</span> cosine ranking.
        </p>
      </div>

      {/* Multimodal Query Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          runSearch();
        }}
        className="rounded-2xl bg-[#11151E] border border-white/10 p-4 space-y-4"
      >
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by intent, e.g. 'depth occlusion', 'pружинная физика', 'keyguard'..."
              className="w-full h-11 pl-10 pr-4 rounded-xl bg-[#0A0D14] border border-white/10 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-amber-400/70"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => imageInputRef.current?.click()}
              className="h-11 px-3.5 rounded-xl bg-[#0A0D14] hover:bg-white/5 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ImagePlus className="w-4 h-4 text-amber-400" />
              <span>Image</span>
            </button>

            <button
              type="button"
              onClick={() => audioInputRef.current?.click()}
              className="h-11 px-3.5 rounded-xl bg-[#0A0D14] hover:bg-white/5 border border-white/10 text-xs font-medium text-slate-200 flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              <AudioLines className="w-4 h-4 text-amber-400" />
              <span>Audio</span>
            </button>

            <button
              type="submit"
              disabled={loading}
              className="h-11 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-slate-950 text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : null}
              <span>{loading ? 'Matching...' : 'Find Matches'}</span>
            </button>
          </div>
        </div>

        {/* Attached Multimodal Media Preview */}
        {(imageFile || audioFile) && (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {imageFile && (
              <div className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl bg-[#0A0D14] border border-white/10">
                <img
                  src={imageFile.previewUrl}
                  alt={imageFile.name}
                  className="w-8 h-8 rounded-lg object-cover"
                />
                <span className="text-xs text-slate-200 max-w-[180px] truncate">
                  {imageFile.name}
                </span>
                <button
                  type="button"
                  onClick={() => setImageFile(null)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Remove image"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {audioFile && (
              <div className="flex items-center gap-2.5 px-3 py-2 rounded-xl bg-[#0A0D14] border border-white/10">
                <AudioLines className="w-4 h-4 text-amber-400" />
                <span className="text-xs text-slate-200 max-w-[180px] truncate">
                  {audioFile.name}
                </span>
                <button
                  type="button"
                  onClick={() => setAudioFile(null)}
                  className="p-1 text-slate-400 hover:text-white cursor-pointer"
                  aria-label="Remove audio"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Filter Segmented Control + Quick Query Buttons */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/8">
          <div className="flex items-center gap-1 p-1 rounded-xl bg-[#0A0D14] border border-white/8">
            {[
              { id: 'all', label: 'All' },
              { id: 'preset', label: 'Presets' },
              { id: 'kotlin', label: 'Kotlin' },
              { id: 'permission', label: 'Permissions' },
              { id: 'capability', label: 'Roadmap' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  kindFilter === tab.id
                    ? 'bg-white/12 text-white'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {SAMPLE_QUERIES.map((sample) => (
              <button
                key={sample}
                type="button"
                onClick={() => {
                  setQuery(sample);
                  runSearch(sample);
                }}
                className="text-xs text-slate-400 hover:text-amber-300 transition-colors cursor-pointer underline underline-offset-4 decoration-white/15"
              >
                {sample}
              </button>
            ))}
          </div>
        </div>

        <input
          ref={imageInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleAttachImage(f);
            e.target.value = '';
          }}
        />
        <input
          ref={audioInputRef}
          type="file"
          accept="audio/*"
          className="hidden"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleAttachAudio(f);
            e.target.value = '';
          }}
        />
      </form>

      {/* Error State */}
      {error && (
        <div className="rounded-xl bg-red-950/40 border border-red-500/30 p-4 text-sm text-red-200">
          {error}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-20 rounded-xl bg-[#11151E] border border-white/8 animate-pulse"
            />
          ))}
        </div>
      )}

      {/* Ranked Cosine Similarity Results */}
      {!loading && results && (
        <div className="space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>
              {results.length} ranked matches · {meta?.model ?? 'gemini-embedding-2'}
            </span>
            {meta?.dimensions ? (
              <span className="font-mono tabular-nums">{meta.dimensions}-dim vector</span>
            ) : null}
          </div>

          <div className="divide-y divide-white/8 rounded-2xl bg-[#11151E] border border-white/10 overflow-hidden">
            {results.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-white/[0.02] transition-colors"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  {item.imagePath ? (
                    <img
                      src={item.imagePath}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-12 h-16 rounded-lg object-cover shrink-0 border border-white/10"
                    />
                  ) : null}
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-400 mb-0.5">
                      <span className="capitalize">{item.kind}</span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{item.subtitle}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-white truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-1 line-clamp-2">
                      {item.summary}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-4 shrink-0 self-end sm:self-center">
                  <div className="text-right">
                    <div className="text-[11px] text-slate-500">Cosine</div>
                    <div className="font-mono text-sm font-semibold text-amber-400 tabular-nums">
                      {item.similarity.toFixed(3)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectMatch(item)}
                    className="px-3.5 py-2 rounded-xl bg-white/8 hover:bg-white/14 text-xs font-medium text-white flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <span>
                      {item.kind === 'preset'
                        ? 'Apply'
                        : item.kind === 'kotlin'
                          ? 'Open Code'
                          : 'Inspect'}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Initial Empty State */}
      {!loading && !results && !error && (
        <div className="rounded-2xl border border-dashed border-white/12 p-8 text-center">
          <p className="text-sm font-medium text-slate-200">
            Ready for multimodal matching
          </p>
          <p className="text-xs text-slate-400 mt-1 max-w-md mx-auto">
            Try a natural-language query or upload a photo from your device to find the closest
            lockscreen preset, depth mask configuration, or Android Kotlin implementation.
          </p>
        </div>
      )}
    </div>
  );
};
