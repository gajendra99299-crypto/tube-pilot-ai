import React, { useState } from 'react';
import {
  Sparkles,
  Type,
  FileText,
  Hash,
  Tag,
  Copy,
  Check,
  RefreshCw,
  Sliders,
  Send,
  Layers,
  Wand2,
  BookOpen,
  ArrowRight,
  Flame,
  HelpCircle,
  Lightbulb,
} from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { aiService } from '../services/aiService';
import { YOUTUBE_CATEGORIES, TONE_OPTIONS, VideoMetadata } from '../types';

export const AiMetadataStudioView: React.FC = () => {
  const { queue, updateItemMetadata, addActivityLog } = useAppContext();

  // Selected queue item or custom test input
  const [selectedQueueItemId, setSelectedQueueItemId] = useState<string>(
    queue[0]?.id || ''
  );
  const [customFileName, setCustomFileName] = useState('mastering_gemini_agents_2026.mp4');
  const [customDescription, setCustomDescription] = useState('In-depth guide covering autonomous agent architecture with Gemini 3.7 Flash');
  const [category, setCategory] = useState('Science & Technology');
  const [tone, setTone] = useState('Engaging & High-Retention');
  const [targetAudience, setTargetAudience] = useState('Content creators, developers, and tech builders');
  const [customCta, setCustomCta] = useState('Like, comment and subscribe for more videos!');
  const [includeTimestamps, setIncludeTimestamps] = useState(true);

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegeneratingTitles, setIsRegeneratingTitles] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Active working metadata state
  const selectedItem = queue.find((q) => q.id === selectedQueueItemId);
  const [workingMetadata, setWorkingMetadata] = useState<VideoMetadata>(
    selectedItem?.metadata || aiService.generateFallbackMetadata({ fileName: customFileName, category, tone })
  );

  const [titleVariations, setTitleVariations] = useState<string[]>([]);

  // Copy helper
  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Switch selected queue item
  const handleSelectQueueItem = (id: string) => {
    setSelectedQueueItemId(id);
    const item = queue.find((q) => q.id === id);
    if (item) {
      setWorkingMetadata(item.metadata);
      setCustomFileName(item.fileName);
      setCategory(item.metadata.category);
    }
  };

  // Full AI Generation
  const handleGenerateFullMetadata = async () => {
    setIsGenerating(true);
    addActivityLog('ai', `Generating complete AI metadata package for "${customFileName}" with Gemini 2.5 Flash...`);

    try {
      const generated = await aiService.generateMetadata({
        fileName: customFileName,
        fileDescription: customDescription,
        category,
        tone,
        targetAudience,
        customCta,
        includeTimestamps,
      });

      setWorkingMetadata(generated);
      if (selectedQueueItemId) {
        updateItemMetadata(selectedQueueItemId, generated);
      }
      addActivityLog('ai', `Successfully generated AI title: "${generated.primaryTitle}"`);
    } catch (e: any) {
      console.error(e);
      addActivityLog('error', `AI Generation note: ${e.message}`);
    } finally {
      setIsGenerating(false);
    }
  };

  // Regenerate Titles Only
  const handleRegenerateTitles = async () => {
    setIsRegeneratingTitles(true);
    try {
      const titles = await aiService.regenerateTitles(workingMetadata.primaryTitle, customFileName, tone);
      setTitleVariations(titles);
    } finally {
      setIsRegeneratingTitles(false);
    }
  };

  const handleApplyTitle = (newTitle: string) => {
    setWorkingMetadata((prev) => ({ ...prev, primaryTitle: newTitle }));
    if (selectedQueueItemId) {
      updateItemMetadata(selectedQueueItemId, { primaryTitle: newTitle });
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-red-500/10 text-red-400 border border-red-500/20">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h1 className="text-xl font-bold text-white tracking-tight">AI Metadata & SEO Studio</h1>
              <p className="text-xs text-slate-400">
                Powered by <strong className="text-red-400">Gemini 2.5 Flash</strong>: High-CTR titles, structured descriptions, and relevant hashtag generation.
              </p>
            </div>
          </div>
        </div>

        {/* Target Queue Item Selector */}
        {queue.length > 0 && (
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400">Target Video:</span>
            <select
              value={selectedQueueItemId}
              onChange={(e) => handleSelectQueueItem(e.target.value)}
              className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:ring-2 focus:ring-red-500/40"
            >
              {queue.map((item) => (
                <option key={item.id} value={item.id}>
                  📹 {item.fileName} ({item.status})
                </option>
              ))}
            </select>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: AI Parameters & Input */}
        <div className="space-y-5 bg-slate-900/90 border border-slate-800 rounded-2xl p-5">
          <h2 className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
            <Sliders className="w-4 h-4 text-amber-400" />
            Content Parameters
          </h2>

          <div className="space-y-4">
            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Video File / Topic Name</label>
              <input
                type="text"
                value={customFileName}
                onChange={(e) => setCustomFileName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
                placeholder="e.g. build_fullstack_ai_agent.mp4"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Context & Key Concepts</label>
              <textarea
                rows={3}
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500 resize-none"
                placeholder="Describe key takeaways, topics, or code covered in this video..."
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  {YOUTUBE_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">Audience Tone</label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  {TONE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Target Audience</label>
              <input
                type="text"
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-300 block mb-1.5">Call to Action (CTA)</label>
              <input
                type="text"
                value={customCta}
                onChange={(e) => setCustomCta(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="flex items-center justify-between pt-1">
              <span className="text-xs text-slate-300">Generate Chapter Timestamps</span>
              <input
                type="checkbox"
                checked={includeTimestamps}
                onChange={(e) => setIncludeTimestamps(e.target.checked)}
                className="w-4 h-4 rounded accent-red-500 cursor-pointer"
              />
            </div>

            <button
              id="btn-generate-ai-full"
              onClick={handleGenerateFullMetadata}
              disabled={isGenerating}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-bold text-xs shadow-lg shadow-red-600/20 transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
            >
              <Sparkles className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
              <span>{isGenerating ? 'Generating Metadata Package...' : 'Generate Full AI Package'}</span>
            </button>
          </div>
        </div>

        {/* Right 2 Cols: AI Results & Customizer */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title Generator & Multi-variant Selector */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Type className="w-4 h-4 text-red-400" />
                Primary YouTube Title ({workingMetadata.primaryTitle.length}/100)
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRegenerateTitles}
                  disabled={isRegeneratingTitles}
                  className="flex items-center gap-1 text-[11px] font-semibold text-amber-400 hover:text-amber-300 transition cursor-pointer disabled:opacity-50"
                >
                  <RefreshCw className={`w-3 h-3 ${isRegeneratingTitles ? 'animate-spin' : ''}`} />
                  <span>More Title Ideas</span>
                </button>
                <button
                  onClick={() => handleCopy(workingMetadata.primaryTitle, 'title')}
                  className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 transition cursor-pointer"
                >
                  {copiedField === 'title' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            </div>

            <input
              type="text"
              maxLength={100}
              value={workingMetadata.primaryTitle}
              onChange={(e) => setWorkingMetadata({ ...workingMetadata, primaryTitle: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold text-white focus:outline-none focus:border-red-500"
            />

            {/* Alternative Title Variations */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-[11px] font-semibold text-slate-400">Alternative Title Styles (Click to apply):</span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {Object.entries(workingMetadata.alternativeTitles || {}).map(([key, val]) => (
                  <button
                    key={key}
                    onClick={() => handleApplyTitle(String(val))}
                    className="p-2.5 rounded-xl bg-slate-950 hover:bg-slate-850 border border-slate-800 text-left transition text-xs space-y-1 cursor-pointer group"
                  >
                    <span className="text-[10px] uppercase font-bold text-red-400 block tracking-wider">
                      {key}
                    </span>
                    <span className="text-slate-300 group-hover:text-white line-clamp-1">{String(val)}</span>
                  </button>
                ))}
              </div>

              {titleVariations.length > 0 && (
                <div className="pt-2 space-y-1.5">
                  <span className="text-[11px] font-semibold text-amber-400">Generated Variations:</span>
                  <div className="space-y-1">
                    {titleVariations.map((t, idx) => (
                      <div
                        key={idx}
                        onClick={() => handleApplyTitle(t)}
                        className="p-2 rounded-lg bg-slate-950 hover:bg-slate-800 border border-slate-800 text-xs text-slate-300 cursor-pointer flex items-center justify-between"
                      >
                        <span className="line-clamp-1">{t}</span>
                        <ArrowRight className="w-3 h-3 text-slate-500 shrink-0" />
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Description & Structured Body */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <FileText className="w-4 h-4 text-sky-400" />
                Structured Description ({workingMetadata.description.length}/5000)
              </h2>
              <button
                onClick={() => handleCopy(workingMetadata.description, 'description')}
                className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-slate-200 transition cursor-pointer"
              >
                {copiedField === 'description' ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                <span>Copy Description</span>
              </button>
            </div>

            <textarea
              rows={8}
              value={workingMetadata.description}
              onChange={(e) => setWorkingMetadata({ ...workingMetadata, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-mono leading-relaxed"
            />
          </div>

          {/* Hashtags & Keywords Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Hashtags */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Hash className="w-4 h-4 text-emerald-400" />
                  Hashtags ({workingMetadata.hashtags?.length || 0})
                </h3>
                <button
                  onClick={() => handleCopy((workingMetadata.hashtags || []).join(' '), 'hashtags')}
                  className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> Copy All
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {(workingMetadata.hashtags || []).map((tag, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 text-emerald-400 text-xs font-mono border border-emerald-500/20"
                  >
                    {tag.startsWith('#') ? tag : `#${tag}`}
                  </span>
                ))}
              </div>
            </div>

            {/* Target SEO Keywords */}
            <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Tag className="w-4 h-4 text-purple-400" />
                  SEO Keywords ({workingMetadata.keywords?.length || 0})
                </h3>
                <button
                  onClick={() => handleCopy((workingMetadata.keywords || []).join(', '), 'keywords')}
                  className="text-[11px] text-slate-400 hover:text-slate-200 flex items-center gap-1 cursor-pointer"
                >
                  <Copy className="w-3 h-3" /> Copy Tags
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
                {(workingMetadata.keywords || []).map((kw, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-950 text-purple-300 text-xs font-sans border border-purple-500/20"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
