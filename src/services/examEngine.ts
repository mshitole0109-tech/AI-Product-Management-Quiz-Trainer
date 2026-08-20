import { Question, TestConfig, TestSession, UserAnswer, Difficulty, QuestionType } from '../types';
import { getAllQuestions } from './storage';

let syntheticQuestionCounter = 0;

// Procedural Case Study Synthesizer to guarantee 30+ varied case studies per module
export function generateQuestionsForTest(config: TestConfig): Question[] {
  const allAvailable = getAllQuestions();
  let pool: Question[] = [];

  if (config.focusConcept) {
    pool = allAvailable.filter(
      (q) => q.concept.toLowerCase().includes(config.focusConcept!.toLowerCase())
    );
  } else if (config.moduleId === 'all') {
    pool = [...allAvailable];
  } else {
    pool = allAvailable.filter((q) => q.moduleId === config.moduleId);
  }

  // Filter by allowed Question Types
  if (config.questionTypes.length > 0) {
    pool = pool.filter((q) => config.questionTypes.includes(q.type));
  }

  // If we have enough questions in the requested difficulty
  let selectedQuestions: Question[] = [];

  if (config.difficulty === 'mixed') {
    // 1/3 Easy, 1/3 Medium, 1/3 Hard
    const easyCount = Math.floor(config.questionCount / 3);
    const mediumCount = Math.floor(config.questionCount / 3);
    const hardCount = config.questionCount - easyCount - mediumCount;

    const easyPool = pool.filter((q) => q.difficulty === 'easy');
    const medPool = pool.filter((q) => q.difficulty === 'medium');
    const hardPool = pool.filter((q) => q.difficulty === 'hard');

    const selectedEasy = getOrSynthesize(easyPool, easyCount, 'easy', config);
    const selectedMed = getOrSynthesize(medPool, mediumCount, 'medium', config);
    const selectedHard = getOrSynthesize(hardPool, hardCount, 'hard', config);

    selectedQuestions = [...selectedEasy, ...selectedMed, ...selectedHard];
  } else {
    const diffPool = pool.filter((q) => q.difficulty === config.difficulty);
    selectedQuestions = getOrSynthesize(diffPool, config.questionCount, config.difficulty, config);
  }

  // Deduplicate and ensure globally unique IDs across all selected questions
  const seenIds = new Set<string>();
  const deduplicated: Question[] = [];

  for (let i = 0; i < selectedQuestions.length; i++) {
    const rawQ = selectedQuestions[i];
    let uniqueId = rawQ.id;
    if (seenIds.has(uniqueId)) {
      uniqueId = `${rawQ.id}-dup-${i + 1}-${Math.random().toString(36).substring(2, 7)}`;
    }
    seenIds.add(uniqueId);
    deduplicated.push({
      ...rawQ,
      id: uniqueId,
    });
  }

  return deduplicated.slice(0, config.questionCount);
}

function getOrSynthesize(
  existingPool: Question[],
  neededCount: number,
  difficulty: Difficulty,
  config: TestConfig
): Question[] {
  const result = [...existingPool];
  if (result.length >= neededCount) {
    // Shuffle and pick
    return shuffleArray(result).slice(0, neededCount);
  }

  // If pool has fewer questions, synthesize high-quality variations based on syllabus themes
  const synthetic = generateSyntheticCaseStudies(
    neededCount - result.length,
    difficulty,
    config.moduleId,
    config.moduleTitle,
    config.questionTypes
  );

  return shuffleArray([...result, ...synthetic]);
}

function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// Procedural generation of varied real-world scenario questions
const INDUSTRIES = ['Fintech & Payments', 'B2B SaaS', 'Quick Commerce', 'EdTech', 'HealthTech', 'OTT Streaming', 'EV & CleanTech', 'TravelTech'];
const COMPANIES = ['CredX', 'FinFlow', 'QuickKart', 'NovaEdu', 'CarePulse', 'StreamWave', 'VoltDrive', 'Roamio', 'Zappo', 'CloudScale'];

