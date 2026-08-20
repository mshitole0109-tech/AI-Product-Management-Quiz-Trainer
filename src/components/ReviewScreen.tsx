import React, { useState } from 'react';
import { TestSession, Question, UserAnswer } from '../types';
import { SimplifiedExplanation } from './SimplifiedExplanation';
import { 
  CheckCircle2, 
  XCircle, 
  HelpCircle, 
  Bookmark, 
  ArrowLeft, 
  Sparkles, 
  Award, 
  FileText,
  BookOpen,
  ChevronDown,
  ChevronUp,
  Check
} from 'lucide-react';

interface ReviewScreenProps {
  session: TestSession;
  onBackToScorecard: () => void;
}

export const ReviewScreen: React.FC<ReviewScreenProps> = ({
  session,
  onBackToScorecard,
}) => {
  const [filter, setFilter] = useState<'all' | 'correct' | 'wrong' | 'unanswered' | 'marked'>('all');
  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [showSourceDetails, setShowSourceDetails] = useState<boolean>(false);

  const filteredQuestionsWithIndices = session.questions
    .map((q, originalIndex) => {
      const ans = session.answers[q.id];
      const isAns = !!ans?.isAnswered;
      const isCorr = !!ans?.isCorrect;
      const isMark = !!ans?.isMarkedForReview;

      let match = false;
      if (filter === 'all') match = true;
      else if (filter === 'correct' && isAns && isCorr) match = true;
      else if (filter === 'wrong' && isAns && !isCorr) match = true;
      else if (filter === 'unanswered' && !isAns) match = true;
      else if (filter === 'marked' && isMark) match = true;

      return { question: q, originalIndex, answer: ans, match };
    })
    .filter((item) => item.match);

  const activeItem = filteredQuestionsWithIndices[selectedIdx] || filteredQuestionsWithIndices[0];
  const q = activeItem?.question;
  const ans = activeItem?.answer;

  const totalCorrect = session.correctCount || 0;
  const totalWrong = session.wrongCount || 0;
  const totalUnanswered = session.unansweredCount || 0;
  const allAnswers = Object.values(session.answers) as UserAnswer[];
  const totalMarked = allAnswers.filter((a) => a.isMarkedForReview).length;

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100/60 py-6 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Top Review Bar */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <button
              id="review-back-scorecard-btn"
              onClick={onBackToScorecard}
              className="p-2 text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-colors flex items-center space-x-1.5 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Scorecard</span>
            </button>
            <div className="h-4 w-px bg-slate-200" />
            <div>
              <h2 className="text-base font-bold text-slate-900">Question Review & Simple Explanations</h2>
              <p className="text-xs text-slate-500">{session.config.moduleTitle}</p>
            </div>
          </div>

          {/* Filter Pills */}
          <div className="flex items-center space-x-2 flex-wrap gap-1 text-xs">
            <button
              id="filter-all-btn"
              onClick={() => { setFilter('all'); setSelectedIdx(0); }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filter === 'all' ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All ({session.questions.length})
            </button>
            <button
              id="filter-correct-btn"
              onClick={() => { setFilter('correct'); setSelectedIdx(0); }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filter === 'correct' ? 'bg-emerald-600 text-white' : 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
              }`}
            >
              Correct ({totalCorrect})
            </button>
            <button
              id="filter-wrong-btn"
              onClick={() => { setFilter('wrong'); setSelectedIdx(0); }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filter === 'wrong' ? 'bg-rose-600 text-white' : 'bg-rose-50 text-rose-800 border border-rose-200 hover:bg-rose-100'
              }`}
            >
              Wrong / Incomplete ({totalWrong})
            </button>
            <button
              id="filter-unanswered-btn"
              onClick={() => { setFilter('unanswered'); setSelectedIdx(0); }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filter === 'unanswered' ? 'bg-slate-700 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              Unanswered ({totalUnanswered})
            </button>
            <button
              id="filter-marked-btn"
              onClick={() => { setFilter('marked'); setSelectedIdx(0); }}
              className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                filter === 'marked' ? 'bg-amber-600 text-white' : 'bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100'
              }`}
            >
              Marked ({totalMarked})
            </button>
          </div>
        </div>

        {/* Two Column Layout: Left Question List, Right Detailed Pedagogical Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* Left Column: Filtered Questions List */}
          <div className="lg:col-span-4 bg-white rounded-xl border border-slate-200 shadow-xs p-3 space-y-2 max-h-[750px] overflow-y-auto">
            <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-2 py-1">
              Questions ({filteredQuestionsWithIndices.length})
            </div>

            {filteredQuestionsWithIndices.length === 0 && (
              <div className="p-4 text-center text-xs text-slate-500">
                No questions match this filter.
              </div>
            )}

            {filteredQuestionsWithIndices.map((item, idx) => {
              const isSelected = idx === selectedIdx;
              const isAnswered = !!item.answer?.isAnswered;
              const isCorrect = !!item.answer?.isCorrect;

              return (
                <div
                  key={`${item.question.id}-${item.originalIndex}`}
                  id={`review-item-${idx}`}
                  onClick={() => setSelectedIdx(idx)}
                  className={`p-3 rounded-lg border cursor-pointer transition-all ${
                    isSelected
                      ? 'border-indigo-600 bg-indigo-50/70 ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center space-x-2">
                      <span className="font-extrabold text-xs text-slate-900">
                        Q{item.originalIndex + 1}
                      </span>
                      <span className="text-[10px] font-bold text-slate-600 px-1.5 py-0.5 rounded bg-slate-100">
                        {item.question.type}
                      </span>
                    </div>

                    <div className="flex items-center space-x-1.5">
                      {isAnswered ? (
                        isCorrect ? (
                          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded">
                            +4 pts
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold text-rose-700 bg-rose-100 px-1.5 py-0.5 rounded">
                            {item.question.type === 'MCQ' ? '−1 pt' : '0 pts'}
                          </span>
                        )
                      ) : (
                        <span className="text-[10px] font-medium text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded">
                          0 pts
                        </span>
                      )}
                    </div>
                  </div>

                  <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                    {item.question.question}
                  </p>
                </div>
              );
            })}
          </div>

          {/* Detailed Question Review Right View */}
          <div className="lg:col-span-8 bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-6 text-slate-800">
            {q ? (
              <>
                {/* Header info */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 flex-wrap gap-2">
                  <div className="flex items-center space-x-2">
                    <span className="px-2.5 py-1 rounded bg-indigo-50 text-indigo-700 text-xs font-bold">
                      Question {activeItem.originalIndex + 1} of {session.questions.length}
                    </span>
                    <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                      {q.concept}
                    </span>
                  </div>

                  <div className="flex items-center space-x-3 text-xs">
                    <span className="font-semibold text-slate-500">Marks Awarded:</span>
                    <span className={`font-bold px-2 py-0.5 rounded ${
                      ans?.isCorrect ? 'bg-emerald-100 text-emerald-800' :
                      ans?.isAnswered ? 'bg-rose-100 text-rose-800' : 'bg-slate-100 text-slate-600'
                    }`}>
                      {ans?.marksAwarded !== undefined ? (ans.marksAwarded > 0 ? `+${ans.marksAwarded}` : ans.marksAwarded) : 0} marks
                    </span>
                  </div>
                </div>

                {/* Case Study Context */}
                <div className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Case Study Context</span>
                  </div>
                  <p className="text-sm text-slate-800 leading-relaxed font-normal">
                    {q.scenario}
                  </p>
                </div>

                {/* Question */}
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {q.question}
                  </h3>
                </div>

                {/* Options Review */}
                {(q.type === 'MCQ' || q.type === 'MSQ') && q.options && (
                  <div className="space-y-3">
                    {q.options.map((opt) => {
                      const userSelected = ans?.selectedOptionIds?.includes(opt.id);
                      const isCorrect = opt.isCorrect;

                      let style = 'border-slate-200 bg-white';
                      let badge = null;

                      if (q.type === 'MSQ') {
                        if (isCorrect && userSelected) {
                          style = 'border-2 border-emerald-600 bg-emerald-50/50';
                          badge = (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-emerald-600 text-white mt-1.5">
                              ✔ Correctly Selected
                            </span>
                          );
                        } else if (isCorrect && !userSelected) {
                          style = 'border-2 border-amber-500 border-dashed bg-amber-50/50';
                          badge = (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-amber-600 text-white mt-1.5">
                              ⚠ Missed Correct Option
                            </span>
                          );
                        } else if (!isCorrect && userSelected) {
                          style = 'border-2 border-rose-500 bg-rose-50/60';
                          badge = (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white mt-1.5">
                              ✖ Incorrect Option Selected
                            </span>
                          );
                        }
                      } else {
                        // MCQ
                        if (isCorrect) {
                          style = 'border-2 border-emerald-600 bg-emerald-50/50';
                          badge = (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-emerald-600 text-white mt-1.5">
                              ★ Correct Answer {userSelected ? '(Your Choice)' : ''}
                            </span>
                          );
                        } else if (userSelected && !isCorrect) {
                          style = 'border-2 border-rose-500 bg-rose-50/60';
                          badge = (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white mt-1.5">
                              ✖ Your Incorrect Choice (-1 pt)
                            </span>
                          );
                        }
                      }

                      return (
                        <div key={opt.id} className={`p-4 rounded-xl border ${style}`}>
                          <div className="flex items-start space-x-3.5">
                            <div className="pt-0.5 shrink-0">
                              {q.type === 'MCQ' ? (
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                                  userSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-400 bg-white'
                                }`}>
                                  {userSelected && <div className="w-2 h-2 rounded-full bg-white" />}
                                </div>
                              ) : (
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center ${
                                  userSelected ? 'border-indigo-600 bg-indigo-600 text-white' : 'border-slate-400 bg-white text-transparent'
                                }`}>
                                  {userSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                                </div>
                              )}
                            </div>

                            <div className="flex-1">
                              <div className="flex items-baseline space-x-2">
                                <span className="font-bold text-xs uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                                  {opt.id}
                                </span>
                                <p className="text-sm text-slate-900 leading-normal">{opt.text}</p>
                              </div>
                              {badge}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* NAT Review */}
                {q.type === 'NAT' && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-sm">
                    <div>
                      <span className="text-slate-500 font-medium">Your Input: </span>
                      <span className="font-mono font-bold text-slate-900">{ans?.natAnswer || 'None'}</span>
                    </div>
                    <div>
                      <span className="text-emerald-700 font-bold">Official Correct Answer: </span>
                      <span className="font-mono font-bold text-emerald-800">{q.correctNatAnswer}</span> {q.natUnit}
                    </div>
                  </div>
                )}

                {/* Pedagogical 5-Part Breakdown + Review Your Choice */}
                <div className="pt-4 border-t border-slate-200">
                  <SimplifiedExplanation
                    question={q}
                    userAnswer={ans}
                    showWrongCallout={true}
                  />
                </div>

                {/* SOURCE & CONCEPT ACCORDION */}
                <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/60">
                  <button
                    type="button"
                    id={`review-view-source-${q.id}`}
                    onClick={() => setShowSourceDetails(!showSourceDetails)}
                    className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-2">
                      <BookOpen className="w-3.5 h-3.5 text-indigo-600" />
                      <span>View Source & Concept Mapping</span>
                    </div>
                    <div className="flex items-center space-x-1 text-slate-400">
                      <span>{showSourceDetails ? 'Hide' : 'Show'}</span>
                      {showSourceDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                    </div>
                  </button>

                  {showSourceDetails && (
                    <div className="px-4 py-3 bg-white border-t border-slate-200 text-xs space-y-2">
                      <div>
                        <span className="font-bold text-slate-700 block text-[11px] uppercase tracking-wider">
                          Tested Concept:
                        </span>
                        <span className="font-semibold text-slate-900">
                          {q.sourceMetadata?.sourceConcept || q.concept}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                        <div className="p-2 rounded bg-indigo-50/60 border border-indigo-100">
                          <span className="font-bold text-indigo-900 block">Primary Source: Course Notes/PDF</span>
                          <span className="text-slate-600">
                            {q.sourceMetadata?.pdfReference || `${q.moduleName} core syllabus`}
                          </span>
                        </div>

                        <div className="p-2 rounded bg-slate-100 border border-slate-200">
                          <span className="font-bold text-slate-800 block">Supporting Notion Reference</span>
                          <span className="text-slate-600">
                            {q.sourceMetadata?.notionReference || 'Notion PM Bible & Strategy Frameworks'}
                          </span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12 text-slate-500 text-sm">
                Select a question from the list to view its complete review breakdown.
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
