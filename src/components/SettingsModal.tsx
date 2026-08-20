import React from 'react';
import { UserSettings } from '../types';
import { 
  X, 
  Settings as SettingsIcon, 
  Volume2, 
  VolumeX, 
  Clock, 
  RotateCcw, 
  Sliders, 
  Check,
  ShieldAlert
} from 'lucide-react';

interface SettingsModalProps {
  settings: UserSettings;
  onUpdateSettings: (settings: UserSettings) => void;
  onResetData: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  settings,
  onUpdateSettings,
  onResetData,
  onClose,
}) => {
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-lg w-full overflow-hidden text-slate-800">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <SettingsIcon className="w-5 h-5 text-indigo-600" />
            <h2 className="text-base font-bold text-slate-900">Exam Preferences & Settings</h2>
          </div>
          <button
            id="close-settings-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6 text-xs sm:text-sm">
          
          {/* Sound & Audio */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">Sound Effects</div>
              <div className="text-slate-500 text-xs">Audio feedback upon answer submission and completion</div>
            </div>
            <button
              id="setting-sound-btn"
              onClick={() => onUpdateSettings({ ...settings, soundEnabled: !settings.soundEnabled })}
              className={`p-2 rounded-lg border transition-colors ${
                settings.soundEnabled
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-700'
                  : 'bg-slate-50 border-slate-200 text-slate-400'
              }`}
            >
              {settings.soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>

          {/* Practice Mode Instant Explanation */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">Practice Mode Instant Feedback</div>
              <div className="text-slate-500 text-xs">Immediately reveal correct answer and key clues in practice mode</div>
            </div>
            <input
              id="setting-feedback-input"
              type="checkbox"
              checked={settings.instantFeedbackInPractice}
              onChange={(e) => onUpdateSettings({ ...settings, instantFeedbackInPractice: e.target.checked })}
              className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
            />
          </div>

          {/* Timer Warning */}
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold text-slate-900">Timer Warning Threshold</div>
              <div className="text-slate-500 text-xs">Pulse timer red when under specified minutes</div>
            </div>
            <select
              id="setting-timer-select"
              value={settings.timerWarningMinutes}
              onChange={(e) => onUpdateSettings({ ...settings, timerWarningMinutes: parseInt(e.target.value, 10) })}
              className="bg-white border border-slate-300 rounded-md px-2 py-1 text-xs font-semibold text-slate-700"
            >
              <option value="2">2 Minutes</option>
              <option value="5">5 Minutes</option>
              <option value="10">10 Minutes</option>
            </select>
          </div>

          {/* Reset Demo Data */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="font-bold text-slate-900 flex items-center space-x-1.5 text-rose-700">
              <ShieldAlert className="w-4 h-4" />
              <span>Reset Application Data</span>
            </div>
            <p className="text-xs text-slate-500">
              Reset all test attempts, weak area metrics, and restore the default 6 case study modules.
            </p>
            <button
              id="reset-all-data-btn"
              onClick={() => {
                if (window.confirm('Are you sure you want to reset all test logs and weak area metrics?')) {
                  onResetData();
                  onClose();
                }
              }}
              className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 font-bold text-xs rounded-lg transition-colors flex items-center space-x-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset All Quiz Data to Default</span>
            </button>
          </div>

        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-end">
          <button
            id="close-settings-bottom-btn"
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-lg transition-colors"
          >
            Done
          </button>
        </div>

      </div>
    </div>
  );
};