export function generateSyntheticCaseStudies(
  count: number,
  difficulty: Difficulty,
  moduleId: string,
  moduleTitle: string,
  allowedTypes: QuestionType[]
): Question[] {
  const questions: Question[] = [];
  const typesToUse = allowedTypes.length > 0 ? allowedTypes : (['MCQ', 'MSQ', 'NAT'] as QuestionType[]);

  const conceptsPerModule: { [key: string]: { concept: string; clue: string; pattern: string }[] } = {
    'mod-1': [
      {
        concept: 'Porter\'s Five Forces',
        clue: 'High switching costs and unique proprietary algorithms reduce customer bargaining power.',
        pattern: 'Industry attractiveness increases when supplier and substitute threats are minimized through technological lock-in.',
      },
      {
        concept: 'Blue Ocean Strategy (ERRC Grid)',
        clue: 'Eliminating traditional friction points while creating novel value propositions unlocks non-customers.',
        pattern: 'Value innovation decouples the cost-differentiation trade-off by eliminating industry dogmas.',
      },
      {
        concept: 'Network Effects (Cross-Side)',
        clue: 'Adding more service providers directly compounds utility for end-consumers.',
        pattern: 'Two-sided marketplaces build defensible moats through cross-side positive feedback loops.',
      },
    ],
    'mod-2': [
      {
        concept: 'Nielsen Usability Heuristics',
        clue: 'Users must never be left guessing whether their submission is processing or failed.',
        pattern: 'Visibility of System Status ensures users receive immediate visual feedback for all background state changes.',
      },
      {
        concept: 'Microservices vs Monolithic Architecture',
        clue: 'Independent deployment and fault isolation prevent cascading production crashes during high load.',
        pattern: 'Decoupled services allow distinct product squads to release features autonomously with isolated risk.',
      },
      {
        concept: 'Value vs Effort Prioritization',
        clue: 'High-value items requiring minimal engineering effort must be scheduled as Quick Wins.',
        pattern: 'Prioritize low-effort high-impact items in early sprints to demonstrate immediate momentum.',
      },
    ],
    'mod-3': [
      {
        concept: 'Transformer Self-Attention',
        clue: 'Every word evaluates relationships with all other tokens in parallel rather than sequential queues.',
        pattern: 'Self-attention eliminates the sequential memory decay of RNNs by weighting global contextual relationships.',
      },
      {
        concept: 'PEAS Framework (Sensors & Actuators)',
        clue: 'Clearly defining environmental inputs and permitted system actions prevents agent runaway loops.',
        pattern: 'A complete agent requirement spec must explicitly constrain Actuator permissions.',
      },
      {
        concept: 'System 1 vs System 2 Thinking',
        clue: 'Multi-step reasoning and mathematical planning require deliberate deliberation trees.',
        pattern: 'Standard LLMs are intuitive System 1 responders; complex reasoning requires Chain-of-Thought System 2 scaffolding.',
      },
    ],
    'mod-4': [
      {
        concept: 'The Iron Triangle (Triple Constraint)',
        clue: 'When launch deadlines are immovable, increasing scope inevitably increases budget or degrades quality.',
        pattern: 'Project constraints cannot be modified independently; changing scope requires trade-offs in schedule or cost.',
      },
      {
        concept: 'Agile Definition of Done (DoD)',
        clue: 'A user story cannot be closed until automated regression tests, code review, and QA verification pass.',
        pattern: 'Definition of Done enforces organizational engineering quality gates before production release.',
      },
      {
        concept: 'Jira Query Language (JQL)',
        clue: 'Filtering unresolved high-severity bugs across sprints requires structured logical operators.',
        pattern: 'Use JQL syntax with project, status, and priority parameters to construct actionable sprint oversight views.',
      },
    ],
    'mod-5': [
      {
        concept: 'The 7 M\'s Campaign Checklist',
        clue: 'Campaign success metrics must align directly with the primary single mission.',
        pattern: 'Align Market, Media, Messaging, Money, Moment, and Metrics with a single unambiguous Mission.',
      },
      {
        concept: 'Kapferer Brand Identity Prism',
        clue: 'Brand physique and personality must mirror the internal culture and user self-image.',
        pattern: 'Authentic brands maintain harmony between external expression (Physique/Relationship) and internal identity.',
      },
      {
        concept: 'F-A-B Copywriting Architecture',
        clue: 'C-suite buyers care about business benefits and risk mitigation, not raw engineering specs.',
        pattern: 'Translate Technical Features into Operational Advantages and Executive Business Benefits.',
      },
    ],
    'mod-6': [
      {
        concept: 'A/B Testing Randomization',
        clue: 'Traffic must be split cleanly so unmapped external confounding variables distribute equally.',
        pattern: 'Randomization isolates your feature change as the single causal driver of observed metric lift.',
      },
      {
        concept: 'Funnel Analysis Leaks',
        clue: 'The largest drop-off percentage between consecutive steps points to the primary UX friction point.',
        pattern: 'Diagnose where users abandon workflows step-by-step before redesigning peripheral screens.',
      },
      {
        concept: 'Goodhart\'s Law in Product Metrics',
        clue: 'When a proxy metric is tied to bonuses, employees game the number at the expense of true customer value.',
        pattern: 'When a measure becomes a target, it ceases to be a good measure. Always track counter-balancing metrics.',
      },
    ],
  };

  const defaultConcepts = [
    { concept: 'Strategic Decision Analysis', clue: 'Look for the core constraint in the business model.', pattern: 'Root causes matter more than surface symptoms.' },
    { concept: 'User Behavior Dynamics', clue: 'Identify friction points in the user journey.', pattern: 'Friction reduction drives compounding adoption.' },
  ];

  const moduleConcepts = conceptsPerModule[moduleId] || defaultConcepts;

  for (let i = 0; i < count; i++) {
    const conceptObj = moduleConcepts[i % moduleConcepts.length];
    const industry = INDUSTRIES[(i + questions.length) % INDUSTRIES.length];
    const company = COMPANIES[(i * 3 + questions.length) % COMPANIES.length];
    const qType = typesToUse[i % typesToUse.length];

    syntheticQuestionCounter += 1;
    const randomSuffix = Math.random().toString(36).substring(2, 8);
    const qId = `synth-${moduleId}-${difficulty}-${Date.now().toString(36)}-${randomSuffix}-${syntheticQuestionCounter}-${i + 1}`;

    if (qType === 'MCQ') {
      questions.push({
        id: qId,
        moduleId,
        moduleName: moduleTitle,
        concept: conceptObj.concept,
        subConcept: 'Applied Strategic Decision',
        difficulty,
        type: 'MCQ',
        scenario: `A high-growth ${industry} company named ${company} is expanding its core offering. The Product Manager notices that while user acquisition is up 40%, 30-day retention has dropped significantly. During stakeholder reviews, the team debates the optimal intervention strategy to solve this specific structural issue.`,
        question: `Based on product principles for ${conceptObj.concept}, which strategic intervention should the Product Manager prioritize first?`,
        options: [
          { id: 'A', text: `Run structured user cohort interviews and journey mapping to diagnose the exact step of value drop-off`, isCorrect: true },
          { id: 'B', text: `Immediately increase ad spend across social media to acquire twice as many top-of-funnel users to offset churn`, isCorrect: false },
          { id: 'C', text: `Rewrite the underlying software database schema without consulting user data or analytics`, isCorrect: false },
          { id: 'D', text: `Offer permanent 90% price discounts across the entire product catalog for all users`, isCorrect: false },
        ],
        explanation: `When retention drops, pouring more marketing spend into a leaky bucket (Option B) destroys capital. Diagnosing user friction through qualitative journey analysis and cohort retention curves (Option A) identifies the root cause of the churn.`,
        keyClue: conceptObj.clue,
        distractorBreakdown: {
          B: 'Incorrect. Acquiring more users into a leaky product accelerates cash burn without fixing retention.',
          C: 'Incorrect. Premature engineering rewrites without diagnostic data waste engineering capacity.',
          D: 'Incorrect. Destructive discounting damages brand equity and creates negative unit economics.',
        },
        takeawayPattern: conceptObj.pattern,
      });
    } else if (qType === 'MSQ') {
      questions.push({
        id: qId,
        moduleId,
        moduleName: moduleTitle,
        concept: conceptObj.concept,
        subConcept: 'Multi-Factor Strategic Framework',
        difficulty,
        type: 'MSQ',
        scenario: `The leadership team at ${company} (${industry}) is reviewing its quarterly roadmap. The PM is establishing rigorous governance criteria for feature prioritization and experimentation under the ${conceptObj.concept} framework.`,
        question: `Which of the following practices represent valid, sound applications of this framework? (Select all that apply)`,
        options: [
          { id: 'A', text: `Formulate a falsifiable test hypothesis with a single primary success metric before commencing work`, isCorrect: true },
          { id: 'B', text: `Segment telemetry data by user maturity and cohort rather than evaluating only aggregate averages`, isCorrect: true },
          { id: 'C', text: `Halt all tests after 48 hours whenever a preliminary positive spike is detected to declare victory`, isCorrect: false },
          { id: 'D', text: `Establish clear Non-Goals to prevent scope creep during engineering execution`, isCorrect: true },
        ],
        explanation: `Valid framework application requires pre-committing to hypotheses, segmenting data to reveal hidden variances, and defining non-goals. Stopping tests prematurely (Option C) is a classic p-hacking flaw that invalidates findings.`,
        keyClue: conceptObj.clue,
        distractorBreakdown: {
          C: 'Incorrect. Early stopping on small sample sizes leads to high false-positive rates.',
        },
        takeawayPattern: conceptObj.pattern,
      });
    } else {
      // NAT
      const sampleNum = ((i % 5) + 1) * 15;
      questions.push({
        id: qId,
        moduleId,
        moduleName: moduleTitle,
        concept: conceptObj.concept,
        subConcept: 'Applied Quantitative Metric',
        difficulty,
        type: 'NAT',
        scenario: `At ${company} (${industry}), the growth analytics dashboard tracks 10,000 monthly active users. A new onboarding flow conversion experiment converted exactly ${sampleNum * 10} users out of a target cohort of 1,000 users.`,
        question: `What is the cohort conversion rate expressed as a percentage? (Enter the numerical percentage without % symbol, e.g. ${sampleNum})`,
        correctNatAnswer: String(sampleNum),
        natTolerance: 0.5,
        natUnit: '%',
        explanation: `Conversion Rate = (Converted Users / Total Cohort Users) × 100 = (${sampleNum * 10} / 1,000) × 100 = ${sampleNum}%.`,
        keyClue: `Converted ${sampleNum * 10} out of 1,000 users.`,
        takeawayPattern: conceptObj.pattern,
      });
    }
  }

  return questions;
}

