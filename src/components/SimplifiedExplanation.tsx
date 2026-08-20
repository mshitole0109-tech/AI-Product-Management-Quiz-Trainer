import React from 'react';
import { Question, UserAnswer } from '../types';
import { Lightbulb, Sparkles, XCircle, CheckCircle2, Award, ArrowRight, HelpCircle } from 'lucide-react';

interface SimplifiedExplanationProps {
  question: Question;
  userAnswer?: UserAnswer;
  showWrongCallout?: boolean;
}

export const SimplifiedExplanation: React.FC<SimplifiedExplanationProps> = ({
  question,
  userAnswer,
  showWrongCallout = true,
}) => {
  const isAnswered = userAnswer?.isAnswered;
  const isCorrect = userAnswer?.isCorrect;
  const isWrong = isAnswered && !isCorrect;

  // Derive user choice text vs correct answer text
  let userChoiceLabel = '';
  let correctChoiceLabel = '';
  let comparisonExplanation = '';

  if (question.type === 'MCQ' && question.options) {
    const userSelectedId = userAnswer?.selectedOptionIds?.[0];
    const userOpt = question.options.find((o) => o.id === userSelectedId);
    const correctOpt = question.options.find((o) => o.isCorrect);

    userChoiceLabel = userOpt ? `Option ${userOpt.id}: ${userOpt.text}` : 'No option selected';
    correctChoiceLabel = correctOpt ? `Option ${correctOpt.id}: ${correctOpt.text}` : '';

    if (userOpt && !userOpt.isCorrect) {
      const whyWrong = question.distractorBreakdown?.[userOpt.id] || userOpt.whyWrongExplanation || 'This option does not fit the specific circumstances in the scenario.';
      comparisonExplanation = `Option ${userOpt.id} is incorrect because ${whyWrong.replace(/^Incorrect\.\s*/i, '')} Meanwhile, ${correctOpt?.text} directly matches what is happening in the case.`;
    }
  } else if (question.type === 'MSQ' && question.options) {
    const userSelectedIds = userAnswer?.selectedOptionIds || [];
    const correctOpts = question.options.filter((o) => o.isCorrect);
    const correctIds = correctOpts.map((o) => o.id);

    userChoiceLabel = userSelectedIds.length > 0 
      ? userSelectedIds.map((id) => `Option ${id}`).join(' + ')
      : 'None selected';
    
    correctChoiceLabel = correctIds.map((id) => `Option ${id}`).join(' + ');

    const missed = correctIds.filter((id) => !userSelectedIds.includes(id));
    const extraWrong = userSelectedIds.filter((id) => !correctIds.includes(id));

    const parts: string[] = [];
    if (extraWrong.length > 0) {
      parts.push(`You selected incorrect option(s) [${extraWrong.join(', ')}].`);
    }
    if (missed.length > 0) {
      parts.push(`You missed correct option(s) [${missed.join(', ')}].`);
    }
    parts.push('MSQ requires selecting the COMPLETE correct set with no wrong options to earn +4 marks.');
    comparisonExplanation = parts.join(' ');
  } else if (question.type === 'NAT') {
    userChoiceLabel = userAnswer?.natAnswer || 'None';
    correctChoiceLabel = `${question.correctNatAnswer} ${question.natUnit || ''}`.trim();
    comparisonExplanation = `Your input (${userAnswer?.natAnswer}) does not match the expected numerical outcome of ${question.correctNatAnswer} ${question.natUnit || ''}.`;
  }

  // Extract / format the 5 explanation blocks cleanly
  // 1. What is happening?
  let whatIsHappening = '';
  let whyCorrect = question.explanation;

  // If the scenario has 1-2 clean sentences, use scenario summary
  if (question.scenario) {
    whatIsHappening = question.scenario;
  } else {
    whatIsHappening = 'A key business situation requiring strategic product evaluation.';
  }

  // Distractors list
  const distractors = question.distractorBreakdown || {};

  return (
    <div className="space-y-4 text-slate-800 text-sm">
      {/* 1. If Wrong: Immediate Simple Comparative Breakdown */}
      {showWrongCallout && isWrong && (
        <div className="p-4 bg-rose-50/80 border-2 border-rose-200 rounded-xl space-y-3">
          <div className="flex items-center space-x-2 text-rose-900 font-bold text-xs uppercase tracking-wider">
            <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>Review Your Choice</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 bg-white/90 rounded-lg border border-rose-200">
              <span className="text-[11px] font-bold text-slate-500 block uppercase">You chose:</span>
              <span className="font-bold text-rose-700 text-sm">{userChoiceLabel}</span>
            </div>
            <div className="p-2.5 bg-emerald-50/90 rounded-lg border border-emerald-300">
              <span className="text-[11px] font-bold text-emerald-800 block uppercase">Correct Answer:</span>
              <span className="font-bold text-emerald-800 text-sm">{correctChoiceLabel}</span>
            </div>
          </div>

          <p className="text-xs text-rose-950 leading-relaxed font-medium">
            {comparisonExplanation}
          </p>

          <div className="p-2.5 bg-amber-50/90 rounded-lg border border-amber-200 text-xs">
            <span className="font-bold text-amber-900 block mb-0.5">Clue you missed:</span>
            <span className="text-amber-950 italic">"{question.keyClue}"</span>
          </div>
        </div>
      )}

      {/* 2. Structured 5-Part Simple Explanation */}
      <div className="bg-slate-50/90 rounded-xl border border-slate-200 overflow-hidden divide-y divide-slate-200">
        
        {/* PART 1: What is happening? */}
        <div className="p-4 space-y-1">
          <div className="flex items-center space-x-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
            <span className="w-2 h-2 rounded-full bg-slate-400" />
            <span>What is happening?</span>
          </div>
          <p className="text-slate-800 text-xs sm:text-sm leading-relaxed pl-4">
            {whatIsHappening}
          </p>
        </div>

        {/* PART 2: What is the clue? */}
        <div className="p-4 space-y-1 bg-amber-50/50">
          <div className="flex items-center space-x-2 text-xs font-extrabold uppercase tracking-wider text-amber-800">
            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
            <span>What is the clue?</span>
          </div>
          <p className="text-amber-950 text-xs sm:text-sm font-medium leading-relaxed italic pl-4">
            "{question.keyClue}"
          </p>
        </div>

        {/* PART 3: Why is the answer correct? */}
        <div className="p-4 space-y-1 bg-emerald-50/30">
          <div className="flex items-center space-x-2 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            <span>Why is the answer correct?</span>
          </div>
          <p className="text-slate-900 text-xs sm:text-sm leading-relaxed pl-4 font-medium">
            {whyCorrect}
          </p>
        </div>

        {/* PART 4: Why are the other options wrong? */}
        {Object.keys(distractors).length > 0 && (
          <div className="p-4 space-y-2">
            <div className="flex items-center space-x-2 text-xs font-extrabold uppercase tracking-wider text-slate-600">
              <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
              <span>Why are the other options wrong?</span>
            </div>
            <div className="space-y-1.5 pl-4 text-xs">
              {Object.entries(distractors).map(([optId, reason]) => {
                const reasonStr = typeof reason === 'string' ? reason : String(reason || '');
                const cleanReason = reasonStr.replace(/^Incorrect\.\s*/i, '');
                return (
                  <div key={optId} className="flex items-start space-x-2">
                    <span className="font-bold text-slate-800 bg-slate-200/80 px-1.5 py-0.5 rounded text-[11px] shrink-0">
                      Option {optId}
                    </span>
                    <span className="text-slate-700 leading-normal">{cleanReason}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* PART 5: Remember */}
        <div className="p-4 space-y-1 bg-indigo-50/50">
          <div className="flex items-center space-x-2 text-xs font-extrabold uppercase tracking-wider text-indigo-900">
            <Award className="w-3.5 h-3.5 text-indigo-600" />
            <span>Remember</span>
          </div>
          <p className="text-indigo-950 text-xs sm:text-sm font-bold leading-relaxed pl-4">
            "{question.takeawayPattern}"
          </p>
        </div>

      </div>
    </div>
  );
};
