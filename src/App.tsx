import React, { useState, useEffect } from 'react';
import { 
  CourseModule, 
  TestSession, 
  TestConfig, 
  QuizHistoryItem, 
  ConceptMastery, 
  UserSettings 
} from './types';
import { 
  getModules, 
  getQuizHistory, 
  getConceptMastery, 
  getUserSettings, 
  saveUserSettings, 
  saveActiveSession, 
  getActiveSession, 
  clearActiveSession, 
  saveQuizHistoryItem, 
  clearQuizHistory, 
  updateConceptMasteryFromSession, 
  updateModuleStats,
  resetToDefaultData
} from './services/storage';
import { generateQuestionsForTest } from './services/examEngine';
import { Header, NavTab } from './components/Header';
import { HomePage } from './components/HomePage';
import { MockTestsPage } from './components/MockTestsPage';
import { MyModulesPage } from './components/MyModulesPage';
import { WeakAreasPage } from './components/WeakAreasPage';
import { QuizHistoryPage } from './components/QuizHistoryPage';
import { UploadModulePage } from './components/UploadModulePage';
import { TestConfigModal } from './components/TestConfigModal';
import { ExamScreen } from './components/ExamScreen';
import { ResultScreen } from './components/ResultScreen';
import { ReviewScreen } from './components/ReviewScreen';
import { SettingsModal } from './components/SettingsModal';