// Exam Evaluation Engine
export function evaluateUserAnswer(question: Question, answer: Partial<UserAnswer>): UserAnswer {
  let isCorrect = false;
  let marksAwarded = 0;

  if (question.type === 'MCQ') {
    const selected = answer.selectedOptionIds && answer.selectedOptionIds.length > 0 ? answer.selectedOptionIds[0] : null;
    if (!selected) {
      return {
        questionId: question.id,
        isAnswered: false,
        isMarkedForReview: !!answer.isMarkedForReview,
        isCorrect: false,
        marksAwarded: 0,
        timeSpentSeconds: answer.timeSpentSeconds || 0,
      };
    }

    const correctOption = question.options?.find((o) => o.isCorrect);
    isCorrect = correctOption?.id === selected;
    marksAwarded = isCorrect ? 4 : -1; // +4 for correct, -1 for incorrect

    return {
      questionId: question.id,
      selectedOptionIds: [selected],
      isAnswered: true,
      isSubmitted: answer.isSubmitted !== undefined ? answer.isSubmitted : true,
      isMarkedForReview: !!answer.isMarkedForReview,
      isCorrect,
      marksAwarded,
      evaluatedAt: Date.now(),
      timeSpentSeconds: answer.timeSpentSeconds || 0,
    };
  }

  if (question.type === 'MSQ') {
    const selected = answer.selectedOptionIds || [];
    if (selected.length === 0) {
      return {
        questionId: question.id,
        isAnswered: false,
        isSubmitted: false,
        isMarkedForReview: !!answer.isMarkedForReview,
        isCorrect: false,
        marksAwarded: 0,
        timeSpentSeconds: answer.timeSpentSeconds || 0,
      };
    }

    const correctIds = (question.options || []).filter((o) => o.isCorrect).map((o) => o.id).sort();
    const userSorted = [...selected].sort();

    // MSQ rule: +4 ONLY when complete correct set is selected and no wrong options, 0 otherwise
    const isExactMatch =
      correctIds.length === userSorted.length &&
      correctIds.every((val, index) => val === userSorted[index]);

    isCorrect = isExactMatch;
    marksAwarded = isCorrect ? 4 : 0;

    return {
      questionId: question.id,
      selectedOptionIds: selected,
      isAnswered: true,
      isSubmitted: answer.isSubmitted !== undefined ? answer.isSubmitted : true,
      isMarkedForReview: !!answer.isMarkedForReview,
      isCorrect,
      marksAwarded,
      evaluatedAt: Date.now(),
      timeSpentSeconds: answer.timeSpentSeconds || 0,
    };
  }

  if (question.type === 'NAT') {
    const rawVal = (answer.natAnswer || '').trim();
    if (!rawVal) {
      return {
        questionId: question.id,
        isAnswered: false,
        isSubmitted: false,
        isMarkedForReview: !!answer.isMarkedForReview,
        isCorrect: false,
        marksAwarded: 0,
        timeSpentSeconds: answer.timeSpentSeconds || 0,
      };
    }

    const expected = (question.correctNatAnswer || '').trim();
    const numExpected = parseFloat(expected);
    const numActual = parseFloat(rawVal);

    if (!isNaN(numExpected) && !isNaN(numActual)) {
      const tol = question.natTolerance !== undefined ? question.natTolerance : 0.05;
      isCorrect = Math.abs(numExpected - numActual) <= tol;
    } else {
      isCorrect = rawVal.toLowerCase() === expected.toLowerCase();
    }

    // NAT rule: +4 correct, 0 incorrect
    marksAwarded = isCorrect ? 4 : 0;

    return {
      questionId: question.id,
      natAnswer: rawVal,
      isAnswered: true,
      isSubmitted: answer.isSubmitted !== undefined ? answer.isSubmitted : true,
      isMarkedForReview: !!answer.isMarkedForReview,
      isCorrect,
      marksAwarded,
      evaluatedAt: Date.now(),
      timeSpentSeconds: answer.timeSpentSeconds || 0,
    };
  }

  return {
    questionId: question.id,
    isAnswered: false,
    isMarkedForReview: false,
    isCorrect: false,
    marksAwarded: 0,
    timeSpentSeconds: 0,
  };
}

