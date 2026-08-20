import React, { useState } from 'react';
import { CourseModule } from '../types';
import { 
  Play, 
  FileCheck2, 
  Filter, 
  Search, 
  Award, 
  TrendingUp, 
  Clock, 
  Sparkles,
  Zap
} from 'lucide-react';

interface MockTestsPageProps {
  modules: CourseModule[];
  onStartTest: (moduleId: string) => void;
  onOpenUpload: () => void;
}

export const MockTestsPage: React.FC<MockTestsPageProps> = ({
  modules,
  onStartTest,
  onOpenUpload,
}) => {
  const [searchTerm, setSearchTerm] = useState<string>('');

  const filteredModules = modules.filter(
    (m) =>
      m.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      m.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (m.code && m.code.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Page Header */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <FileCheck2 className="w-6 h-6 text-indigo-600" />
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Mock Tests
          </h1>
        </div>
        <p className="text-base text-slate-600">
          Choose a module and test your ability to apply concepts to case studies.
        </p>
      </div>

      {/* Comprehensive Full Syllabus Test Banner */}
      <div className="bg-linear-to-r from-slate-900 via-indigo-950 to-slate-900 text-white rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl text-center md:text-left">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-bold bg-indigo-500/30 text-indigo-300 border border-indigo-500/40">
            <Zap className="w-3.5 h-3.5 fill-indigo-300" />
            <span>FULL SIMULATION</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold">
            Complete Syllabus Mock Examination
          </h2>
          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
            30 timed case studies randomized across Strategy, Product Design, Generative AI, Agile Operations, Brand Marketing, and Growth Metrics.
          </p>
          <div className="flex items-center justify-center md:justify-start space-x-4 pt-1 text-xs text-slate-400">
            <span>• 30 Questions</span>
            <span>• Easy → Med → Hard</span>
            <span>• MCQ + MSQ + NAT</span>
          </div>
        </div>

        <button
          id="mock-start-full-exam-btn"
          onClick={() => onStartTest('all')}
          className="w-full md:w-auto px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm rounded-xl shadow-md transition-colors shrink-0 flex items-center justify-center space-x-2"
        >
          <Play className="w-4 h-4 fill-white" />
          <span>Start Full Exam</span>
        </button>
      </div>

      {/* Search & Filter Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search modules or concepts..."
            className="w-full pl-10 pr-4 py-2 bg-white border border-slate-300 rounded-lg text-sm text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <div className="text-xs text-slate-500 font-semibold">
          Showing {filteredModules.length} of {modules.length} Modules
        </div>
      </div>

      {/* Grid of Mock Test Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredModules.map((mod) => (
          <div
            key={mod.id}
            id={`mock-card-${mod.id}`}
            className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs hover:shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between"
          >
            <div className="space-y-4">
              {/* Header */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-md border border-indigo-100 font-mono">
                  {mod.code || 'COURSE'}
                </span>
                <span className="text-xs font-semibold text-slate-500">
                  {mod.totalQuestions} questions
                </span>
              </div>

              <div>
                <h3 className="text-base font-bold text-slate-900 leading-snug">
                  {mod.title}
                </h3>
                <p className="text-xs text-slate-600 line-clamp-2 mt-1.5 leading-relaxed">
                  {mod.description}
                </p>
              </div>

              {/* Badges */}
              <div className="space-y-2 pt-1">
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500 font-medium">Difficulty:</span>
                  <span className="font-semibold text-slate-800">Easy → Med → Hard</span>
                </div>
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500 font-medium">Question Types:</span>
                  <span className="font-semibold text-indigo-700">MCQ • MSQ • NAT/FITB</span>
                </div>
              </div>

              {/* Scores Info */}
              <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 grid grid-cols-2 gap-2 text-center text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Previous Score</span>
                  <span className="font-bold text-slate-800">
                    {mod.lastScore !== undefined ? `${mod.lastScore}%` : '—'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Best Score</span>
                  <span className="font-bold text-emerald-700">
                    {mod.bestScore !== undefined ? `${mod.bestScore}%` : '—'}
                  </span>
                </div>
              </div>
            </div>

            {/* Start Button */}
            <div className="pt-6 mt-4 border-t border-slate-100 flex items-center justify-between">
              <span className="text-xs text-slate-500">
                Attempts: <span className="font-bold text-slate-800">{mod.attemptCount || 0}</span>
              </span>

              <button
                id={`mock-start-btn-${mod.id}`}
                onClick={() => onStartTest(mod.id)}
                className="inline-flex items-center space-x-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors shadow-xs"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Start Test</span>
              </button>
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};