export default function App() {
  // Navigation & View States
  const [currentTab, setCurrentTab] = useState<NavTab>('home');
  const [modules, setModules] = useState<CourseModule[]>([]);
  const [history, setHistory] = useState<QuizHistoryItem[]>([]);
  const [masteryList, setMasteryList] = useState<ConceptMastery[]>([]);
  const [settings, setSettings] = useState<UserSettings>(getUserSettings());

  // Active Test States
  const [activeSession, setActiveSession] = useState<TestSession | null>(null);
  const [completedSession, setCompletedSession] = useState<TestSession | null>(null);
  const [reviewingSession, setReviewingSession] = useState<TestSession | null>(null);

  // Modals
  const [isConfigModalOpen, setIsConfigModalOpen] = useState<boolean>(false);
  const [configTargetModuleId, setConfigTargetModuleId] = useState<string | undefined>(undefined);
  const [configFocusConcept, setConfigFocusConcept] = useState<string | undefined>(undefined);
  const [isSettingsModalOpen, setIsSettingsModalOpen] = useState<boolean>(false);

  // Load data on mount
  useEffect(() => {
    refreshData();
    // Check if there was an active session
    const savedSession = getActiveSession();
    if (savedSession && savedSession.status === 'in_progress') {
      setActiveSession(savedSession);
    }
  }, []);

  const refreshData = () => {
    setModules(getModules());
    setHistory(getQuizHistory());
    setMasteryList(getConceptMastery());
    setSettings(getUserSettings());
  };

  // Launch test configuration modal
  const handleOpenTestConfig = (moduleId?: string, focusConcept?: string) => {
    setConfigTargetModuleId(moduleId);
    setConfigFocusConcept(focusConcept);
    setIsConfigModalOpen(true);
  };

  // Start exam from configuration
  const handleStartTestFromConfig = (config: TestConfig) => {
    setIsConfigModalOpen(false);

    // Generate questions
    const testQuestions = generateQuestionsForTest(config);

    const newSession: TestSession = {
      id: `session-${Date.now()}`,
      config,
      questions: testQuestions,
      currentQuestionIndex: 0,
      answers: {},
      startTime: Date.now(),
      status: 'in_progress',
    };

    saveActiveSession(newSession);
    setActiveSession(newSession);
    setCompletedSession(null);
    setReviewingSession(null);
  };

  // Handle active session update
  const handleUpdateSession = (updatedSession: TestSession) => {
    setActiveSession(updatedSession);
    saveActiveSession(updatedSession);
  };

  // Finalize test
  const handleCompleteTest = (finalSession: TestSession) => {
    clearActiveSession();
    setActiveSession(null);
    setCompletedSession(finalSession);
    setReviewingSession(null);

    // Save to Quiz History
    const historyItem: QuizHistoryItem = {
      id: finalSession.id,
      date: finalSession.endTime || Date.now(),
      moduleId: finalSession.config.moduleId,
      moduleTitle: finalSession.config.moduleTitle,
      difficulty: finalSession.config.difficulty,
      mode: finalSession.config.mode,
      questionCount: finalSession.questions.length,
      totalScore: finalSession.totalScore || 0,
      maxScore: finalSession.maxScore || finalSession.questions.length * 4,
      percentage: finalSession.percentage || 0,
      correctCount: finalSession.correctCount || 0,
      wrongCount: finalSession.wrongCount || 0,
      unansweredCount: finalSession.unansweredCount || 0,
      weakConcepts: finalSession.weakAreasIdentified || [],
      sessionSnapshot: finalSession,
    };
    saveQuizHistoryItem(historyItem);

    // Update Concept Mastery
    updateConceptMasteryFromSession(finalSession);

    // Update Module Stats
    updateModuleStats(
      finalSession.config.moduleId,
      finalSession.percentage || 0,
      finalSession.weakAreasIdentified || []
    );

    refreshData();
  };

  // Exit test early
  const handleExitTest = () => {
    clearActiveSession();
    setActiveSession(null);
    refreshData();
  };

  // Review from Result Screen
  const handleReviewAnswers = () => {
    if (completedSession) {
      setReviewingSession(completedSession);
    }
  };

  // Review past test from History
  const handleReviewHistoryItem = (item: QuizHistoryItem) => {
    if (item.sessionSnapshot) {
      setReviewingSession(item.sessionSnapshot);
    }
  };

  // Retake test
  const handleRetakeTest = () => {
    if (completedSession) {
      handleStartTestFromConfig(completedSession.config);
    }
  };

  // Practice weak areas
  const handlePracticeWeakAreas = (weakConcepts: string[]) => {
    if (weakConcepts.length > 0) {
      handleOpenTestConfig(undefined, weakConcepts[0]);
    } else {
      handleOpenTestConfig();
    }
  };

  // Module created from Upload
  const handleModuleCreated = (newModule: CourseModule) => {
    refreshData();
    setCurrentTab('my-modules');
    handleOpenTestConfig(newModule.id);
  };

  // Settings update
  const handleUpdateSettings = (newSettings: UserSettings) => {
    setSettings(newSettings);
    saveUserSettings(newSettings);
  };

  // Reset demo data
  const handleResetData = () => {
    resetToDefaultData();
    setActiveSession(null);
    setCompletedSession(null);
    setReviewingSession(null);
    setCurrentTab('home');
    refreshData();
  };

  return (
    <div className="min-h-screen bg-slate-100/50 text-slate-900 font-sans flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Desktop Navigation */}
      <Header
        currentTab={currentTab}
        onSelectTab={(tab) => {
          // If in active test, confirm before leaving
          if (activeSession) {
            if (!window.confirm('You have an active mock test in progress. Do you want to leave the test screen? Your progress is saved.')) {
              return;
            }
          }
          setActiveSession(null);
          setCompletedSession(null);
          setReviewingSession(null);
          setCurrentTab(tab);
        }}
        onOpenSettings={() => setIsSettingsModalOpen(true)}
        onOpenUpload={() => {
          setActiveSession(null);
          setCompletedSession(null);
          setReviewingSession(null);
          setCurrentTab('upload');
        }}
      />

      {/* Main Workspace Area */}
      <div className="flex-1">
        {/* VIEW 1: Active Examination Screen */}
        {activeSession ? (
          <ExamScreen
            session={activeSession}
            onUpdateSession={handleUpdateSession}
            onCompleteTest={handleCompleteTest}
            onExitTest={handleExitTest}
            soundEnabled={settings.soundEnabled}
          />
        ) : reviewingSession ? (
          /* VIEW 2: Detailed Question Review Screen */
          <ReviewScreen
            session={reviewingSession}
            onBackToScorecard={() => {
              if (completedSession) {
                setReviewingSession(null);
              } else {
                setReviewingSession(null);
                setCurrentTab('quiz-history');
              }
            }}
          />
        ) : completedSession ? (
          /* VIEW 3: Scorecard & Result Analysis Screen */
          <ResultScreen
            session={completedSession}
            onReviewAnswers={handleReviewAnswers}
            onPracticeWeakAreas={handlePracticeWeakAreas}
            onRetakeTest={handleRetakeTest}
            onBackToMockTests={() => {
              setCompletedSession(null);
              setCurrentTab('mock-tests');
            }}
          />
        ) : (
          /* VIEW 4: Main Navigation Pages */
          <>
            {currentTab === 'home' && (
              <HomePage
                modules={modules}
                onStartModuleTest={(moduleId) => handleOpenTestConfig(moduleId)}
                onOpenUpload={() => setCurrentTab('upload')}
                onOpenMockTests={() => setCurrentTab('mock-tests')}
                onOpenWeakAreas={() => setCurrentTab('weak-areas')}
              />
            )}

            {currentTab === 'mock-tests' && (
              <MockTestsPage
                modules={modules}
                onStartTest={(moduleId) => handleOpenTestConfig(moduleId)}
                onOpenUpload={() => setCurrentTab('upload')}
              />
            )}

            {currentTab === 'my-modules' && (
              <MyModulesPage
                modules={modules}
                onStartTest={(moduleId) => handleOpenTestConfig(moduleId)}
                onPracticeWeakAreas={handlePracticeWeakAreas}
                onOpenUpload={() => setCurrentTab('upload')}
              />
            )}

            {currentTab === 'weak-areas' && (
              <WeakAreasPage
                masteryList={masteryList}
                onPracticeConcept={(concept) => handleOpenTestConfig(undefined, concept)}
                onPracticeAllWeak={(concepts) => handlePracticeWeakAreas(concepts)}
              />
            )}

            {currentTab === 'quiz-history' && (
              <QuizHistoryPage
                history={history}
                onReviewTest={handleReviewHistoryItem}
                onClearHistory={() => {
                  clearQuizHistory();
                  refreshData();
                }}
                onStartNewTest={() => setCurrentTab('mock-tests')}
              />
            )}

            {currentTab === 'upload' && (
              <UploadModulePage
                onModuleCreated={handleModuleCreated}
                onCancel={() => setCurrentTab('home')}
              />
            )}
          </>
        )}
      </div>

      {/* Test Configuration Modal */}
      {isConfigModalOpen && (
        <TestConfigModal
          modules={modules}
          initialModuleId={configTargetModuleId}
          focusConcept={configFocusConcept}
          onClose={() => setIsConfigModalOpen(false)}
          onStartTest={handleStartTestFromConfig}
        />
      )}

      {/* Settings Modal */}
      {isSettingsModalOpen && (
        <SettingsModal
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onResetData={handleResetData}
          onClose={() => setIsSettingsModalOpen(false)}
        />
      )}
    </div>
  );
}
