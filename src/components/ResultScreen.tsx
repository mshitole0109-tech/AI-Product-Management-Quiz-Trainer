import React, { useEffect } from 'react';
import { TestSession } from '../types';
import { 
  Award, 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  ArrowRight, 
  RotateCcw, 
  ListChecks, 
  TrendingUp, 
  AlertTriangle,
  Zap,
  BarChart3,
  Calendar,
  Layers
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ResultScreenProps {
  session: TestSession;
  onReviewAnswers: () => void;
  onPracticeWeakAreas: (weakConcepts: string[]) => void;
  onRetakeTest: () => void;
  onBackToMockTests: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  session,
  onReviewAnswers,
  onPracticeWeakAreas,
  onRetakeTest,
  onBackToMockTests,
}) => {
  const percentage = session.percentage || 0;
  const isPassing = percentage >= 65;

  useEffect(() => {
    if (percentage >= 75) {
      try {
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {
        // Safe fallback
      }
    }
  }, [percentage]);

  const totalScore = session.totalScore || 0;
  const maxScore = session.maxScore || session.questions.length * 4;
  const correct = session.correctCount || 0;
  const wrong = session.wrongCount || 0;
  const unanswered = session.unansweredCount || 0;

  const weakAreas = session.weakAreasIdentified || [];

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100/60 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* Main Result Card */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden text-slate-800">
          
          {/* Header Banner */}
          <div className="p-6 sm:p-8 bg-slate-900 text-white flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
                <Award className="w-3.5 h-3.5" />
                <span>EXAM SCORECARD</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Mock Test Completed
              </h1>
              <p className="text-sm text-slate-400">
                {session.config.moduleTitle} • {session.config.difficulty.toUpperCase()} • {session.config.mode.toUpperCase()} MODE
              </p>
            </div>

            {/* Big Score Display */}
            <div className="flex items-center space-x-6 bg-slate-800/80 p-4 sm:p-5 rounded-2xl border border-slate-700">
              <div className="text-center sm:text-right">
                <div className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                  {totalScore} <span className="text-xl text-slate-400 font-medium">/ {maxScore}</span>
                </div>
                <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mt-0.5">
                  Total Marks Earned
                </div>
              </div>

              <div className={`px-4 py-2.5 rounded-xl font-black text-2xl sm:text-3xl border ${
                percentage >= 75
                  ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                  : percentage >= 50
                  ? 'bg-amber-500/20 text-amber-300 border-amber-500/40'
                  : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
              }`}>
                {percentage}%
              </div>
            </div>
          </div>

          {/* Quick Metrics Breakdown */}
          <div className="p-6 sm:p-8 space-y-6">
            
            {/* 3 Metric Cards: Correct, Wrong, Unanswered */}
            <div className="grid grid-cols-3 gap-3 sm:gap-4">
              <div className="p-4 bg-emerald-50/80 rounded-xl border border-emerald-200 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-emerald-900">{correct}</div>
                  <div className="text-xs font-bold text-emerald-700">Correct (+4 each)</div>
                </div>
              </div>

              <div className="p-4 bg-rose-50/80 rounded-xl border border-rose-200 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-rose-600 flex items-center justify-center text-white shrink-0">
                  <XCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-rose-900">{wrong}</div>
                  <div className="text-xs font-bold text-rose-700">Incorrect (−1 / 0)</div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex items-center space-x-3">
                <div className="w-10 h-10 rounded-lg bg-slate-400 flex items-center justify-center text-white shrink-0">
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <div className="text-xl sm:text-2xl font-black text-slate-900">{unanswered}</div>
                  <div className="text-xs font-bold text-slate-500">Unanswered</div>
                </div>
              </div>
            </div>

            {/* Score by Question Type Section */}
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Score By Question Type
              </div>
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold block">MCQ Score</span>
                  <span className="text-lg font-black text-slate-900">{session.mcqScore ?? 0} pts</span>
                  <span className="text-[10px] text-slate-400 block">+4 / -1 grading</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold block">MSQ Score</span>
                  <span className="text-lg font-black text-slate-900">{session.msqScore ?? 0} pts</span>
                  <span className="text-[10px] text-slate-400 block">+4 all correct</span>
                </div>
                <div className="p-3 bg-white rounded-lg border border-slate-200">
                  <span className="text-xs text-slate-500 font-semibold block">NAT/FITB Score</span>
                  <span className="text-lg font-black text-slate-900">{session.natScore ?? 0} pts</span>
                  <span className="text-[10px] text-slate-400 block">+4 correct</span>
                </div>
              </div>
            </div>

            {/* PERFORMANCE BY CONCEPT BREAKDOWN */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-700 flex items-center space-x-2">
                  <BarChart3 className="w-4 h-4 text-indigo-600" />
                  <span>Performance by Concept</span>
                </h3>
                <span className="text-xs text-slate-500">Accuracy %</span>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-3">
                {session.conceptPerformance && Object.keys(session.conceptPerformance).length > 0 ? (
                  Object.entries(session.conceptPerformance).map(([concept, stat]: [string, { correct: number; total: number; percentage: number }]) => (
                    <div key={concept} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-800">
                        <span>{concept}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-slate-500 font-normal">({stat.correct}/{stat.total})</span>
                          <span className={`font-bold ${
                            stat.percentage >= 70 ? 'text-emerald-700' :
                            stat.percentage >= 50 ? 'text-amber-700' : 'text-rose-700'
                          }`}>
                            {stat.percentage}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 transition-all ${
                            stat.percentage >= 70 ? 'bg-emerald-600' :
                            stat.percentage >= 50 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                          style={{ width: `${stat.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-500">Comprehensive syllabus analysis recorded.</p>
                )}
              </div>
            </div>

            {/* WEAK AREAS & TARGETED PRACTICE */}
            {weakAreas.length > 0 && (
              <div className="p-4 bg-amber-50 rounded-xl border border-amber-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-900">
                      Identified Weak Areas
                    </h4>
                  </div>
                  <span className="text-xs text-amber-700 font-semibold">{weakAreas.length} concepts below 65%</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {weakAreas.map((concept) => (
                    <span
                      key={concept}
                      className="px-3 py-1 bg-white border border-amber-300 text-amber-900 rounded-md text-xs font-bold shadow-2xs"
                    >
                      {concept}
                    </span>
                  ))}
                </div>

                <div className="pt-2">
                  <button
                    id="practice-weak-areas-btn"
                    onClick={() => onPracticeWeakAreas(weakAreas)}
                    className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors flex items-center justify-center space-x-2"
                  >
                    <Zap className="w-4 h-4" />
                    <span>Practice Weak Areas Drill</span>
                  </button>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="pt-4 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="flex items-center space-x-3 w-full sm:w-auto">
                <button
                  id="result-review-answers-btn"
                  onClick={onReviewAnswers}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 px-5 py-2.5 text-sm font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-lg transition-colors"
                >
                  <ListChecks className="w-4 h-4" />
                  <span>Review Answers</span>
                </button>

                <button
                  id="result-retake-btn"
                  onClick={onRetakeTest}
                  className="flex-1 sm:flex-initial inline-flex items-center justify-center space-x-2 px-4 py-2.5 text-sm font-semibold text-slate-700 bg-slate-50 border border-slate-300 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Retake Test</span>
                </button>
              </div>

              <button
                id="result-back-mocktests-btn"
                onClick={onBackToMockTests}
                className="w-full sm:w-auto inline-flex items-center justify-center space-x-2 px-6 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-xs transition-colors"
              >
                <span>Back to Mock Tests</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
