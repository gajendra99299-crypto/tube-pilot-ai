import React, { useState } from 'react';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  AlertCircle,
  Play,
  Pause,
  Sparkles,
  Shield,
  Layers,
  ChevronRight,
  Flame,
  Settings2,
  CalendarCheck,
  Video,
  UploadCloud,
  Globe,
  Save,
  RefreshCw,
  Zap,
} from 'lucide-react';
import { AutomationSettings, QueueItem, TIME_ZONES } from '../types';
import { storage } from '../services/storage';

interface SchedulerViewProps {
  settings?: AutomationSettings;
  queue?: QueueItem[];
  onUpdateSettings?: (partial: Partial<AutomationSettings>) => void;
  onToggleAutomation?: () => void;
  onRunNextUploadNow?: () => void;
}

export const SchedulerView: React.FC<SchedulerViewProps> = ({
  settings: propSettings,
  queue: propQueue,
  onUpdateSettings,
  onToggleAutomation,
  onRunNextUploadNow,
}) => {
  // Fallback to storage if not passed directly
  const localSettings = propSettings || storage.getSettings();
  const localQueue = propQueue || storage.getQueue();

  const [draftDailyTime, setDraftDailyTime] = useState<string>(localSettings.dailyTime || '19:00');
  const [draftTimeZone, setDraftTimeZone] = useState<string>(localSettings.timeZone || 'Asia/Kolkata');
  const [draftFrequency, setDraftFrequency] = useState<string>(localSettings.frequency || 'daily');
  const [draftSelectedDays, setDraftSelectedDays] = useState<string[]>(
    localSettings.selectedDays || ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
  );
  const [draftMaxVideos, setDraftMaxVideos] = useState<number>(localSettings.maxVideosPerDay || 1);
  const [saveFeedback, setSaveFeedback] = useState<string | null>(null);
  const [isRunningNow, setIsRunningNow] = useState<boolean>(false);

  const daysOfWeek = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  const toggleDay = (day: string) => {
    const next = draftSelectedDays.includes(day)
      ? draftSelectedDays.filter((d) => d !== day)
      : [...draftSelectedDays, day];
    setDraftSelectedDays(next);
  };

  const handleSaveSchedule = () => {
    const updated = {
      dailyTime: draftDailyTime,
      timeZone: draftTimeZone,
      frequency: draftFrequency as any,
      selectedDays: draftSelectedDays,
      maxVideosPerDay: draftMaxVideos,
    };
    if (onUpdateSettings) {
      onUpdateSettings(updated);
    } else {
      const s = storage.getSettings();
      storage.saveSettings({ ...s, ...updated });
    }

    // Also notify server backend
    fetch('/api/scheduler/update', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    }).catch(() => {});

    setSaveFeedback('Schedule settings saved successfully!');
    storage.addLog('schedule', `Schedule saved: Daily at ${draftDailyTime} (${draftTimeZone}), ${draftMaxVideos} video(s)/day.`);
    setTimeout(() => setSaveFeedback(null), 3000);
  };

  const handleRunNow = async () => {
    setIsRunningNow(true);
    try {
      if (onRunNextUploadNow) {
        await onRunNextUploadNow();
      } else {
        await fetch('/api/scheduler/trigger', { method: 'POST' });
      }
      setSaveFeedback('Next queued video upload triggered!');
      setTimeout(() => setSaveFeedback(null), 3000);
    } finally {
      setIsRunningNow(false);
    }
  };

  // Calculate formatted next upload date string e.g. "19 Aug 2026, 7:00 PM"
  const getNextUploadFormatted = () => {
    if (!localSettings.enabled) return 'Scheduler is Paused';
    const now = new Date();
    const [h, m] = (localSettings.dailyTime || '19:00').split(':').map(Number);
    const target = new Date();
    target.setHours(h, m, 0, 0);
    if (target < now) {
      target.setDate(target.getDate() + 1);
    }

    const formattedDate = target.toLocaleDateString('en-US', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });

    const hours = target.getHours();
    const minutes = target.getMinutes().toString().padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    const displayHours = hours % 12 || 12;

    return `${formattedDate}, ${displayHours}:${minutes} ${ampm}`;
  };

  const scheduledVideos = localQueue.filter((q) => q.status === 'scheduled' || q.status === 'ready_review');

  return (
    <div className="space-y-6">
      {/* Header Banner with Required Scheduler Controls */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-2xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <CalendarIcon className="w-6 h-6" />
            </span>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-bold text-white tracking-tight">Automatic Daily Upload Scheduler</h1>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-bold font-mono uppercase ${
                    localSettings.enabled
                      ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
                      : 'bg-slate-800 text-slate-400 border border-slate-700'
                  }`}
                >
                  Scheduler: {localSettings.enabled ? 'ON' : 'OFF'}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Next upload: <strong className="text-slate-200 font-mono">{getNextUploadFormatted()}</strong> ({localSettings.timeZone || 'Asia/Kolkata'})
              </p>
            </div>
          </div>
        </div>

        {/* 4 Required Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {localSettings.enabled ? (
            <button
              onClick={onToggleAutomation}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 border border-amber-500/30 transition cursor-pointer"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause Scheduler</span>
            </button>
          ) : (
            <button
              onClick={onToggleAutomation}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-md shadow-emerald-500/20 transition cursor-pointer"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Enable Scheduler</span>
            </button>
          )}

          <button
            onClick={handleRunNow}
            disabled={isRunningNow}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs bg-red-600 hover:bg-red-500 text-white shadow-md shadow-red-600/20 transition cursor-pointer disabled:opacity-50"
          >
            <UploadCloud className={`w-3.5 h-3.5 ${isRunningNow ? 'animate-bounce' : ''}`} />
            <span>{isRunningNow ? 'Running...' : 'Run Next Upload Now'}</span>
          </button>

          <button
            onClick={handleSaveSchedule}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl font-bold text-xs bg-slate-800 hover:bg-slate-750 text-white border border-slate-700 transition cursor-pointer"
          >
            <Save className="w-3.5 h-3.5 text-purple-400" />
            <span>Save Schedule</span>
          </button>
        </div>
      </div>

      {saveFeedback && (
        <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{saveFeedback}</span>
          </div>
          <button onClick={() => setSaveFeedback(null)} className="text-emerald-400 hover:text-emerald-200 font-bold">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Schedule Configuration */}
        <div className="lg:col-span-2 space-y-6">
          {/* Timing, Time Zone, and Frequency */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-6 space-y-6">
            <h2 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" />
              Schedule Timing & Time Zone Rules
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Daily Upload Time */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Daily Publishing Time
                </label>
                <input
                  type="time"
                  value={draftDailyTime}
                  onChange={(e) => setDraftDailyTime(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm font-bold font-mono text-white focus:outline-none focus:border-purple-500"
                />
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Example: 19:00 (7:00 PM) for peak audience retention.
                </span>
              </div>

              {/* Configurable Time Zone */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5 flex items-center gap-1">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" />
                  Time Zone (Configurable)
                </label>
                <select
                  value={draftTimeZone}
                  onChange={(e) => setDraftTimeZone(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  {TIME_ZONES.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Background worker uses this timezone for cron triggers.
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-slate-800/80">
              {/* Upload Frequency */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Upload Frequency
                </label>
                <select
                  value={draftFrequency}
                  onChange={(e) => setDraftFrequency(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value="daily">Daily (Every day)</option>
                  <option value="custom">Selected Days Only</option>
                  <option value="weekly">Weekly</option>
                </select>
              </div>

              {/* Number of Videos Per Day */}
              <div>
                <label className="text-xs font-semibold text-slate-300 block mb-1.5">
                  Number of Videos Per Day
                </label>
                <select
                  value={draftMaxVideos}
                  onChange={(e) => setDraftMaxVideos(Number(e.target.value))}
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-purple-500 cursor-pointer"
                >
                  <option value={1}>1 video per day</option>
                  <option value={2}>2 videos per day</option>
                  <option value={3}>3 videos per day</option>
                  <option value={5}>5 videos per day</option>
                </select>
                <span className="text-[11px] text-slate-400 mt-1 block">
                  Processes the oldest unprocessed videos in order.
                </span>
              </div>
            </div>

            {/* Days of Week Selector */}
            <div className="space-y-2 pt-2 border-t border-slate-800/80">
              <label className="text-xs font-semibold text-slate-300 block">Active Publishing Days</label>
              <div className="flex flex-wrap gap-2">
                {daysOfWeek.map((day) => {
                  const isSelected = draftSelectedDays.includes(day);
                  return (
                    <button
                      key={day}
                      onClick={() => toggleDay(day)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                        isSelected
                          ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                          : 'bg-slate-950 text-slate-400 border border-slate-800 hover:text-slate-200'
                      }`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Empty Folder Safety Guarantee */}
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800/80 space-y-1.5">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
                <Shield className="w-4 h-4 text-emerald-400" />
                Zero-Video Safety Guarantee
              </div>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                If no video is available in Google Drive at the scheduled time, the system safely reports
                <strong className="text-slate-300"> "No new video available"</strong> and continues to the next scheduled run without throwing errors or making invalid API calls.
              </p>
            </div>
          </div>
        </div>

        {/* Right 1 Col: Weekly Schedule Preview */}
        <div className="space-y-6">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <CalendarCheck className="w-4 h-4 text-emerald-400" />
                Weekly Timetable
              </h3>
              <span className="text-[11px] font-mono text-purple-400">{draftDailyTime}</span>
            </div>

            <div className="space-y-2.5">
              {daysOfWeek.map((day, idx) => {
                const isActiveDay = draftSelectedDays.includes(day);
                const assignedVideo = scheduledVideos[idx % scheduledVideos.length];

                return (
                  <div
                    key={day}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 text-xs ${
                      isActiveDay
                        ? 'bg-slate-950 border-purple-500/30'
                        : 'bg-slate-950/40 border-slate-800/50 opacity-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`w-9 py-1 text-center rounded-lg font-bold text-[10px] font-mono uppercase ${
                          isActiveDay
                            ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
                            : 'bg-slate-900 text-slate-500'
                        }`}
                      >
                        {day}
                      </span>
                      <div className="min-w-0">
                        {isActiveDay ? (
                          <div className="font-semibold text-slate-200 truncate">
                            {assignedVideo ? assignedVideo.metadata.primaryTitle : 'Next Unprocessed Video'}
                          </div>
                        ) : (
                          <div className="text-slate-500">Day Off (No upload)</div>
                        )}
                        <span className="text-[10px] text-slate-500">{draftDailyTime}</span>
                      </div>
                    </div>

                    {isActiveDay && (
                      <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        Active Slot
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
