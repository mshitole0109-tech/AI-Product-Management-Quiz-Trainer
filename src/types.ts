export type QuestionType = 'MCQ' | 'MSQ' | 'NAT';
export type Difficulty = 'easy' | 'medium' | 'hard';
export type TestMode = 'practice' | 'exam';

export interface QuestionOption {
  id: string; // 'A', 'B', 'C', 'D'
  text: string;
  isCorrect: boolean;
  whyWrongExplanation?: string;
}

export interface Question {
  id: string;
  moduleId: string;
  moduleName: string;
  concept: string; // e.g. "RICE Prioritization", "Price Elasticity", "A/B Testing"
  subConcept?: string;
  difficulty: Difficulty;
  type: QuestionType;
  scenario: string; // The Case Study context / scenario
  question: string; // The specific decision/question asked
  options?: QuestionOption[]; // For MCQ and MSQ
  correctNatAnswer?: string; // For NAT / FITB (e.g. "0.40", "26", "50000")
  natTolerance?: number; // Tolerance for numeric comparison if applicable
  natUnit?: string; // e.g. "Crores", "%", "pts"
  explanation: string; // Primary correct answer explanation
  keyClue: string; // "What clue in the case should have helped you?"
  distractorBreakdown?: { [optionId: string]: string }; // Breakdown of why each other option is wrong
  takeawayPattern: string; // "Remember this pattern"
  sourceMetadata?: {
    sourceConcept: string; // e.g. "Platform Tension Matrix & Multi-homing"
    pdfReference?: string; // e.g. "Module 1 Notes, Section 2.4 (Platform Economics)"
    notionReference?: string; // e.g. "Notion Resource: Platform Strategies & Lock-in Models"
    sourcePriority?: 'course_pdf' | 'masai_quiz' | 'notion_supporting';
  };
}

export interface CourseModule {
  id: string;
  title: string;
  code?: string;
  description: string;
  totalQuestions: number;
  easyCount?: number;
  mediumCount?: number;
  hardCount?: number;
  questionTypes?: QuestionType[];
  concepts: string[];
  bestScore?: number; // Percentage e.g. 78
  lastScore?: number;
  lastAttemptDate?: string;
  attemptCount: number;
  weakConcepts?: string[];
  isCustom?: boolean;
  pdfFileName?: string;
  pdfFileSize?: string;
  pdfPageCount?: number;
  pageCount?: number;
  uploadedAt?: string;
  createdAt?: number;
  questions?: Question[];
}

export interface TestConfig {
  moduleId: string;
  moduleTitle: string;
  difficulty: Difficulty | 'mixed';
  questionCount: number;
  questionTypes: QuestionType[];
  mode: TestMode;
  timeLimitMinutes?: number; // Optional timer
  focusConcept?: string; // If practicing a specific weak area
}

export interface UserAnswer {
  questionId: string;
  selectedOptionIds?: string[]; // For MCQ/MSQ
  natAnswer?: string; // For NAT
  isAnswered: boolean;
  isSubmitted?: boolean; // Set to true ONLY when user clicks [ Submit Answer ]
  isMarkedForReview: boolean;
  isCorrect?: boolean;
  marksAwarded?: number; // +4, -1, 0
  evaluatedAt?: number;
  timeSpentSeconds: number;
}

export interface TestSession {
  id: string;
  config: TestConfig;
  startTime: number;
  endTime?: number;
  questions: Question[];
  currentQuestionIndex: number;
  answers: { [questionId: string]: UserAnswer };
  status: 'in_progress' | 'completed';
  totalScore?: number;
  maxScore?: number;
  percentage?: number;
  correctCount?: number;
  wrongCount?: number;
  unansweredCount?: number;
  mcqScore?: number;
  msqScore?: number;
  natScore?: number;
  conceptPerformance?: { [concept: string]: { correct: number; total: number; percentage: number } };
  weakAreasIdentified?: string[];
}

export interface QuizHistoryItem {
  id: string;
  date: string | number;
  moduleId: string;
  moduleTitle: string;
  difficulty: Difficulty | 'mixed';
  mode: TestMode;
  questionCount: number;
  totalScore: number;
  maxScore: number;
  percentage: number;
  correctCount: number;
  wrongCount: number;
  unansweredCount: number;
  durationSeconds?: number;
  weakConcepts?: string[];
  sessionSnapshot?: TestSession;
}

export interface ConceptMastery {
  concept: string;
  moduleName: string;
  totalAttempts: number;
  correctAttempts: number;
  accuracy: number;
  lastTestedDate?: string;
  lastTested?: string | number;
  isWeakArea?: boolean;
  status: 'critical' | 'needs_practice' | 'proficient' | 'mastered';
}

export interface UserSettings {
  soundEnabled: boolean;
  instantFeedbackInPractice: boolean;
  timerWarningMinutes: number;
  highContrastMode: boolean;
  denseLayout: boolean;
}