export function finalizeTestSession(session: TestSession): TestSession {
  let totalScore = 0;
  let correctCount = 0;
  let wrongCount = 0;
  let unansweredCount = 0;

  let mcqScore = 0;
  let msqScore = 0;
  let natScore = 0;

  const conceptStats: { [concept: string]: { correct: number; total: number } } = {};

  const evaluatedAnswers: { [questionId: string]: UserAnswer } = {};

  session.questions.forEach((q) => {
    const rawAns = session.answers[q.id] || { questionId: q.id, isAnswered: false, isMarkedForReview: false, timeSpentSeconds: 0 };
    const evalAns = evaluateUserAnswer(q, rawAns);
    evaluatedAnswers[q.id] = evalAns;

    const marks = evalAns.marksAwarded || 0;
    totalScore += marks;

    if (q.type === 'MCQ') mcqScore += marks;
    if (q.type === 'MSQ') msqScore += marks;
    if (q.type === 'NAT') natScore += marks;

    if (!evalAns.isAnswered) {
      unansweredCount++;
    } else if (evalAns.isCorrect) {
      correctCount++;
    } else {
      wrongCount++;
    }

    const c = q.concept || 'General Strategy';
    if (!conceptStats[c]) {
      conceptStats[c] = { correct: 0, total: 0 };
    }
    conceptStats[c].total += 1;
    if (evalAns.isCorrect) {
      conceptStats[c].correct += 1;
    }
  });

  const maxScore = session.questions.length * 4;
  const percentage = Math.max(0, Math.round((totalScore / maxScore) * 1000) / 10);

  const conceptPerformance: { [concept: string]: { correct: number; total: number; percentage: number } } = {};
  const weakAreas: string[] = [];

  Object.entries(conceptStats).forEach(([concept, stat]) => {
    const pct = Math.round((stat.correct / stat.total) * 100);
    conceptPerformance[concept] = {
      correct: stat.correct,
      total: stat.total,
      percentage: pct,
    };
    if (pct < 65) {
      weakAreas.push(concept);
    }
  });

  return {
    ...session,
    endTime: Date.now(),
    status: 'completed',
    answers: evaluatedAnswers,
    totalScore,
    maxScore,
    percentage,
    correctCount,
    wrongCount,
    unansweredCount,
    mcqScore,
    msqScore,
    natScore,
    conceptPerformance,
    weakAreasIdentified: weakAreas,
  };
}
