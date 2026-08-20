import React, { useState } from 'react';
import { CourseModule, Difficulty, QuestionType, TestConfig, TestMode } from '../types';
import { 
  X, 
  Play, 
  HelpCircle, 
  CheckSquare, 
  Sliders, 
  Timer, 
  ShieldCheck, 
  Sparkles,
  Info
} from 'lucide-react';

interface TestConfigModalProps {
  modules: CourseModule[];
  initialModuleId?: string;
  focusConcept?: string;
  onClose: () => void;
  onStartTest: (config: TestConfig) => void;
}

export const TestConfigModal: React.FC<TestConfigModalProps> = ({
  modules,
  initialModuleId,
  focusConcept,
  onClose,
  onStartTest,
}) => {
  const defaultModId = initialModuleId || (modules.length > 0 ? modules[0].id : 'all');
  const [selectedModuleId, setSelectedModuleId] = useState<string>(defaultModId);
  const [difficulty, setDifficulty] = useState<Difficulty | 'mixed'>('mixed');
  const [questionCount, setQuestionCount] = useState<number>(30);
  const [selectedTypes, setSelectedTypes] = useState<QuestionType[]>(['MCQ', 'MSQ', 'NAT']);
  const [mode, setMode] = useState<TestMode>('practice');
  const [timeLimit, setTimeLimit] = useState<number>(45);

  const selectedModule = modules.find((m) => m.id === selectedModuleId);
  const moduleTitle = selectedModule ? selectedModule.title : 'All Course Modules';

  const toggleType = (type: QuestionType) => {
    if (selectedTypes.includes(type)) {
      if (selectedTypes.length > 1) {
        setSelectedTypes(selectedTypes.filter((t) => t !== type));
      }
    } else {
      setSelectedTypes([...selectedTypes, type]);
    }
  };

  const handleStart = () => {
    onStartTest({
      moduleId: selectedModuleId,
      moduleTitle,
      difficulty,
      questionCount,
      questionTypes: selectedTypes,
      mode,
      timeLimitMinutes: mode === 'exam' ? timeLimit : undefined,
      focusConcept,
    });
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-xl shadow-2xl border border-slate-200 w-full max-w-2xl overflow-hidden my-8">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-md bg-indigo-600 flex items-center justify-center text-white">
              <Sliders className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-slate-900">Create Mock Test</h2>
              <p className="text-xs text-slate-500">Configure your case study practice or official exam simulation</p>
            </div>
          </div>
          <button
            id="close-config-modal-btn"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-md hover:bg-slate-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto text-slate-800 text-sm">
          {focusConcept && (
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-center space-x-2 text-amber-800">
              <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
              <span className="text-xs font-semibold">
                Focused Mastery Drill: <span className="font-bold underline">{focusConcept}</span>
              </span>
            </div>
          )}

          {/* Module Selector */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Module
            </label>
            <select
              id="config-module-select"
              value={selectedModuleId}
              onChange={(e) => setSelectedModuleId(e.target.value)}
              className="w-full bg-white border border-slate-300 rounded-lg px-3.5 py-2.5 text-sm text-slate-800 font-medium focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            >
              <option value="all">⚡ Complete Syllabus (Comprehensive Full Exam)</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code ? `[${m.code}] ` : ''}{m.title} ({m.totalQuestions}+ questions)
                </option>
              ))}
            </select>
          </div>

          {/* Difficulty Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Difficulty Level
            </label>
            <div className="grid grid-cols-4 gap-2.5">
              {[
                { id: 'easy', label: 'Easy', desc: 'Single concept & clear clues' },
                { id: 'medium', label: 'Medium', desc: 'Realistic case trade-offs' },
                { id: 'hard', label: 'Hard', desc: 'Complex multi-variable' },
                { id: 'mixed', label: 'Mixed', desc: 'Easy → Medium → Hard progression' },
              ].map((d) => (
                <button
                  key={d.id}
                  id={`config-diff-${d.id}`}
                  type="button"
                  onClick={() => setDifficulty(d.id as any)}
                  className={`p-3 text-left rounded-lg border transition-all ${
                    difficulty === d.id
                      ? 'border-indigo-600 bg-indigo-50/70 text-indigo-900 shadow-xs ring-1 ring-indigo-600'
                      : 'border-slate-200 bg-slate-50/50 hover:bg-slate-100/70 text-slate-700'
                  }`}
                >
                  <div className="font-bold text-sm capitalize">{d.label}</div>
                  <div className="text-[11px] text-slate-500 mt-0.5 leading-tight">{d.desc}</div>
                </button>
              ))}
            </div>
          </div>

          {/* Question Count */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Question Count
            </label>
            <div className="flex items-center space-x-3">
              {[10, 15, 20, 30].map((count) => (
                <button
                  key={count}
                  id={`config-count-${count}`}
                  type="button"
                  onClick={() => setQuestionCount(count)}
                  className={`flex-1 py-2 px-3 rounded-lg border font-bold text-sm text-center transition-colors ${
                    questionCount === count
                      ? 'border-indigo-600 bg-indigo-600 text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {count} Questions
                </button>
              ))}
            </div>
          </div>

          {/* Question Type Filter */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Question Types Included
            </label>
            <div className="grid grid-cols-3 gap-3">
              <label 
                id="type-mcq-label"
                onClick={() => toggleType('MCQ')}
                className={`flex items-center space-x-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedTypes.includes('MCQ') ? 'border-indigo-600 bg-indigo-50/60' : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedTypes.includes('MCQ')}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div>
                  <div className="font-bold text-xs text-slate-900">MCQ</div>
                  <div className="text-[11px] text-slate-500">Single Choice</div>
                </div>
              </label>

              <label 
                id="type-msq-label"
                onClick={() => toggleType('MSQ')}
                className={`flex items-center space-x-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedTypes.includes('MSQ') ? 'border-indigo-600 bg-indigo-50/60' : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedTypes.includes('MSQ')}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div>
                  <div className="font-bold text-xs text-slate-900">MSQ</div>
                  <div className="text-[11px] text-slate-500">Multiple Select</div>
                </div>
              </label>

              <label 
                id="type-nat-label"
                onClick={() => toggleType('NAT')}
                className={`flex items-center space-x-2.5 p-3 rounded-lg border cursor-pointer transition-colors ${
                  selectedTypes.includes('NAT') ? 'border-indigo-600 bg-indigo-50/60' : 'border-slate-200 bg-slate-50 opacity-60'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedTypes.includes('NAT')}
                  onChange={() => {}}
                  className="rounded text-indigo-600 focus:ring-indigo-500 h-4 w-4"
                />
                <div>
                  <div className="font-bold text-xs text-slate-900">NAT / FITB</div>
                  <div className="text-[11px] text-slate-500">Numerical & Direct</div>
                </div>
              </label>
            </div>
          </div>

          {/* Mode Selection */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1.5">
              Test Mode
            </label>
            <div className="grid grid-cols-2 gap-3">
              <div
                id="mode-practice-card"
                onClick={() => setMode('practice')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  mode === 'practice'
                    ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <input
                    type="radio"
                    name="testMode"
                    checked={mode === 'practice'}
                    onChange={() => setMode('practice')}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-bold text-sm text-slate-900">Practice Mode</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-100 text-emerald-800">
                    LEARN
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 pl-5">
                  Instant answer evaluation after each question with Key Clues, Why Others Are Wrong breakdowns, and mental model patterns.
                </p>
              </div>

              <div
                id="mode-exam-card"
                onClick={() => setMode('exam')}
                className={`p-4 rounded-xl border cursor-pointer transition-all ${
                  mode === 'exam'
                    ? 'border-indigo-600 bg-indigo-50/60 ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <div className="flex items-center space-x-2 mb-1">
                  <input
                    type="radio"
                    name="testMode"
                    checked={mode === 'exam'}
                    onChange={() => setMode('exam')}
                    className="text-indigo-600 focus:ring-indigo-500"
                  />
                  <span className="font-bold text-sm text-slate-900">Mock Test Mode</span>
                  <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-indigo-100 text-indigo-800">
                    EXAM
                  </span>
                </div>
                <p className="text-xs text-slate-600 mt-1 pl-5">
                  Strict exam simulation with countdown timer. No instant answers. Full scorecard, concept analytics, and review unlocked upon submission.
                </p>
              </div>
            </div>
          </div>

          {/* Scoring Rubric Info Box */}
          <div className="p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div className="flex items-center space-x-1.5 text-xs font-bold text-slate-700 mb-2">
              <Info className="w-4 h-4 text-indigo-600" />
              <span>OFFICIAL SCORING RUBRIC</span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs text-slate-600">
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <div className="font-bold text-slate-900 mb-0.5">MCQ</div>
                <div className="text-emerald-700 font-semibold">+4 for correct</div>
                <div className="text-rose-600 font-semibold">−1 for incorrect</div>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <div className="font-bold text-slate-900 mb-0.5">MSQ</div>
                <div className="text-emerald-700 font-semibold">+4 complete set only</div>
                <div className="text-slate-500">0 otherwise (no negative)</div>
              </div>
              <div className="p-2.5 bg-white rounded-lg border border-slate-200">
                <div className="font-bold text-slate-900 mb-0.5">NAT / FITB</div>
                <div className="text-emerald-700 font-semibold">+4 for correct</div>
                <div className="text-slate-500">0 incorrect (no negative)</div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
          <div className="text-xs text-slate-500">
            Total Max Marks: <span className="font-bold text-slate-800">{questionCount * 4} pts</span>
          </div>
          <div className="flex items-center space-x-3">
            <button
              id="cancel-config-btn"
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 hover:text-slate-900 hover:bg-slate-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              id="start-mock-test-btn"
              type="button"
              onClick={handleStart}
              className="inline-flex items-center space-x-2 px-5 py-2.5 text-sm font-bold text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg shadow-sm transition-colors"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>Start Mock Test</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
