import React from 'react';
import { ConceptMastery } from '../types';
import { 
  AlertCircle, 
  Zap, 
  TrendingUp, 
  CheckCircle2, 
  ArrowRight,
  Sparkles,
  BarChart3
} from 'lucide-react';

interface WeakAreasPageProps {
  masteryList: ConceptMastery[];
  onPracticeConcept: (concept: string) => void;
  onPracticeAllWeak: (concepts: string[]) => void;
}

export const WeakAreasPage: React.FC<WeakAreasPageProps> = ({
  masteryList,
  onPracticeConcept,
  onPracticeAllWeak,
}) => {
  // Sort by accuracy ascending (lowest accuracy first)
  const sorted = [...masteryList].sort((a, b) => a.accuracy - b.accuracy);
  const weakList = sorted.filter((item) => item.accuracy < 70 || item.isWeakArea);
  const masteredList = sorted.filter((item) => item.accuracy >= 70 && !item.isWeakArea);

  const weakConceptNames = weakList.map((w) => w.concept);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <AlertCircle className="w-6 h-6 text-amber-500" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Weak Areas & Mastery Tracking
            </h1>
          </div>
          <p className="text-base text-slate-600">
            Targeted drills to eliminate misconceptions in frameworks with low accuracy.
          </p>
        </div>

        {weakList.length > 0 && (
          <button
            id="practice-all-weak-areas-btn"
            onClick={() => onPracticeAllWeak(weakConceptNames)}
            className="inline-flex items-center space-x-2 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors self-start sm:self-auto"
          >
            <Zap className="w-4 h-4" />
            <span>Practice All Weak Areas ({weakList.length})</span>
          </button>
        )}
      </div>

      {/* Weak Areas Section */}
      <div className="space-y-4">
        <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
          <span>Priority Focus List ({weakList.length})</span>
        </h2>

        {weakList.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-2xl border border-slate-200 space-y-2">
            <CheckCircle2 className="w-12 h-12 text-emerald-500 mx-auto" />
            <h3 className="text-base font-bold text-slate-900">No weak areas recorded!</h3>
            <p className="text-xs text-slate-500">
              Complete mock tests to identify concepts requiring additional practice.
            </p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs divide-y divide-slate-100">
            {weakList.map((item, idx) => (
              <div
                key={item.concept}
                id={`weak-concept-row-${idx}`}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
              >
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center space-x-3">
                    <span className="font-extrabold text-xs text-slate-400 font-mono">
                      #{idx + 1}
                    </span>
                    <h3 className="font-bold text-base text-slate-900">
                      {item.concept}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200">
                      Needs Work
                    </span>
                  </div>

                  <div className="flex items-center space-x-4 text-xs text-slate-500">
                    <span>
                      Accuracy: <strong className="text-rose-600">{item.accuracy}%</strong> ({item.correctAttempts}/{item.totalAttempts} correct)
                    </span>
                    <span>•</span>
                    <span>Last tested {new Date(item.lastTested).toLocaleDateString()}</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full max-w-md bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div
                      className={`h-2 rounded-full ${
                        item.accuracy >= 60 ? 'bg-amber-500' : 'bg-rose-500'
                      }`}
                      style={{ width: `${item.accuracy}%` }}
                    />
                  </div>
                </div>

                <button
                  id={`practice-concept-btn-${idx}`}
                  onClick={() => onPracticeConcept(item.concept)}
                  className="inline-flex items-center space-x-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-lg transition-colors shadow-2xs shrink-0 self-start sm:self-auto"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Practice Concept</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Mastered Concepts Section */}
      {masteredList.length > 0 && (
        <div className="space-y-4 pt-6 border-t border-slate-200">
          <h2 className="text-base font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            <span>Mastered Concepts ({masteredList.length})</span>
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {masteredList.map((item) => (
              <div
                key={item.concept}
                className="p-4 bg-white rounded-xl border border-slate-200 shadow-2xs space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-slate-900">{item.concept}</span>
                  <span className="text-xs font-black text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {item.accuracy}%
                  </span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                  <div className="bg-emerald-600 h-1.5" style={{ width: `${item.accuracy}%` }} />
                </div>
                <div className="text-[11px] text-slate-400">
                  {item.correctAttempts} of {item.totalAttempts} questions answered correctly
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
