import { 
  CourseModule, 
  Question, 
  QuizHistoryItem, 
  ConceptMastery, 
  TestSession, 
  UserSettings 
} from '../types';
import { INITIAL_MODULES, MOCK_QUESTIONS_DATABASE } from '../data/mockModules';

const STORAGE_KEYS = {
  MODULES: 'cq_modules_v2',
  CUSTOM_QUESTIONS: 'cq_custom_questions_v2',
  QUIZ_HISTORY: 'cq_quiz_history_v2',
  ACTIVE_SESSION: 'cq_active_session_v2',
  CONCEPT_MASTERY: 'cq_concept_mastery_v2',
  USER_SETTINGS: 'cq_user_settings_v2',
};

export const DEFAULT_SETTINGS: UserSettings = {
  soundEnabled: true,
  instantFeedbackInPractice: true,
  timerWarningMinutes: 5,
  highContrastMode: false,
  denseLayout: false,
};

// Storage Utilities
export function getModules(): CourseModule[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.MODULES);
    if (!raw) {
      localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(INITIAL_MODULES));
      return INITIAL_MODULES;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error loading modules:', e);
    return INITIAL_MODULES;
  }
}

export function saveModules(modules: CourseModule[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(modules));
  } catch (e) {
    console.error('Error saving modules:', e);
  }
}

export function saveModule(newModule: CourseModule): void {
  try {
    const current = getModules();
    const filtered = current.filter((m) => m.id !== newModule.id);
    const updated = [newModule, ...filtered];
    saveModules(updated);
  } catch (e) {
    console.error('Error saving module:', e);
  }
}

export function getCustomQuestions(): Question[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_QUESTIONS);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveCustomQuestions(questions: Question[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.CUSTOM_QUESTIONS, JSON.stringify(questions));
  } catch (e) {
    console.error('Error saving custom questions:', e);
  }
}

export function saveQuestions(newQuestions: Question[]): void {
  try {
    const current = getCustomQuestions();
    const ids = new Set(newQuestions.map((q) => q.id));
    const kept = current.filter((q) => !ids.has(q.id));
    saveCustomQuestions([...kept, ...newQuestions]);
  } catch (e) {
    console.error('Error saving questions:', e);
  }
}

export function getAllQuestions(): Question[] {
  const custom = getCustomQuestions();
  return [...MOCK_QUESTIONS_DATABASE, ...custom];
}

export function getQuizHistory(): QuizHistoryItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.QUIZ_HISTORY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    return [];
  }
}

export function saveQuizHistoryItem(item: QuizHistoryItem): void {
  try {
    const current = getQuizHistory();
    const updated = [item, ...current];
    localStorage.setItem(STORAGE_KEYS.QUIZ_HISTORY, JSON.stringify(updated));
  } catch (e) {
    console.error('Error saving quiz history item:', e);
  }
}

export function clearQuizHistory(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.QUIZ_HISTORY);
  } catch (e) {
    console.error('Error clearing quiz history:', e);
  }
}

export function updateModuleStats(
  moduleId: string,
  percentage: number,
  weakConcepts: string[]
): void {
  try {
    const modules = getModules();
    const modIndex = modules.findIndex((m) => m.id === moduleId);
    if (modIndex !== -1) {
      const mod = modules[modIndex];
      mod.attemptCount = (mod.attemptCount || 0) + 1;
      mod.lastScore = percentage;
      mod.lastAttemptDate = new Date().toISOString();
      if (!mod.bestScore || percentage > mod.bestScore) {
        mod.bestScore = percentage;
      }
      mod.weakConcepts = weakConcepts;
      saveModules(modules);
    }
  } catch (e) {
    console.error('Error updating module stats:', e);
  }
}

