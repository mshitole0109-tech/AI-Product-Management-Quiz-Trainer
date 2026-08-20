import React, { useState, useEffect } from 'react';
import { 
  TestSession, 
  Question, 
  UserAnswer, 
  TestMode 
} from '../types';
import { evaluateUserAnswer, finalizeTestSession } from '../services/examEngine';
import { SimplifiedExplanation } from './SimplifiedExplanation';
import { 
  Clock, 
  CheckCircle2, 
  XCircle, 
  AlertCircle, 
  Bookmark, 
  ChevronLeft, 
  ChevronRight, 
  Send, 
  RotateCcw,
  Sparkles,
  Award,
  Check,
  FileText,
  BookOpen,
  ChevronDown,
  ChevronUp
} from 'lucide-react';

interface ExamScreenProps {
  session: TestSession;
  onUpdateSession: (session: TestSession) => void;
  onCompleteTest: (finalSession: TestSession) => void;
  onExitTest: () => void;
  soundEnabled?: boolean;
}

export const ExamScreen: React.FC<ExamScreenProps> = ({
  session,
  onUpdateSession,
  onCompleteTest,
  onExitTest,
  soundEnabled = true,
}) => {
  const [currentIndex, setCurrentIndex] = useState<number>(session.currentQuestionIndex || 0);
  const [secondsRemaining, setSecondsRemaining] = useState<number>(() => {
    if (session.config.timeLimitMinutes) {
      const elapsed = Math.floor((Date.now() - session.startTime) / 1000);
      return Math.max(0, session.config.timeLimitMinutes * 60 - elapsed);
    }
    return 0;
  });
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState<boolean>(false);
  const [natInputValue, setNatInputValue] = useState<string>('');
  const [showSourceDetails, setShowSourceDetails] = useState<boolean>(false);

  const currentQuestion: Question | undefined = session.questions[currentIndex];
  const isPracticeMode = session.config.mode === 'practice';
  const isExamMode = session.config.mode === 'exam';

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
      if (isExamMode && session.config.timeLimitMinutes) {
        setSecondsRemaining((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [isExamMode, session.config.timeLimitMinutes]);

  // Load existing NAT answer when switching questions
  useEffect(() => {
    if (currentQuestion && session.answers[currentQuestion.id]?.natAnswer !== undefined) {
      setNatInputValue(session.answers[currentQuestion.id].natAnswer || '');
    } else {
      setNatInputValue('');
    }
    setShowSourceDetails(false);
  }, [currentIndex, currentQuestion]);

  if (!currentQuestion) {
    return (
      <div className="p-8 text-center bg-white rounded-xl shadow-xs max-w-xl mx-auto my-12">
        <AlertCircle className="w-12 h-12 text-rose-500 mx-auto mb-3" />
        <h3 className="text-lg font-bold text-slate-800">No questions found in this session.</h3>
        <button
          onClick={onExitTest}
          className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-lg font-semibold"
        >
          Return to Dashboard
        </button>
      </div>
    );
  }

  const currentAnswer: UserAnswer | undefined = session.answers[currentQuestion.id];
  const isAnswered = !!currentAnswer?.isAnswered;
  const isSubmitted = isPracticeMode ? !!currentAnswer?.isSubmitted : isAnswered;
  const isMarked = !!currentAnswer?.isMarkedForReview;

  // Real-time score computation (for practice mode feedback)
  const currentMarks = currentAnswer?.marksAwarded !== undefined ? currentAnswer.marksAwarded : 0;
  const liveTotalScore = (Object.values(session.answers) as UserAnswer[]).reduce(
    (acc: number, cur: UserAnswer) => acc + (cur.marksAwarded || 0),
    0
  );

  // Handlers
  const handleSelectOption = (optionId: string) => {
    // If practice mode and already submitted, lock option clicks until user clicks Try Again
    if (isPracticeMode && isSubmitted) {
      return;
    }

    if (currentQuestion.type === 'MCQ') {
      const isAlreadySelected = currentAnswer?.selectedOptionIds?.includes(optionId);
      const newSelected = isAlreadySelected ? [] : [optionId];
      
      const newAnswer: UserAnswer = {
        questionId: currentQuestion.id,
        selectedOptionIds: newSelected,
        isAnswered: newSelected.length > 0,
        isSubmitted: isExamMode ? newSelected.length > 0 : false,
        isMarkedForReview: isMarked,
        timeSpentSeconds: (currentAnswer?.timeSpentSeconds || 0) + 1,
      };

      onUpdateSession({
        ...session,
        currentQuestionIndex: currentIndex,
        answers: {
          ...session.answers,
          [currentQuestion.id]: newAnswer,
        },
      });
    } else if (currentQuestion.type === 'MSQ') {
      const prevSelected = currentAnswer?.selectedOptionIds || [];
      const newSelected = prevSelected.includes(optionId)
        ? prevSelected.filter((id) => id !== optionId)
        : [...prevSelected, optionId];

      const newAnswer: UserAnswer = {
        questionId: currentQuestion.id,
        selectedOptionIds: newSelected,
        isAnswered: newSelected.length > 0,
        isSubmitted: isExamMode ? newSelected.length > 0 : false,
        isMarkedForReview: isMarked,
        timeSpentSeconds: (currentAnswer?.timeSpentSeconds || 0) + 1,
      };

      onUpdateSession({
        ...session,
        currentQuestionIndex: currentIndex,
        answers: {
          ...session.answers,
          [currentQuestion.id]: newAnswer,
        },
      });
    }
  };

  const handleNatChange = (val: string) => {
    if (isPracticeMode && isSubmitted) return;
    setNatInputValue(val);

    const trimmed = val.trim();
    const newAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      natAnswer: trimmed,
      isAnswered: trimmed.length > 0,
      isSubmitted: isExamMode ? trimmed.length > 0 : false,
      isMarkedForReview: isMarked,
      timeSpentSeconds: currentAnswer?.timeSpentSeconds || 0,
    };

    onUpdateSession({
      ...session,
      currentQuestionIndex: currentIndex,
      answers: {
        ...session.answers,
        [currentQuestion.id]: newAnswer,
      },
    });
  };

  const handleSubmitCurrentAnswer = () => {
    if (currentQuestion.type === 'NAT') {
      const trimmed = natInputValue.trim();
      if (!trimmed) return;

      const evalAns = evaluateUserAnswer(currentQuestion, {
        questionId: currentQuestion.id,
        natAnswer: trimmed,
        isAnswered: true,
        isSubmitted: true,
        isMarkedForReview: isMarked,
        timeSpentSeconds: (currentAnswer?.timeSpentSeconds || 0) + 1,
      });

      onUpdateSession({
        ...session,
        currentQuestionIndex: currentIndex,
        answers: {
          ...session.answers,
          [currentQuestion.id]: evalAns,
        },
      });
    } else {
      const selected = currentAnswer?.selectedOptionIds || [];
      if (selected.length === 0) return;

      const evalAns = evaluateUserAnswer(currentQuestion, {
        questionId: currentQuestion.id,
        selectedOptionIds: selected,
        isAnswered: true,
        isSubmitted: true,
        isMarkedForReview: isMarked,
        timeSpentSeconds: (currentAnswer?.timeSpentSeconds || 0) + 1,
      });

      onUpdateSession({
        ...session,
        currentQuestionIndex: currentIndex,
        answers: {
          ...session.answers,
          [currentQuestion.id]: evalAns,
        },
      });
    }
  };

  const handleTryAgain = () => {
    const cleared: UserAnswer = {
      questionId: currentQuestion.id,
      selectedOptionIds: [],
      natAnswer: '',
      isAnswered: false,
      isSubmitted: false,
      isMarkedForReview: isMarked,
      marksAwarded: 0,
      isCorrect: false,
      timeSpentSeconds: currentAnswer?.timeSpentSeconds || 0,
    };
    setNatInputValue('');

    onUpdateSession({
      ...session,
      currentQuestionIndex: currentIndex,
      answers: {
        ...session.answers,
        [currentQuestion.id]: cleared,
      },
    });
  };

  const handleClearAnswer = () => {
    setNatInputValue('');
    const emptyAnswer: UserAnswer = {
      questionId: currentQuestion.id,
      selectedOptionIds: [],
      natAnswer: '',
      isAnswered: false,
      isSubmitted: false,
      isMarkedForReview: isMarked,
      marksAwarded: 0,
      isCorrect: false,
      timeSpentSeconds: currentAnswer?.timeSpentSeconds || 0,
    };

    onUpdateSession({
      ...session,
      currentQuestionIndex: currentIndex,
      answers: {
        ...session.answers,
        [currentQuestion.id]: emptyAnswer,
      },
    });
  };

  const handleToggleMarkReview = () => {
    const updatedAnswer: UserAnswer = currentAnswer
      ? { ...currentAnswer, isMarkedForReview: !isMarked }
      : {
          questionId: currentQuestion.id,
          isAnswered: false,
          isSubmitted: false,
          isMarkedForReview: true,
          marksAwarded: 0,
          timeSpentSeconds: 0,
        };

    onUpdateSession({
      ...session,
      currentQuestionIndex: currentIndex,
      answers: {
        ...session.answers,
        [currentQuestion.id]: updatedAnswer,
      },
    });
  };

  const handleGoToQuestion = (index: number) => {
    if (index >= 0 && index < session.questions.length) {
      setCurrentIndex(index);
      onUpdateSession({
        ...session,
        currentQuestionIndex: index,
      });
    }
  };

  const handleNext = () => {
    if (currentIndex < session.questions.length - 1) {
      handleGoToQuestion(currentIndex + 1);
    } else {
      setShowSubmitConfirm(true);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      handleGoToQuestion(currentIndex - 1);
    }
  };

  const handleAutoSubmit = () => {
    const finalized = finalizeTestSession(session);
    onCompleteTest(finalized);
  };

  const handleFinalSubmit = () => {
    setShowSubmitConfirm(false);
    const finalized = finalizeTestSession(session);
    onCompleteTest(finalized);
  };

  // Stats for right panel
  const totalQ = session.questions.length;
  const allAnswers = Object.values(session.answers) as UserAnswer[];
  const answeredCount = allAnswers.filter((a) => a.isAnswered).length;
  const markedCount = allAnswers.filter((a) => a.isMarkedForReview).length;
  const remainingCount = totalQ - answeredCount;

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Determine if submit button can be pressed
  const hasSelection = currentQuestion.type === 'NAT'
    ? natInputValue.trim().length > 0
    : (currentAnswer?.selectedOptionIds && currentAnswer.selectedOptionIds.length > 0);

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-slate-100/70 pb-12">
      {/* Top Exam Header Banner */}
      <div className="bg-white border-b border-slate-200 shadow-2xs sticky top-16 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3">
          <div className="flex items-center justify-between">
            {/* Left: Title & Question Counter */}
            <div className="flex items-center space-x-3">
              <span className="px-2.5 py-1 rounded bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-bold uppercase tracking-wider">
                {isPracticeMode ? 'Practice Mode' : 'Official Mock Test'}
              </span>
              <div className="h-4 w-px bg-slate-300 hidden sm:block" />
              <div className="text-sm font-bold text-slate-800">
                Question <span className="text-indigo-600 font-extrabold">{currentIndex + 1}</span> of {totalQ}
              </div>
              <span className={`px-2 py-0.5 rounded text-[11px] font-bold capitalize ${
                currentQuestion.difficulty === 'easy' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                currentQuestion.difficulty === 'medium' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                'bg-rose-50 text-rose-700 border border-rose-200'
              }`}>
                {currentQuestion.difficulty}
              </span>
            </div>

            {/* Middle: Progress Bar */}
            <div className="hidden md:flex items-center space-x-2 w-64">
              <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                <div 
                  className="bg-indigo-600 h-2 transition-all duration-300"
                  style={{ width: `${((currentIndex + 1) / totalQ) * 100}%` }}
                />
              </div>
              <span className="text-xs text-slate-500 font-semibold">{Math.round(((currentIndex + 1) / totalQ) * 100)}%</span>
            </div>

            {/* Right: Score or Timer & Finish */}
            <div className="flex items-center space-x-4">
              {isExamMode ? (
                <div className={`flex items-center space-x-1.5 px-3 py-1 rounded-md text-xs font-bold font-mono border ${
                  secondsRemaining < 300 ? 'bg-rose-50 text-rose-700 border-rose-300 animate-pulse' : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}>
                  <Clock className="w-3.5 h-3.5 text-slate-500" />
                  <span>{formatTime(secondsRemaining)}</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2 text-xs">
                  <span className="text-slate-500 font-medium">Session Score:</span>
                  <span className={`font-bold px-2 py-0.5 rounded ${
                    liveTotalScore >= 0 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'
                  }`}>
                    {liveTotalScore} pts
                  </span>
                </div>
              )}

              <button
                id="exam-finish-top-btn"
                onClick={() => setShowSubmitConfirm(true)}
                className="px-3 py-1.5 text-xs font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 hover:bg-indigo-100 rounded-md transition-colors"
              >
                Submit Exam
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Workspace */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* LEFT 9 COLUMNS: CASE STUDY + QUESTION + OPTIONS + PRACTICE EXPLANATION */}
          <main className="lg:col-span-9 space-y-4">
            
            {/* The Question Card */}
            <div className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden">
              
              {/* Card Header: Concept Tag & Question Type */}
              <div className="px-6 py-3.5 bg-slate-50/80 border-b border-slate-200 flex items-center justify-between flex-wrap gap-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                    {currentQuestion.concept}
                  </span>
                  {currentQuestion.subConcept && (
                    <span className="text-xs text-slate-400">• {currentQuestion.subConcept}</span>
                  )}
                </div>

                <div className="flex items-center space-x-2">
                  <span className={`inline-flex items-center px-2.5 py-1 rounded text-xs font-bold ${
                    currentQuestion.type === 'MSQ'
                      ? 'bg-amber-100 text-amber-900 border border-amber-300'
                      : currentQuestion.type === 'MCQ'
                      ? 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                  }`}>
                    {currentQuestion.type === 'MCQ' && 'MCQ — Single Choice'}
                    {currentQuestion.type === 'MSQ' && 'MSQ — Select all correct options'}
                    {currentQuestion.type === 'NAT' && 'NAT / FITB — Numerical Answer'}
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-bold">
                    {currentQuestion.type === 'MCQ' ? '(+4 / -1)' : '(+4 / 0)'}
                  </span>
                </div>
              </div>

              <div className="p-6 space-y-6">
                
                {/* CASE STUDY SCENARIO CONTAINER */}
                <div className="p-4 bg-slate-50/90 rounded-lg border border-slate-200">
                  <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    <FileText className="w-3.5 h-3.5 text-indigo-600" />
                    <span>Case Study Scenario</span>
                  </div>
                  <p className="text-sm sm:text-base text-slate-800 leading-relaxed font-normal">
                    {currentQuestion.scenario}
                  </p>
                </div>

                {/* THE CORE QUESTION */}
                <div>
                  <div className="flex items-baseline space-x-2 mb-1.5">
                    <span className="text-lg font-black text-slate-900">Q: {currentIndex + 1}</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-bold text-slate-900 leading-snug">
                    {currentQuestion.question}
                  </h3>
                </div>

                {/* Sub-instruction right above options */}
                <div className="p-2.5 bg-slate-100/80 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 flex items-center justify-between">
                  <span>
                    {currentQuestion.type === 'MSQ' && '☑ Select all options you believe are correct, then click Submit Answer.'}
                    {currentQuestion.type === 'MCQ' && '◉ Select the single best option, then click Submit Answer.'}
                    {currentQuestion.type === 'NAT' && '⌨ Enter the exact numeric answer, then click Submit Answer.'}
                  </span>
                  <span className="text-slate-500 font-mono text-[11px]">
                    {currentQuestion.type === 'MSQ' ? 'No negative marking (0 pts for incomplete)' : currentQuestion.type === 'MCQ' ? '-1 pt for wrong answer' : 'No negative marking'}
                  </span>
                </div>

                {/* Practice Mode Result Banner (ONLY AFTER SUBMISSION) */}
                {isPracticeMode && isSubmitted && (
                  <div className={`p-4 rounded-xl border-2 flex items-center justify-between ${
                    currentAnswer?.isCorrect
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-950'
                      : 'bg-rose-50 border-rose-300 text-rose-950'
                  }`}>
                    <div className="flex items-center space-x-2.5">
                      {currentAnswer?.isCorrect ? (
                        <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0" />
                      ) : (
                        <XCircle className="w-6 h-6 text-rose-600 shrink-0" />
                      )}
                      <div>
                        <div className="font-extrabold text-sm sm:text-base">
                          {currentAnswer?.isCorrect
                            ? (currentQuestion.type === 'MSQ' ? 'Correct! Complete set selected (+4 Marks)' : 'Correct Answer! (+4 Marks)')
                            : (currentQuestion.type === 'MSQ'
                                ? 'Incorrect or Incomplete Selection (0 Marks)'
                                : currentQuestion.type === 'MCQ'
                                ? 'Incorrect Answer (-1 Mark)'
                                : 'Incorrect Answer (0 Marks)')}
                        </div>
                        <div className="text-xs text-slate-600 font-medium">
                          {currentQuestion.type === 'MSQ' && !currentAnswer?.isCorrect && 'MSQ requires all correct options to be selected with no wrong options.'}
                          {currentQuestion.type === 'MCQ' && !currentAnswer?.isCorrect && 'MCQ incurs a -1 penalty for incorrect selection.'}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <span className={`text-base sm:text-lg font-black px-3 py-1 rounded-lg ${
                        currentMarks > 0 ? 'bg-emerald-200 text-emerald-900' : currentMarks < 0 ? 'bg-rose-200 text-rose-900' : 'bg-slate-200 text-slate-800'
                      }`}>
                        {currentMarks > 0 ? `+${currentMarks}` : currentMarks} pts
                      </span>
                    </div>
                  </div>
                )}

                {/* OPTIONS SELECTION AREA (MCQ and MSQ) */}
                {(currentQuestion.type === 'MCQ' || currentQuestion.type === 'MSQ') && currentQuestion.options && (
                  <div className="space-y-3">
                    {currentQuestion.options.map((option) => {
                      const isSelected = currentAnswer?.selectedOptionIds?.includes(option.id) || false;
                      const isCorrect = option.isCorrect;
                      const showFeedback = isPracticeMode && isSubmitted;

                      let cardStyle = 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/60';
                      let badge = null;

                      if (showFeedback) {
                        if (currentQuestion.type === 'MSQ') {
                          if (isCorrect && isSelected) {
                            cardStyle = 'border-2 border-emerald-600 bg-emerald-50/60 text-slate-900 font-medium';
                            badge = (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-emerald-600 text-white mt-1.5">
                                ✔ Correctly Selected
                              </span>
                            );
                          } else if (isCorrect && !isSelected) {
                            cardStyle = 'border-2 border-amber-500 border-dashed bg-amber-50/50 text-slate-900 font-medium';
                            badge = (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-amber-600 text-white mt-1.5">
                                ⚠ Missed Correct Option
                              </span>
                            );
                          } else if (!isCorrect && isSelected) {
                            cardStyle = 'border-2 border-rose-500 bg-rose-50/60 text-slate-900 font-medium';
                            badge = (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white mt-1.5">
                                ✖ Incorrect Option Selected
                              </span>
                            );
                          }
                        } else {
                          // MCQ feedback
                          if (isCorrect) {
                            cardStyle = 'border-2 border-emerald-600 bg-emerald-50/60 text-slate-900 font-medium';
                            badge = (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-emerald-600 text-white mt-1.5">
                                ★ Correct Answer {isSelected ? '(Your Choice)' : ''}
                              </span>
                            );
                          } else if (isSelected && !isCorrect) {
                            cardStyle = 'border-2 border-rose-500 bg-rose-50/60 text-slate-900 font-medium';
                            badge = (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-bold bg-rose-600 text-white mt-1.5">
                                ✖ Your Incorrect Choice (-1 pt)
                              </span>
                            );
                          }
                        }
                      } else if (isSelected) {
                        cardStyle = 'border-2 border-indigo-600 bg-indigo-50/40 text-slate-900 shadow-xs font-medium';
                      }

                      return (
                        <div
                          key={option.id}
                          id={`option-${currentQuestion.id}-${option.id}`}
                          onClick={() => handleSelectOption(option.id)}
                          className={`p-4 rounded-xl border transition-all ${
                            showFeedback ? 'cursor-default' : 'cursor-pointer'
                          } ${cardStyle}`}
                        >
                          <div className="flex items-start space-x-3.5">
                            <div className="pt-0.5 shrink-0">
                              {/* MCQ: USE RADIO BUTTON */}
                              {currentQuestion.type === 'MCQ' && (
                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-colors ${
                                  isSelected
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-400 bg-white'
                                }`}>
                                  {isSelected && (
                                    <div className="w-2 h-2 rounded-full bg-white" />
                                  )}
                                </div>
                              )}

                              {/* MSQ: USE CHECKBOX */}
                              {currentQuestion.type === 'MSQ' && (
                                <div className={`w-5 h-5 rounded-md border-2 flex items-center justify-center transition-colors ${
                                  isSelected
                                    ? 'border-indigo-600 bg-indigo-600 text-white'
                                    : 'border-slate-400 bg-white text-transparent'
                                }`}>
                                  {isSelected && (
                                    <Check className="w-3.5 h-3.5 stroke-[3]" />
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex-1">
                              <div className="flex items-baseline space-x-2">
                                <span className="font-bold text-xs uppercase px-1.5 py-0.5 rounded bg-slate-200/70 text-slate-700">
                                  {option.id}
                                </span>
                                <p className="text-sm sm:text-base text-slate-900 leading-normal">
                                  {option.text}
                                </p>
                              </div>
                              {badge}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* NAT / NUMERICAL ANSWER INPUT AREA */}
                {currentQuestion.type === 'NAT' && (
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
                    <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                      Enter Numeric Answer:
                    </label>
                    <div className="flex items-center space-x-3 max-w-md">
                      <input
                        id={`nat-input-${currentQuestion.id}`}
                        type="text"
                        value={natInputValue}
                        onChange={(e) => handleNatChange(e.target.value)}
                        placeholder="Type numeric answer here..."
                        disabled={isPracticeMode && isSubmitted}
                        className="flex-1 px-4 py-2.5 bg-white border border-slate-300 rounded-lg font-mono text-base font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 disabled:bg-slate-100"
                      />
                      {currentQuestion.natUnit && (
                        <span className="text-sm font-bold text-slate-700">{currentQuestion.natUnit}</span>
                      )}
                    </div>

                    {isPracticeMode && isSubmitted && (
                      <div className="text-xs space-y-1.5 pt-2 border-t border-slate-200">
                        <div className="text-slate-700">
                          Your Input: <span className="font-mono font-bold text-slate-900">{currentAnswer?.natAnswer || 'None'}</span>
                        </div>
                        <div className="text-emerald-800 font-bold">
                          Accepted Correct Answer: <span className="font-mono">{currentQuestion.correctNatAnswer}</span> {currentQuestion.natUnit}
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {/* SUBMIT ANSWER ACTION BAR (MANDATORY FOR EVALUATION) */}
                {(!isPracticeMode || !isSubmitted) && (
                  <div className="pt-2 flex items-center space-x-3 flex-wrap gap-2">
                    <button
                      id="submit-answer-btn"
                      onClick={handleSubmitCurrentAnswer}
                      disabled={!hasSelection}
                      className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 disabled:text-slate-400 disabled:cursor-not-allowed text-white font-bold text-sm rounded-lg shadow-sm transition-all flex items-center space-x-2"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Submit Answer</span>
                    </button>

                    {hasSelection && (
                      <button
                        id="clear-selection-btn"
                        onClick={handleClearAnswer}
                        className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 flex items-center space-x-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear Selection</span>
                      </button>
                    )}
                  </div>
                )}

                {/* POST-SUBMISSION ACTIONS IN PRACTICE MODE */}
                {isPracticeMode && isSubmitted && (
                  <div className="flex items-center space-x-3 pt-2">
                    <button
                      id="try-again-btn"
                      onClick={handleTryAgain}
                      className="px-4 py-2 text-xs font-bold text-indigo-700 bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 rounded-lg transition-colors flex items-center space-x-1.5"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Try Question Again</span>
                    </button>

                    {currentIndex < totalQ - 1 && (
                      <button
                        id="next-after-submit-btn"
                        onClick={handleNext}
                        className="px-5 py-2 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors flex items-center space-x-1.5"
                      >
                        <span>Next Question</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                )}

                {/* PRACTICE MODE COMPREHENSIVE SIMPLIFIED EXPLANATION BREAKDOWN */}
                {isPracticeMode && isSubmitted && (
                  <div className="mt-6 pt-6 border-t border-slate-200 space-y-4">
                    
                    {/* The 5-Part Conversational Explanation Structure + Review Your Choice */}
                    <SimplifiedExplanation
                      question={currentQuestion}
                      userAnswer={currentAnswer}
                      showWrongCallout={true}
                    />

                    {/* SOURCE & CONCEPT ACCORDION */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden bg-slate-50/60">
                      <button
                        type="button"
                        id="toggle-source-details-btn"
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
                              Primary Concept:
                            </span>
                            <span className="font-semibold text-slate-900">
                              {currentQuestion.sourceMetadata?.sourceConcept || currentQuestion.concept}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-[11px]">
                            <div className="p-2 rounded bg-indigo-50/60 border border-indigo-100">
                              <span className="font-bold text-indigo-900 block">Primary Source: Course Notes/PDF</span>
                              <span className="text-slate-600">
                                {currentQuestion.sourceMetadata?.pdfReference || `${currentQuestion.moduleName} syllabus core`}
                              </span>
                            </div>

                            <div className="p-2 rounded bg-slate-100 border border-slate-200">
                              <span className="font-bold text-slate-800 block">Supporting Notion Reference</span>
                              <span className="text-slate-600">
                                {currentQuestion.sourceMetadata?.notionReference || 'Notion PM Bible & Decision Matrix (2deca0d673fa80dca5a1e3f3f5852b16)'}
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                )}

              </div>

              {/* BOTTOM QUESTION CONTROLS */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between flex-wrap gap-3">
                <button
                  id="exam-prev-btn"
                  onClick={handlePrevious}
                  disabled={currentIndex === 0}
                  className="px-4 py-2 text-sm font-semibold text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed transition-colors flex items-center space-x-1.5"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Previous</span>
                </button>

                <div className="flex items-center space-x-3">
                  <button
                    id="exam-mark-review-btn"
                    onClick={handleToggleMarkReview}
                    className={`px-3.5 py-2 text-xs font-bold rounded-lg border transition-colors flex items-center space-x-1.5 ${
                      isMarked
                        ? 'bg-amber-100 text-amber-900 border-amber-300'
                        : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isMarked ? 'fill-amber-600 text-amber-600' : ''}`} />
                    <span>{isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
                  </button>

                  {currentIndex === totalQ - 1 ? (
                    <button
                      id="exam-submit-final-btn"
                      onClick={() => setShowSubmitConfirm(true)}
                      className="px-5 py-2 text-sm font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-sm transition-colors flex items-center space-x-2"
                    >
                      <Send className="w-4 h-4" />
                      <span>Submit Test</span>
                    </button>
                  ) : (
                    <button
                      id="exam-next-btn"
                      onClick={handleNext}
                      className="px-5 py-2 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors flex items-center space-x-1.5"
                    >
                      <span>Next</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

            </div>
          </main>

          {/* RIGHT 3 COLUMNS: EXAM INFORMATION & QUESTION NAVIGATOR */}
          <aside className="lg:col-span-3 space-y-4">
            
            {/* Status Summary Widget */}
            <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-xs">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
                Exam Overview
              </h4>
              
              <div className="grid grid-cols-3 gap-2 text-center text-xs mb-4">
                <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg">
                  <div className="text-emerald-700 font-extrabold text-base">{answeredCount}</div>
                  <div className="text-slate-600 text-[10px] font-semibold">Attempted</div>
                </div>

                <div className="p-2 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="text-slate-800 font-extrabold text-base">{remainingCount}</div>
                  <div className="text-slate-600 text-[10px] font-semibold">Remaining</div>
                </div>

                <div className="p-2 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="text-amber-700 font-extrabold text-base">{markedCount}</div>
                  <div className="text-slate-600 text-[10px] font-semibold">Review</div>
                </div>
              </div>

              {/* Question Navigator Grid */}
              <div className="pt-2 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-700 mb-2.5 flex items-center justify-between">
                  <span>Question Navigator</span>
                  <span className="text-[11px] text-slate-400 font-normal">Click to jump</span>
                </div>

                <div className="grid grid-cols-5 gap-1.5 max-h-64 overflow-y-auto pr-1">
                  {session.questions.map((q, idx) => {
                    const ans = session.answers[q.id];
                    const qAnswered = ans && ans.isAnswered;
                    const qMarked = ans && ans.isMarkedForReview;
                    const isCurrent = idx === currentIndex;

                    let btnClass = 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50';

                    if (isCurrent) {
                      btnClass = 'ring-2 ring-indigo-600 border-indigo-600 font-black text-indigo-700 bg-indigo-50';
                    } else if (qMarked) {
                      btnClass = 'bg-amber-100 border-amber-300 text-amber-900 font-bold';
                    } else if (qAnswered) {
                      btnClass = 'bg-indigo-600 text-white border-indigo-600 font-bold';
                    }

                    return (
                      <button
                        key={`${q.id}-${idx}`}
                        id={`nav-q-${idx + 1}`}
                        onClick={() => handleGoToQuestion(idx)}
                        className={`h-8 rounded text-xs font-medium border flex items-center justify-center transition-all ${btnClass}`}
                      >
                        {idx + 1}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Legend */}
              <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2 text-[10px] text-slate-600 font-medium">
                <div className="flex items-center space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-xs bg-indigo-600" />
                  <span>Answered</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-xs bg-white border border-slate-300" />
                  <span>Unanswered</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-xs bg-amber-200 border border-amber-400" />
                  <span>Marked for Review</span>
                </div>
                <div className="flex items-center space-x-1.5">
                  <div className="w-2.5 h-2.5 rounded-xs ring-2 ring-indigo-600 bg-indigo-50" />
                  <span>Current</span>
                </div>
              </div>

            </div>

            {/* Quick Actions Card */}
            <div className="bg-slate-50 rounded-xl border border-slate-200 p-3.5 space-y-2">
              <button
                id="exam-finish-side-btn"
                onClick={() => setShowSubmitConfirm(true)}
                className="w-full py-2.5 px-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs rounded-lg shadow-xs transition-colors flex items-center justify-center space-x-2"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Submit & Finalize Exam</span>
              </button>

              <button
                id="exam-exit-side-btn"
                onClick={onExitTest}
                className="w-full py-2 px-3 text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/60 rounded-lg transition-colors text-center"
              >
                Save & Exit to Dashboard
              </button>
            </div>

          </aside>

        </div>
      </div>

      {/* Confirmation Modal Before Submission */}
      {showSubmitConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-xl shadow-2xl border border-slate-200 max-w-md w-full p-6 text-slate-800">
            <h3 className="text-lg font-bold text-slate-900 mb-2">Ready to Submit Exam?</h3>
            <p className="text-xs text-slate-600 mb-4">
              You are about to submit your case study test session for official scoring and analytics.
            </p>

            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 space-y-1 text-xs text-slate-700 mb-5">
              <div className="flex justify-between">
                <span>Total Questions:</span>
                <span className="font-bold">{totalQ}</span>
              </div>
              <div className="flex justify-between">
                <span>Attempted:</span>
                <span className="font-bold text-emerald-700">{answeredCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Unanswered:</span>
                <span className="font-bold text-rose-600">{remainingCount}</span>
              </div>
              <div className="flex justify-between">
                <span>Marked for Review:</span>
                <span className="font-bold text-amber-700">{markedCount}</span>
              </div>
            </div>

            <div className="flex items-center justify-end space-x-3">
              <button
                id="cancel-submit-modal-btn"
                onClick={() => setShowSubmitConfirm(false)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-lg"
              >
                Continue Test
              </button>
              <button
                id="confirm-submit-modal-btn"
                onClick={handleFinalSubmit}
                className="px-5 py-2 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 rounded-lg shadow-xs"
              >
                Yes, Submit Now
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
