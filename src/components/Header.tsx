import React from 'react';
import { 
  BookOpen, 
  Layers, 
  History, 
  AlertCircle, 
  Settings as SettingsIcon,
  UploadCloud,
  FileCheck2,
  Award,
  Flame
} from 'lucide-react';

export type NavTab = 'home' | 'mock-tests' | 'my-modules' | 'quiz-history' | 'weak-areas' | 'upload';

interface HeaderProps {
  currentTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
  onOpenSettings: () => void;
  onOpenUpload: () => void;
  activeTestCount?: number;
}

export const Header: React.FC<HeaderProps> = ({
  currentTab,
  onSelectTab,
  onOpenSettings,
  onOpenUpload,
}) => {
  return (
    <header className="sticky top-0 z-40 bg-white border-b border-slate-200 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Platform Name */}
          <div className="flex items-center space-x-4">
            <button 
              id="header-logo-btn"
              onClick={() => onSelectTab('home')}
              className="flex items-center space-x-3 text-left group focus:outline-hidden"
            >
              <div className="w-10 h-10 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-black text-lg shadow-xs group-hover:bg-indigo-700 transition-colors">
                CQ
              </div>
              <div>
                <div className="flex items-center space-x-2">
                  <span className="font-bold text-slate-900 text-lg tracking-tight">Case Study Quiz Trainer</span>
                  <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[10px] font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                    EXAM HUB
                  </span>
                </div>
                <p className="text-xs text-slate-500 hidden sm:block">Product Management & Strategy Case Simulation</p>
              </div>
            </button>
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden md:flex items-center space-x-1">
            <button
              id="nav-home-btn"
              onClick={() => onSelectTab('home')}
              className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors ${
                currentTab === 'home'
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              Home
            </button>

            <button
              id="nav-mock-tests-btn"
              onClick={() => onSelectTab('mock-tests')}
              className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                currentTab === 'mock-tests'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <FileCheck2 className="w-4 h-4" />
              <span>Mock Tests</span>
            </button>

            <button
              id="nav-my-modules-btn"
              onClick={() => onSelectTab('my-modules')}
              className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                currentTab === 'my-modules'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>My Modules</span>
            </button>

            <button
              id="nav-quiz-history-btn"
              onClick={() => onSelectTab('quiz-history')}
              className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                currentTab === 'quiz-history'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <History className="w-4 h-4" />
              <span>Quiz History</span>
            </button>

            <button
              id="nav-weak-areas-btn"
              onClick={() => onSelectTab('weak-areas')}
              className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors flex items-center space-x-1.5 ${
                currentTab === 'weak-areas'
                  ? 'bg-indigo-50 text-indigo-700 font-semibold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <AlertCircle className="w-4 h-4 text-amber-500" />
              <span>Weak Areas</span>
            </button>
          </nav>

          {/* Right Action Area */}
          <div className="flex items-center space-x-3">
            <button
              id="header-upload-btn"
              onClick={onOpenUpload}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 bg-indigo-50 border border-indigo-200 rounded-md hover:bg-indigo-100 transition-colors"
            >
              <UploadCloud className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Upload Module</span>
              <span className="sm:hidden">Upload</span>
            </button>

            <button
              id="header-settings-btn"
              onClick={onOpenSettings}
              className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-md transition-colors"
              title="Exam Settings & Preferences"
            >
              <SettingsIcon className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};
