import React, { useState } from 'react';
import {
  Image as ImageIcon,
  Sparkles,
  Sliders,
  Type,
  Palette,
  Download,
  Copy,
  Check,
  RefreshCw,
  FolderSync,
  Upload,
  Eye,
} from 'lucide-react';
import { QueueItem } from '../types';
import { aiService } from '../services/aiService';

interface AiThumbnailStudioViewProps {
  queue: QueueItem[];
  onSetThumbnailForQueueItem?: (itemId: string, thumbnailUrl: string) => void;
}

export const AiThumbnailStudioView: React.FC<AiThumbnailStudioViewProps> = ({
  queue,
  onSetThumbnailForQueueItem,
}) => {
  const [videoTitle, setVideoTitle] = useState<string>(
    queue[0]?.metadata.primaryTitle || 'How Autonomous AI Agents Are Transforming Automation in 2026'
  );
  const [headlineText, setHeadlineText] = useState<string>('INSANE SPEED!');
  const [badgeText, setBadgeText] = useState<string>('4K GUIDE');
  const [themeColor, setThemeColor] = useState<string>('amber');
  const [selectedStyle, setSelectedStyle] = useState<string>('High-Contrast Tech');
  const [bgImage, setBgImage] = useState<string>(
    'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80'
  );
  const [concepts, setConcepts] = useState<any[]>([]);
  const [isLoadingConcepts, setIsLoadingConcepts] = useState<boolean>(false);
  const [copiedPrompt, setCopiedPrompt] = useState<string | null>(null);

  const handleGenerateConcepts = async () => {
    setIsLoadingConcepts(true);
    try {
      const ideas = await aiService.getThumbnailIdeas(videoTitle, '', 'Technology');
      setConcepts(ideas);
      if (ideas[0]?.headlineText) {
        setHeadlineText(ideas[0].headlineText);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingConcepts(false);
    }
  };

  const handleCopy = (text: string, id: string) => {
    navigator.clipboard.writeText(text);
    setCopiedPrompt(id);
    setTimeout(() => setCopiedPrompt(null), 2000);
  };

  const sampleBackgrounds = [
    { name: 'Cyber Neural', url: 'https://images.unsplash.com/photo-1620712943543-bcc4688e7485?w=800&auto=format&fit=crop&q=80' },
    { name: 'Dark Studio', url: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&auto=format&fit=crop&q=80' },
    { name: 'Code Matrix', url: 'https://images.unsplash.com/photo-1555066931-4365d14bab8c?w=800&auto=format&fit=crop&q=80' },
    { name: 'Vibrant Neon', url: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&auto=format&fit=crop&q=80' },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              <ImageIcon className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">AI Thumbnail Studio</h1>
              <p className="text-xs text-slate-400">
                Design click-worthy, high-contrast YouTube thumbnails and generate optimized visual prompts.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={handleGenerateConcepts}
          disabled={isLoadingConcepts}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-red-600 hover:bg-red-500 text-white font-bold text-xs shadow-md transition cursor-pointer disabled:opacity-50"
        >
          <Sparkles className={`w-4 h-4 ${isLoadingConcepts ? 'animate-spin' : ''}`} />
          <span>{isLoadingConcepts ? 'Generating...' : 'AI Concept Ideas'}</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Live 16:9 Thumbnail Canvas (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-red-400" />
                Live 16:9 Thumbnail Preview
              </h2>
              <span className="text-xs text-slate-400 font-mono">1280 x 720 (YouTube Spec)</span>
            </div>

            {/* Canvas Frame */}
            <div className="relative aspect-video w-full rounded-2xl overflow-hidden shadow-2xl border-2 border-slate-700 select-none group">
              {/* Background Image */}
              <img
                src={bgImage}
                alt="Thumbnail Background"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
              />

              {/* Gradient Vignette Overlay for High Contrast Legibility */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />
              <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-transparent to-black/60" />

              {/* Badge (Top Left) */}
              {badgeText && (
                <div className="absolute top-4 left-4 px-3 py-1 rounded-lg bg-red-600 text-white font-black text-xs tracking-wider shadow-lg uppercase border border-red-400/40">
                  {badgeText}
                </div>
              )}

              {/* Resolution Pill (Top Right) */}
              <div className="absolute top-4 right-4 px-2.5 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-mono text-white font-bold border border-white/20">
                1080P • HDR
              </div>

              {/* Headline Text Overlay (Bottom Left) */}
              <div className="absolute bottom-5 left-5 right-5 space-y-1">
                <div
                  className={`inline-block font-black text-2xl sm:text-4xl lg:text-5xl tracking-tighter uppercase drop-shadow-[0_4px_12px_rgba(0,0,0,0.9)] ${
                    themeColor === 'amber'
                      ? 'text-amber-400 text-stroke'
                      : themeColor === 'red'
                      ? 'text-red-500'
                      : themeColor === 'emerald'
                      ? 'text-emerald-400'
                      : 'text-cyan-400'
                  }`}
                  style={{ textShadow: '0 4px 18px rgba(0,0,0,0.95), 0 0 20px rgba(0,0,0,0.8)' }}
                >
                  {headlineText}
                </div>
                <div className="text-white font-extrabold text-sm sm:text-lg line-clamp-1 drop-shadow-md">
                  {videoTitle}
                </div>
              </div>
            </div>

            {/* Quick Background Switcher */}
            <div className="space-y-2 pt-2">
              <label className="text-xs font-semibold text-slate-300">Preset Background Assets</label>
              <div className="grid grid-cols-4 gap-2">
                {sampleBackgrounds.map((bg, idx) => (
                  <button
                    key={idx}
                    onClick={() => setBgImage(bg.url)}
                    className={`relative aspect-video rounded-xl overflow-hidden border-2 transition cursor-pointer ${
                      bgImage === bg.url ? 'border-red-500 ring-2 ring-red-500/40' : 'border-slate-800'
                    }`}
                  >
                    <img src={bg.url} alt={bg.name} className="w-full h-full object-cover" />
                    <span className="absolute bottom-1 left-1 px-1 rounded bg-black/80 text-[8px] text-white">
                      {bg.name}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Customizer & AI Concept Prompts (5 Cols) */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-4">
            <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-red-400" />
              Thumbnail Controls
            </h2>

            {/* Title source */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Video Topic / Title</label>
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Bold Headline Text */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Overlay Headline (3-4 Words Max)</label>
              <input
                type="text"
                value={headlineText}
                onChange={(e) => setHeadlineText(e.target.value)}
                placeholder="e.g. INSANE SPEED!"
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-bold text-amber-400 focus:outline-none focus:border-red-500"
              />
            </div>

            {/* Badge Text */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Corner Badge</label>
              <div className="flex gap-2">
                {['4K GUIDE', 'NEW 2026', 'MUST WATCH', 'VIRAL'].map((badge) => (
                  <button
                    key={badge}
                    onClick={() => setBadgeText(badge)}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition cursor-pointer ${
                      badgeText === badge
                        ? 'bg-red-600 text-white'
                        : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-white'
                    }`}
                  >
                    {badge}
                  </button>
                ))}
              </div>
            </div>

            {/* Accent Color */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Overlay Accent Color</label>
              <div className="flex gap-3">
                {[
                  { id: 'amber', name: 'Amber Neon', class: 'bg-amber-400' },
                  { id: 'red', name: 'YouTube Red', class: 'bg-red-500' },
                  { id: 'emerald', name: 'Emerald Green', class: 'bg-emerald-400' },
                  { id: 'cyan', name: 'Electric Cyan', class: 'bg-cyan-400' },
                ].map((color) => (
                  <button
                    key={color.id}
                    onClick={() => setThemeColor(color.id)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium border cursor-pointer ${
                      themeColor === color.id
                        ? 'border-white text-white bg-slate-800'
                        : 'border-slate-800 text-slate-400 bg-slate-950'
                    }`}
                  >
                    <span className={`w-3 h-3 rounded-full ${color.class}`} />
                    <span>{color.name}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AI Prompts generated */}
          {concepts.length > 0 && (
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-red-400" />
                AI Image Prompts (for Imagen / Midjourney)
              </h3>

              <div className="space-y-2">
                {concepts.map((concept, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-red-400">{concept.style}</span>
                      <button
                        onClick={() => handleCopy(concept.prompt, `prompt_${idx}`)}
                        className="text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer"
                      >
                        {copiedPrompt === `prompt_${idx}` ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                        <span>Copy Prompt</span>
                      </button>
                    </div>
                    <p className="text-slate-300 font-mono text-[11px] leading-relaxed">
                      "{concept.prompt}"
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
