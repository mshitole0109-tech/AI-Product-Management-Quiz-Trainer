import React from 'react';
import { QuizHistoryItem } from '../types';
import { 
  History, 
  ListChecks, 
  Award, 
  Trash2, 
  Clock, 
  Calendar, 
  ArrowRight,
  Sparkles
} from 'lucide-react';

interface QuizHistoryPageProps {
  history: QuizHistoryItem[];
  onReviewTest: (historyItem: QuizHistoryItem) => void;
  onClearHistory: () => void;
  onStartNewTest: () => void;
}

export const QuizHistoryPage: React.FC<QuizHistoryPageProps> = ({
  history,
  onReviewTest,
  onClearHistory,
  onStartNewTest,
}) => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <History className="w-6 h-6 text-indigo-600" />
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
              Quiz History & Exam Logs
            </h1>
          </div>
          <p className="text-base text-slate-600">
            Review past mock test performance, answer keys, and score breakdowns.
          </p>
        </div>

        {history.length > 0 && (
          <button
            id="clear-all-history-btn"
            onClick={onClearHistory}
            className="inline-flex items-center space-x-1.5 px-3 py-2 text-xs font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors self-start sm:self-auto"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear History</span>
          </button>
        )}
      </div>

      {/* History Table / Cards */}
      {history.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 space-y-3">
          <History className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-base font-bold text-slate-900">No test attempts logged yet</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Take your first case study mock test to record your score, accuracy, and weak concepts.
          </p>
          <button
            id="history-start-test-btn"
            onClick={onStartNewTest}
            className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs rounded-xl shadow-xs transition-colors"
          >
            Start a Mock Test
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-800">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3.5 px-4 sm:px-6">Date</th>
                  <th className="py-3.5 px-4">Module</th>
                  <th className="py-3.5 px-4">Difficulty</th>
                  <th className="py-3.5 px-4">Mode</th>
                  <th className="py-3.5 px-4">Questions</th>
                  <th className="py-3.5 px-4">Score</th>
                  <th className="py-3.5 px-4">Percentage</th>
                  <th className="py-3.5 px-4 sm:px-6 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {history.map((item, idx) => (
                  <tr key={item.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-4 px-4 sm:px-6 font-medium text-slate-500 whitespace-nowrap">
                      {new Date(item.date).toLocaleDateString()} {new Date(item.date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-4 px-4 font-bold text-slate-900">
                      {item.moduleTitle}
                    </td>
                    <td className="py-4 px-4 capitalize">
                      <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                        item.difficulty === 'easy' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                        item.difficulty === 'medium' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                        item.difficulty === 'hard' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                        'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}>
                        {item.difficulty}
                      </span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="uppercase text-[10px] font-semibold text-slate-500">
                        {item.mode}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-medium text-slate-600">
                      {item.questionCount} Qs
                    </td>
                    <td className="py-4 px-4 font-black text-slate-900">
                      {item.totalScore} / {item.maxScore}
                    </td>
                    <td className="py-4 px-4">
                      <span className={`font-black text-xs px-2 py-0.5 rounded ${
                        item.percentage >= 70 ? 'bg-emerald-100 text-emerald-800' :
                        item.percentage >= 50 ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {item.percentage}%
                      </span>
                    </td>
                    <td className="py-4 px-4 sm:px-6 text-right">
                      <button
                        id={`history-review-btn-${idx}`}
                        onClick={() => onReviewTest(item)}
                        className="inline-flex items-center space-x-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-bold rounded-lg border border-indigo-200 transition-colors"
                      >
                        <ListChecks className="w-3.5 h-3.5" />
                        <span>Review</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