export function getConceptMastery(): ConceptMastery[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CONCEPT_MASTERY);
    if (raw) return JSON.parse(raw);

    const initialMastery: ConceptMastery[] = [
      {
        concept: 'Platform Tension Matrix',
        moduleName: 'Product Foundations, Strategy & Platform Economics',
        totalAttempts: 12,
        correctAttempts: 5,
        accuracy: 42,
        lastTested: '2026-08-19',
        isWeakArea: true,
        status: 'critical',
      },
      {
        concept: 'Price Elasticity of Demand',
        moduleName: 'Go-To-Market (GTM) Blueprint & Pricing Models',
        totalAttempts: 15,
        correctAttempts: 7,
        accuracy: 47,
        lastTested: '2026-08-18',
        isWeakArea: true,
        status: 'critical',
      },
      {
        concept: 'Linear & Non-Linear Regression',
        moduleName: 'Data-Driven Decisions, Metrics & PM Documentation',
        totalAttempts: 18,
        correctAttempts: 9,
        accuracy: 50,
        lastTested: '2026-08-19',
        isWeakArea: true,
        status: 'needs_practice',
      },
      {
        concept: 'RICE Prioritization Framework',
        moduleName: 'Design Thinking, UI/UX & Tech Deployment',
        totalAttempts: 20,
        correctAttempts: 12,
        accuracy: 60,
        lastTested: '2026-08-20',
        isWeakArea: true,
        status: 'needs_practice',
      },
      {
        concept: 'Agent Architectures & PEAS',
        moduleName: 'AI, Machine Learning, LLMs & Agentic Frameworks',
        totalAttempts: 14,
        correctAttempts: 10,
        accuracy: 71,
        lastTested: '2026-08-17',
        isWeakArea: false,
        status: 'proficient',
      },
      {
        concept: 'Scrum Accountabilities & Artifacts',
        moduleName: 'Project Lifecycle, Agile-Scrum Mechanics & Ethics',
        totalAttempts: 22,
        correctAttempts: 19,
        accuracy: 86,
        lastTested: '2026-08-18',
        isWeakArea: false,
        status: 'mastered',
      },
    ];
    localStorage.setItem(STORAGE_KEYS.CONCEPT_MASTERY, JSON.stringify(initialMastery));
    return initialMastery;
  } catch (e) {
    return [];
  }
}

export function updateConceptMasteryFromSession(session: TestSession): void {
  try {
    const currentMastery = getConceptMastery();
    const conceptMap = new Map<string, ConceptMastery>(currentMastery.map((c) => [c.concept, c]));

    session.questions.forEach((q) => {
      const ans = session.answers[q.id];
      if (!ans || !ans.isAnswered) return;

      const isCorrect = !!ans.isCorrect;
      const existing = conceptMap.get(q.concept) || {
        concept: q.concept,
        moduleName: q.moduleName || 'Product Management',
        totalAttempts: 0,
        correctAttempts: 0,
        accuracy: 0,
        lastTested: new Date().toISOString(),
        status: 'needs_practice',
      };

      existing.totalAttempts += 1;
      if (isCorrect) existing.correctAttempts += 1;
      existing.accuracy = Math.round((existing.correctAttempts / existing.totalAttempts) * 100);
      existing.lastTested = new Date().toISOString();
      existing.isWeakArea = existing.accuracy < 70;

      if (existing.accuracy < 50) existing.status = 'critical';
      else if (existing.accuracy < 70) existing.status = 'needs_practice';
      else if (existing.accuracy < 85) existing.status = 'proficient';
      else existing.status = 'mastered';

      conceptMap.set(q.concept, existing);
    });

    const updatedList = Array.from(conceptMap.values()).sort((a, b) => a.accuracy - b.accuracy);
    localStorage.setItem(STORAGE_KEYS.CONCEPT_MASTERY, JSON.stringify(updatedList));
  } catch (e) {
    console.error('Error updating concept mastery:', e);
  }
}

export function getActiveSession(): TestSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.ACTIVE_SESSION);
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

export function saveActiveSession(session: TestSession | null): void {
  try {
    if (!session) {
      localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    } else {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SESSION, JSON.stringify(session));
    }
  } catch (e) {
    console.error('Error saving active session:', e);
  }
}

export function clearActiveSession(): void {
  saveActiveSession(null);
}

export function getUserSettings(): UserSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.USER_SETTINGS);
    return raw ? { ...DEFAULT_SETTINGS, ...JSON.parse(raw) } : DEFAULT_SETTINGS;
  } catch (e) {
    return DEFAULT_SETTINGS;
  }
}

export function saveUserSettings(settings: UserSettings): void {
  try {
    localStorage.setItem(STORAGE_KEYS.USER_SETTINGS, JSON.stringify(settings));
  } catch (e) {
    console.error('Error saving user settings:', e);
  }
}

export function resetToDefaultData(): void {
  try {
    localStorage.removeItem(STORAGE_KEYS.QUIZ_HISTORY);
    localStorage.removeItem(STORAGE_KEYS.ACTIVE_SESSION);
    localStorage.removeItem(STORAGE_KEYS.CONCEPT_MASTERY);
    localStorage.removeItem(STORAGE_KEYS.CUSTOM_QUESTIONS);
    localStorage.setItem(STORAGE_KEYS.MODULES, JSON.stringify(INITIAL_MODULES));
  } catch (e) {
    console.error('Error resetting data:', e);
  }
}
