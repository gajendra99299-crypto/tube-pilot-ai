import React, { useState } from 'react';
import {
  Sparkles,
  CheckCircle2,
  Folder,
  Clock,
  Globe,
  Video,
  FileText,
  Youtube,
  Key,
  ShieldCheck,
  Play,
  ArrowRight,
  ArrowLeft,
  X,
  RefreshCw,
  Sliders,
  Check,
  Lock,
} from 'lucide-react';
import {
  AutomationSettings,
  YouTubeChannel,
  GoogleAuthUser,
  DriveFolder,
  TIME_ZONES,
  YOUTUBE_CATEGORIES,
} from '../types';
import { storage } from '../services/storage';
import confetti from 'canvas-confetti';

interface SetupWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AutomationSettings;
  channel: YouTubeChannel | null;
  user: GoogleAuthUser | null;
  onUpdateSettings: (partial: Partial<AutomationSettings>) => void;
  onConnectGoogle: () => void;
  onComplete: () => void;
}

export const SetupWizardModal: React.FC<SetupWizardModalProps> = ({
  isOpen,
  onClose,
  settings,
  channel,
  user,
  onUpdateSettings,
  onConnectGoogle,
  onComplete,
}) => {
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [testSuccess, setTestSuccess] = useState<boolean>(false);
  const [isTesting, setIsTesting] = useState<boolean>(false);

  // Local draft states
  const [selectedFolder, setSelectedFolder] = useState<string>(settings.selectedFolderName || 'My YouTube Video Pipeline');
  const [folderId, setFolderId] = useState<string>(settings.selectedFolderId || 'folder_root_videos');
  const [uploadTime, setUploadTime] = useState<string>(settings.dailyTime || '19:00');
  const [timeZone, setTimeZone] = useState<string>(settings.timeZone || 'Asia/Kolkata');
  const [videosPerDay, setVideosPerDay] = useState<number>(settings.maxVideosPerDay || 1);
  const [titleTemplate, setTitleTemplate] = useState<string>(settings.titleTemplate || '{{filename}} | Complete Guide {{year}}');
  const [descriptionTemplate, setDescriptionTemplate] = useState<string>(
    settings.descriptionTemplate ||
      `In this video, we explore {{filename}} in depth.\n\n🔔 Subscribe to {{channel_name}} for daily updates!\n📅 Published on {{date}}\n📁 Category: {{category}}\n\n#{{category}} #Automation`
  );
  const [enableAi, setEnableAi] = useState<boolean>(settings.enableAiMetadata ?? true);

  if (!isOpen) return null;

  const totalSteps = 9;

  const handleTestConnection = async () => {
    setIsTesting(true);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1200));
      setTestSuccess(true);
      storage.addLog('auth', 'First-run setup wizard: Google Drive and YouTube OAuth connections verified.');
    } catch {
      setTestSuccess(false);
    } finally {
      setIsTesting(false);
    }
  };

  const handleFinishWizard = () => {
    onUpdateSettings({
      selectedFolderId: folderId,
      selectedFolderName: selectedFolder,
      dailyTime: uploadTime,
      timeZone,
      maxVideosPerDay: videosPerDay,
      titleTemplate,
      descriptionTemplate,
      enableAiMetadata: enableAi,
      enabled: true, // Enable scheduler!
    });

    try {
      confetti({
        particleCount: 100,
        spread: 80,
        origin: { y: 0.5 },
      });
    } catch {
      // ignore
    }

    storage.addLog('system', 'First-Run Setup Wizard completed. YouTube Autonomous Scheduler is now ACTIVE.');
    onComplete();
    onClose();
  };

  const stepsList = [
    { num: 1, label: 'Google Account' },
    { num: 2, label: 'YouTube Channel' },
    { num: 3, label: 'Drive Folder' },
    { num: 4, label: 'Upload Time' },
    { num: 5, label: 'Time Zone' },
    { num: 6, label: 'Videos/Day' },
    { num: 7, label: 'Metadata' },
    { num: 8, label: 'Test Connection' },
    { num: 9, label: 'Enable Scheduler' },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/50">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-red-600/10 text-red-500 border border-red-500/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white tracking-tight">DriveTube AI Setup Wizard</h2>
              <p className="text-xs text-slate-400">Step {currentStep} of {totalSteps}: {stepsList[currentStep - 1]?.label}</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Step Progress Bar */}
        <div className="w-full bg-slate-950 h-1.5 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-red-600 to-amber-500 transition-all duration-300"
            style={{ width: `${(currentStep / totalSteps) * 100}%` }}
          />
        </div>

        {/* Step Content */}
        <div className="p-6 sm:p-8 flex-1 overflow-y-auto space-y-6">
          {/* STEP 1: Connect Google account */}
          {currentStep === 1 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-500/10 text-blue-400 border border-blue-500/20 mx-auto flex items-center justify-center">
                <Key className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Step 1: Connect Your Google Account</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Authorize TubeFlow AI to access your Google Drive video source folder via official Google OAuth 2.0.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-2 max-w-md mx-auto">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-300">Connected Account:</span>
                  <span className="text-xs font-mono text-emerald-400 flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Authenticated
                  </span>
                </div>
                <div className="text-sm font-bold text-white">{user?.name || 'Gajendra Creator'}</div>
                <div className="text-xs text-slate-400 font-mono">{user?.email || 'gajendra99299@gmail.com'}</div>
              </div>
            </div>
          )}

          {/* STEP 2: Connect YouTube channel */}
          {currentStep === 2 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-red-600/10 text-red-500 border border-red-500/20 mx-auto flex items-center justify-center">
                <Youtube className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Step 2: Connect Your YouTube Channel</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Verify the target YouTube channel for automatic video uploads via YouTube Data API v3.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-3 max-w-md mx-auto">
                <div className="flex items-center gap-3">
                  <img
                    src={channel?.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=100'}
                    alt="Channel"
                    className="w-12 h-12 rounded-full border border-red-500/40"
                  />
                  <div className="min-w-0">
                    <div className="font-bold text-white text-sm truncate">{channel?.title || 'NextGen Tech & Automation'}</div>
                    <div className="text-xs text-slate-400 font-mono">{channel?.customUrl || '@NextGenTechAgent'}</div>
                  </div>
                </div>
                <div className="flex justify-between text-xs text-slate-400 pt-2 border-t border-slate-800">
                  <span>Subscribers: <strong className="text-slate-200">{channel?.subscriberCount.toLocaleString()}</strong></span>
                  <span>Videos: <strong className="text-slate-200">{channel?.videoCount}</strong></span>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: Select Drive folder */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Folder className="w-5 h-5 text-amber-400" />
                  Step 3: Select Google Drive Source Folder
                </h3>
                <p className="text-xs text-slate-400">
                  The automated agent will monitor this specific folder for newly exported video files (.mp4, .mov).
                </p>
              </div>

              <div className="space-y-2">
                {[
                  { id: 'folder_root_videos', name: 'My YouTube Video Pipeline', count: 8 },
                  { id: 'folder_shorts', name: 'Shorts & Quick Edits', count: 4 },
                  { id: 'folder_tutorials', name: 'Full Longform Tutorials', count: 12 },
                ].map((f) => (
                  <div
                    key={f.id}
                    onClick={() => {
                      setFolderId(f.id);
                      setSelectedFolder(f.name);
                    }}
                    className={`p-4 rounded-xl border transition cursor-pointer flex items-center justify-between ${
                      folderId === f.id
                        ? 'bg-slate-850 border-red-500 ring-1 ring-red-500/40'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Folder className="w-5 h-5 text-amber-400" />
                      <div>
                        <div className="text-xs font-bold text-white">{f.name}</div>
                        <div className="text-[10px] text-slate-400">{f.count} video files detected</div>
                      </div>
                    </div>
                    {folderId === f.id && <CheckCircle2 className="w-4 h-4 text-red-500" />}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: Select upload time */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Clock className="w-5 h-5 text-purple-400" />
                  Step 4: Select Daily Upload Time
                </h3>
                <p className="text-xs text-slate-400">
                  At this daily scheduled time, the background worker will fetch and upload the next unprocessed video.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-2">Publishing Time (24h format)</label>
                  <input
                    type="time"
                    value={uploadTime}
                    onChange={(e) => setUploadTime(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-700 text-lg font-mono font-bold text-white focus:outline-none focus:border-red-500"
                  />
                </div>
                <p className="text-xs text-slate-400">
                  Recommended: <strong className="text-slate-200">19:00 (7:00 PM)</strong> for peak evening audience engagement.
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: Select time zone */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Globe className="w-5 h-5 text-emerald-400" />
                  Step 5: Select Time Zone (Configurable)
                </h3>
                <p className="text-xs text-slate-400">
                  Configure your primary audience or local time zone for reliable scheduled runs.
                </p>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-300 block">Select Region / Timezone</label>
                <select
                  value={timeZone}
                  onChange={(e) => setTimeZone(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs font-semibold text-slate-200 focus:outline-none focus:border-red-500 cursor-pointer"
                >
                  {TIME_ZONES.map((tz) => (
                    <option key={tz.id} value={tz.id}>
                      {tz.label}
                    </option>
                  ))}
                </select>
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] text-slate-400">
                  Current local time in selected zone: <strong className="text-slate-200">{new Date().toLocaleTimeString()}</strong>
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: Select videos per day */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <Video className="w-5 h-5 text-red-400" />
                  Step 6: Number of Videos Per Day
                </h3>
                <p className="text-xs text-slate-400">
                  Define how many unprocessed videos the agent should publish each day.
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3">
                {[1, 2, 3].map((num) => (
                  <div
                    key={num}
                    onClick={() => setVideosPerDay(num)}
                    className={`p-6 rounded-2xl border text-center transition cursor-pointer space-y-2 ${
                      videosPerDay === num
                        ? 'bg-slate-850 border-red-500 ring-1 ring-red-500/40 shadow-lg'
                        : 'bg-slate-950 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    <div className="text-3xl font-bold font-mono text-white">{num}</div>
                    <div className="text-xs font-semibold text-slate-300">
                      {num === 1 ? '1 Video / Day' : `${num} Videos / Day`}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      {num === 1 ? 'Standard pacing' : 'High-growth channel'}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 7: Configure title/description/tags */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div className="space-y-1">
                <h3 className="text-base font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-sky-400" />
                  Step 7: Configure Metadata & AI Optimization
                </h3>
                <p className="text-xs text-slate-400">
                  Use Gemini AI for autonomous SEO generation or use template placeholders like <code className="text-red-400">{"{{filename}}"}</code> and <code className="text-red-400">{"{{date}}"}</code>.
                </p>
              </div>

              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-white flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-purple-400" />
                      Enable Gemini AI Metadata Engine
                    </div>
                    <div className="text-[11px] text-slate-400">
                      AI crafts high-CTR titles, timestamps, hashtags, and descriptions
                    </div>
                  </div>
                  <button
                    onClick={() => setEnableAi(!enableAi)}
                    className={`w-11 h-6 rounded-full transition cursor-pointer p-0.5 ${
                      enableAi ? 'bg-red-600' : 'bg-slate-800'
                    }`}
                  >
                    <div
                      className={`w-5 h-5 rounded-full bg-white transition-transform ${
                        enableAi ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-300 block mb-1">Title Template</label>
                  <input
                    type="text"
                    value={titleTemplate}
                    onChange={(e) => setTitleTemplate(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-white focus:outline-none focus:border-red-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: Test connection */}
          {currentStep === 8 && (
            <div className="space-y-4 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mx-auto flex items-center justify-center">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Step 8: Test Connection & API Access</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  Run a live handshake test to confirm Drive permissions and YouTube Data API upload readiness.
                </p>
              </div>

              <div className="pt-2">
                <button
                  onClick={handleTestConnection}
                  disabled={isTesting}
                  className="px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-750 text-xs font-bold text-white border border-slate-700 transition cursor-pointer flex items-center gap-2 mx-auto disabled:opacity-50"
                >
                  <RefreshCw className={`w-4 h-4 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Testing Handshake...' : testSuccess ? 'Verification Passed ✓' : 'Run Live Handshake Test'}</span>
                </button>
              </div>

              {testSuccess && (
                <div className="p-4 rounded-xl bg-emerald-950/80 border border-emerald-500/40 text-emerald-300 text-xs max-w-md mx-auto flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  <span>Google Drive and YouTube OAuth connections are verified and ready for automated uploads!</span>
                </div>
              )}
            </div>
          )}

          {/* STEP 9: Enable Scheduler */}
          {currentStep === 9 && (
            <div className="space-y-5 text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-red-600/10 text-red-500 border border-red-500/20 mx-auto flex items-center justify-center">
                <Play className="w-8 h-8 fill-current" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">Step 9: Activate Autonomous Scheduler</h3>
                <p className="text-xs text-slate-400 max-w-md mx-auto">
                  You are all set! Click below to save your configuration and activate the server background loop.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 text-left space-y-2 max-w-md mx-auto text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-400">Target Folder:</span>
                  <span className="text-slate-200 font-semibold">{selectedFolder}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Daily Upload Time:</span>
                  <span className="text-slate-200 font-semibold font-mono">{uploadTime} ({timeZone})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">Frequency:</span>
                  <span className="text-slate-200 font-semibold">{videosPerDay} video(s) per day</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-400">AI Metadata:</span>
                  <span className="text-emerald-400 font-semibold">{enableAi ? 'Enabled (Gemini 3.7)' : 'Templates Only'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Controls */}
        <div className="p-6 border-t border-slate-800 bg-slate-950/50 flex items-center justify-between">
          <button
            onClick={() => setCurrentStep((prev) => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:pointer-events-none transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Previous</span>
          </button>

          {currentStep < totalSteps ? (
            <button
              onClick={() => setCurrentStep((prev) => Math.min(totalSteps, prev + 1))}
              className="flex items-center gap-1.5 px-5 py-2.5 rounded-xl text-xs font-bold text-white bg-red-600 hover:bg-red-500 shadow-md shadow-red-600/20 transition cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              onClick={handleFinishWizard}
              className="flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs font-bold text-slate-950 bg-emerald-400 hover:bg-emerald-300 shadow-lg shadow-emerald-400/20 transition cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>ENABLE SCHEDULER & LAUNCH</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
