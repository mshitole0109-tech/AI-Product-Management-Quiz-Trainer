import React from 'react';
import { CourseModule } from '../types';
import { 
  Play, 
  UploadCloud, 
  Layers, 
  Award, 
  TrendingUp, 
  AlertCircle, 
  CheckCircle2, 
  ArrowRight,
  BookOpen,
  Sparkles
} from 'lucide-react';

interface HomePageProps {
  modules: CourseModule[];
  onStartModuleTest: (moduleId: string) => void;
  onOpenUpload: () => void;
  onOpenMockTests: () => void;
  onOpenWeakAreas: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({
  modules,
  onStartModuleTest,
  onOpenUpload,
  onOpenMockTests,
  onOpenWeakAreas,
}) => {
  const totalCompleted = modules.reduce((acc, m) => acc + (m.attemptCount || 0), 0);
  const bestScores = modules.map((m) => m.bestScore || 0).filter((s) => s > 0);
  const avgBest = bestScores.length > 0 ? Math.round(bestScores.reduce((a, b) => a + b, 0) / bestScores.length) : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Top Section: Compact Hero Communicating Core Purpose Immediately */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs">
        <div className="max-w-3xl space-y-3">
          <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200">
            <Sparkles className="w-3.5 h-3.5" />
            <span>EXAM SIMULATION ENGINE</span>
          </div>

          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 tracking-tight">
            Case Study Mock Tests
          </h1>

          <p className="text-base sm:text-lg text-slate-600 leading-relaxed">
            Practice applying product management concepts to real-world company scenarios.
          </p>

          <div className="pt-3 flex flex-wrap items-center gap-3">
            <button
              id="home-start-mock-test-btn"
              onClick={onOpenMockTests}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm rounded-xl shadow-xs transition-colors"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Mock Test</span>
            </button>

            <button
              id="home-upload-module-btn"
              onClick={onOpenUpload}
              className="inline-flex items-center space-x-2 px-5 py-3 bg-white hover:bg-slate-50 text-slate-700 font-bold text-sm border border-slate-300 rounded-xl transition-colors"
            >
              <UploadCloud className="w-4 h-4 text-indigo-600" />
              <span>Upload Module</span>
            </button>
          </div>
        </div>

        {/* Quick Snapshot Metrics */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-8 pt-6 border-t border-slate-100">
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Available Modules</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900">{modules.length} Modules</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Total Case Studies</span>
            <span className="text-xl sm:text-2xl font-black text-slate-900">
              {modules.reduce((acc, m) => acc + m.totalQuestions, 0)}+ Questions
            </span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Tests Attempted</span>
            <span className="text-xl sm:text-2xl font-black text-indigo-600">{totalCompleted}</span>
          </div>
          <div>
            <span className="text-xs text-slate-500 font-semibold block">Avg Mastery</span>
            <span className="text-xl sm:text-2xl font-black text-emerald-700">{avgBest > 0 ? `${avgBest}%` : '—'}</span>
          </div>
        </div>
      </div>

      {/* MY MODULES SECTION */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Layers className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wider">
              My Modules
            </h2>
          </div>
          <button
            id="home-view-all-tests-btn"
            onClick={onOpenMockTests}
            className="text-xs font-bold text-indigo-600 hover:text-indigo-800 flex items-center space-x-1"
          >
            <span>View All Mock Tests</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {modules.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-xl border border-slate-200 space-y-3">
            <BookOpen className="w-12 h-12 text-slate-400 mx-auto" />
            <h3 className="text-base font-bold text-slate-800">No modules yet</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              Upload your course PDF to create your first case-study mock test with 30+ scenario questions.
            </p>
            <button
              onClick={onOpenUpload}
              className="px-5 py-2.5 bg-indigo-600 text-white font-bold text-sm rounded-lg"
            >
              Upload PDF
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {modules.map((mod, idx) => (
              <div
                key={mod.id}
                id={`home-module-card-${mod.id}`}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs hover:shadow-xs hover:border-indigo-300 transition-all flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold font-mono text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                      {mod.code || `Module ${idx + 1}`}
                    </span>
                    <span className="text-xs font-semibold text-slate-500">
                      {mod.totalQuestions}+ questions
                    </span>
                  </div>

                  <div>
                    <h3 className="text-base font-bold text-slate-900 line-clamp-1">
                      {mod.title}
                    </h3>
                    <p className="text-xs text-slate-500 line-clamp-2 mt-1 leading-relaxed">
                      {mod.description}
                    </p>
                  </div>

                  {/* Difficulty Badges */}
                  <div className="flex items-center space-x-1.5 pt-1">
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                      Easy
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      Medium
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                      Hard
                    </span>
                  </div>
                </div>

                {/* Card Footer Action */}
                <div className="pt-5 mt-4 border-t border-slate-100 flex items-center justify-between">
                  <div className="text-xs">
                    {mod.bestScore ? (
                      <span className="text-slate-600 font-medium">
                        Best: <span className="font-bold text-emerald-700">{mod.bestScore}%</span>
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Not attempted</span>
                    )}
                  </div>

                  <button
                    id={`home-start-test-btn-${mod.id}`}
                    onClick={() => onStartModuleTest(mod.id)}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start Test</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
