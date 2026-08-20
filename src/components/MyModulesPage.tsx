import React, { useState } from 'react';
import { CourseModule, Question } from '../types';
import { getAllQuestions } from '../services/storage';
import { 
  Layers, 
  Play, 
  Zap, 
  Eye, 
  FileText, 
  CheckCircle2, 
  AlertCircle, 
  X, 
  UploadCloud,
  Sparkles,
  BookOpen
} from 'lucide-react';

interface MyModulesPageProps {
  modules: CourseModule[];
  onStartTest: (moduleId: string) => void;
  onPracticeWeakAreas: (weakConcepts: string[]) => void;
  onOpenUpload: () => void;
}

export const MyModulesPage: React.FC<MyModulesPageProps> = ({
  modules,
  onStartTest,
  onPracticeWeakAreas,
  onOpenUpload,
}) => {
  const [viewingModule, setViewingModule] = useState<CourseModule | null>(null);
  const allQuestions = getAllQuestions();

  const getModuleQuestions = (modId: string): Question[] => {
    return allQuestions.filter((q) => q.moduleId === modId);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <Layers className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              My Modules
            </h1>
          </div>
          <p className="text-base text-slate-600">
            Course modules synthesized from course study bibles and lecture frameworks.
          </p>
        </div>

        <button
          id="modules-upload-new-btn"
          onClick={onOpenUpload}
          className="inline-flex items-center space-x-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors self-start sm:self-auto"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload New PDF</span>
        </button>
      </div>

      {/* Modules List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {modules.map((mod) => {
          const modQuestions = getModuleQuestions(mod.id);
          const hasWeakConcepts = mod.weakConcepts && mod.weakConcepts.length > 0;

          return (
            <div
              key={mod.id}
              id={`module-card-${mod.id}`}
              className="bg-white rounded-2xl border border-slate-200 p-6 shadow-2xs hover:shadow-xs transition-all space-y-5"
            >
              {/* Header Info */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <div className="flex items-center space-x-2 mb-1">
                    <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100 font-mono">
                      {mod.code || 'MOD'}
                    </span>
                    <span className="text-xs text-slate-400">
                      • {mod.isCustom ? 'Uploaded Material' : 'Standard Curriculum'}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 leading-snug">
                    {mod.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {mod.description}
                  </p>
                </div>
              </div>

              {/* PDF Status / Source file */}
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between text-xs text-slate-600">
                <div className="flex items-center space-x-2">
                  <FileText className="w-4 h-4 text-indigo-600" />
                  <span className="font-semibold text-slate-800">{mod.pdfFileName || 'Study Bible / Course Notes'}</span>
                </div>
                <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                  Ready
                </span>
              </div>

              {/* Core Metrics 4-grid */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Questions</span>
                  <span className="text-base font-black text-slate-900">{mod.totalQuestions}+</span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Attempts</span>
                  <span className="text-base font-black text-slate-900">{mod.attemptCount || 0}</span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Last Score</span>
                  <span className="text-base font-black text-slate-800">
                    {mod.lastScore !== undefined ? `${mod.lastScore}%` : '—'}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 block text-[10px] uppercase font-bold">Best Score</span>
                  <span className="text-base font-black text-emerald-700">
                    {mod.bestScore !== undefined ? `${mod.bestScore}%` : '—'}
                  </span>
                </div>
              </div>

              {/* Weak Concepts if any */}
              {hasWeakConcepts && (
                <div className="p-3 bg-amber-50 rounded-lg border border-amber-200 text-xs">
                  <div className="font-bold text-amber-900 mb-1 flex items-center space-x-1.5">
                    <AlertCircle className="w-3.5 h-3.5 text-amber-600" />
                    <span>Concepts Needing Focus:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-0.5">
                    {mod.weakConcepts?.map((c) => (
                      <span key={c} className="px-2 py-0.5 bg-white border border-amber-300 text-amber-900 rounded font-semibold text-[11px]">
                        {c}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="pt-2 flex items-center justify-between gap-2 flex-wrap">
                <button
                  id={`module-view-btn-${mod.id}`}
                  onClick={() => setViewingModule(mod)}
                  className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" />
                  <span>View Questions ({modQuestions.length})</span>
                </button>

                <div className="flex items-center space-x-2">
                  {hasWeakConcepts && (
                    <button
                      id={`module-weak-btn-${mod.id}`}
                      onClick={() => onPracticeWeakAreas(mod.weakConcepts || [])}
                      className="inline-flex items-center space-x-1 px-3 py-2 text-xs font-bold text-amber-800 bg-amber-100 hover:bg-amber-200 rounded-lg transition-colors"
                    >
                      <Zap className="w-3.5 h-3.5" />
                      <span>Practice Weak</span>
                    </button>
                  )}

                  <button
                    id={`module-quiz-btn-${mod.id}`}
                    onClick={() => onStartTest(mod.id)}
                    className="inline-flex items-center space-x-1.5 px-4 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-2xs"
                  >
                    <Play className="w-3.5 h-3.5 fill-white" />
                    <span>Start Quiz</span>
                  </button>
                </div>
              </div>

            </div>
          );
        })}
      </div>

      {/* Modal: View Questions in Module */}
      {viewingModule && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 shadow-2xl max-w-3xl w-full max-h-[85vh] flex flex-col overflow-hidden text-slate-800">
            {/* Modal Header */}
            <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold text-slate-900">
                  {viewingModule.title} - Question Bank
                </h3>
                <p className="text-xs text-slate-500">
                  Authentic Case Studies, MCQs, MSQs, and NATs in this module
                </p>
              </div>
              <button
                id="close-view-questions-btn"
                onClick={() => setViewingModule(null)}
                className="text-slate-400 hover:text-slate-700 p-1.5 rounded-lg hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Questions List */}
            <div className="p-6 overflow-y-auto space-y-4 divide-y divide-slate-100">
              {getModuleQuestions(viewingModule.id).map((q, idx) => (
                <div key={q.id} className="pt-4 first:pt-0 space-y-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-xs font-bold px-2 py-0.5 rounded bg-indigo-50 text-indigo-700 border border-indigo-200">
                      Q{idx + 1} • {q.type}
                    </span>
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                      {q.concept}
                    </span>
                    <span className="text-[10px] font-semibold text-slate-400 capitalize">
                      ({q.difficulty})
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 rounded-lg text-xs text-slate-700 leading-relaxed font-normal">
                    <span className="font-bold text-slate-900 block mb-0.5">Scenario:</span>
                    {q.scenario}
                  </div>

                  <p className="text-xs font-bold text-slate-900">{q.question}</p>

                  <div className="text-[11px] text-emerald-800 bg-emerald-50 p-2 rounded border border-emerald-200">
                    <span className="font-bold">Key Clue:</span> {q.keyClue}
                  </div>
                </div>
              ))}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end">
              <button
                onClick={() => {
                  const mId = viewingModule.id;
                  setViewingModule(null);
                  onStartTest(mId);
                }}
                className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg flex items-center space-x-2"
              >
                <Play className="w-3.5 h-3.5 fill-white" />
                <span>Start Practice Quiz Now</span>
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
