import React, { useState } from 'react';
import {
  X,
  Sparkles,
  Save,
  UploadCloud,
  Type,
  FileText,
  Hash,
  Sliders,
  Calendar,
  Eye,
  Check,
} from 'lucide-react';
import {
  QueueItem,
  VideoMetadata,
  YOUTUBE_CATEGORIES,
  SUPPORTED_LANGUAGES,
} from '../types';

interface EditMetadataModalProps {
  item: QueueItem;
  isOpen: boolean;
  onClose: () => void;
  onSave: (updatedMetadata: VideoMetadata) => void;
  onPublishNow: (itemId: string) => void;
}

export const EditMetadataModal: React.FC<EditMetadataModalProps> = ({
  item,
  isOpen,
  onClose,
  onSave,
  onPublishNow,
}) => {
  if (!isOpen) return null;

  const [metadata, setMetadata] = useState<VideoMetadata>({ ...item.metadata });
  const [hashtagText, setHashtagText] = useState(metadata.hashtags.join(' '));
  const [tagText, setTagText] = useState(metadata.tags.join(', '));

  const handleSave = () => {
    const parsedHashtags = hashtagText
      .split(/\s+/)
      .filter(Boolean)
      .map((t) => (t.startsWith('#') ? t : `#${t}`));

    const parsedTags = tagText
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const updated: VideoMetadata = {
      ...metadata,
      hashtags: parsedHashtags,
      tags: parsedTags,
    };

    onSave(updated);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto">
      <div className="relative w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-700 shadow-2xl p-6 sm:p-8 space-y-6 my-8">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-red-500/15 text-red-400 border border-red-500/30">
              <Sparkles className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-white tracking-tight">Review & Edit AI Metadata</h2>
              <p className="text-xs text-slate-400 font-mono truncate max-w-md">{item.fileName}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Form */}
        <div className="space-y-5 max-h-[65vh] overflow-y-auto pr-2">
          {/* Primary Title */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300 font-semibold">
              <label className="flex items-center gap-1.5">
                <Type className="w-4 h-4 text-red-400" />
                <span>YouTube Video Title</span>
              </label>
              <span className="font-mono text-slate-400">{metadata.primaryTitle.length}/100</span>
            </div>
            <input
              type="text"
              value={metadata.primaryTitle}
              onChange={(e) => setMetadata({ ...metadata, primaryTitle: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-700 text-sm font-bold text-white focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-red-400" />
              <span>Full Description & Chapter Timestamps</span>
            </label>
            <textarea
              rows={8}
              value={metadata.description}
              onChange={(e) => setMetadata({ ...metadata, description: e.target.value })}
              className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-200 leading-relaxed focus:outline-none focus:border-red-500"
            />
          </div>

          {/* Hashtags & Tags */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                <Hash className="w-4 h-4 text-red-400" />
                <span>Hashtags (Space separated)</span>
              </label>
              <input
                type="text"
                value={hashtagText}
                onChange={(e) => setHashtagText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-red-400 font-semibold focus:outline-none focus:border-red-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Tags (Comma separated)</label>
              <input
                type="text"
                value={tagText}
                onChange={(e) => setTagText(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500"
              />
            </div>
          </div>

          {/* Category & Privacy & Language */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Category</label>
              <select
                value={metadata.categoryId}
                onChange={(e) => {
                  const cat = YOUTUBE_CATEGORIES.find((c) => c.id === e.target.value);
                  setMetadata({
                    ...metadata,
                    categoryId: e.target.value,
                    category: cat?.name || metadata.category,
                  });
                }}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {YOUTUBE_CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Visibility / Privacy</label>
              <select
                value={metadata.privacyStatus}
                onChange={(e) =>
                  setMetadata({ ...metadata, privacyStatus: e.target.value as any })
                }
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer capitalize"
              >
                <option value="public">Public</option>
                <option value="unlisted">Unlisted</option>
                <option value="private">Private</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-300">Language</label>
              <select
                value={metadata.language}
                onChange={(e) => setMetadata({ ...metadata, language: e.target.value })}
                className="w-full px-3 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((l) => (
                  <option key={l.code} value={l.code}>
                    {l.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
          <button
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-750 text-slate-300 text-xs font-semibold transition cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-3">
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold border border-slate-700 transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Save Changes</span>
            </button>

            <button
              onClick={() => {
                handleSave();
                onPublishNow(item.id);
              }}
              className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white text-xs font-bold shadow-lg shadow-red-600/25 transition cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Publish Directly to YouTube</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
