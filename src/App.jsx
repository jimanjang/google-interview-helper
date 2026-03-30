import { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { BookMarked, Menu as MenuIcon } from 'lucide-react';
import Header from './components/Header';
import MainMenu from './components/MainMenu';
import StudyMode from './components/StudyMode';
import TestMode from './components/TestMode';
import Sidebar from './components/Sidebar';
import LevelUpOverlay from './components/LevelUpOverlay';
import { useGameStore } from './hooks/useGameStore';
import questionsData from './data/questions';

// Fisher-Yates shuffle
function shuffle(array) {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
}

export default function App() {
  const store = useGameStore();
  const {
    hp, xp, level, streak,
    mode, currentIndex,
    showLevelUp, sidebarOpen,
    setMode, setSidebarOpen,
    handleCorrect, handleWrong, goToNext,
    INITIAL_HP, XP_PER_LEVEL, completedIds,
    correctCounts, resetHP, setCurrentIndex
  } = store;

  // Shuffle questions whenever entering a mode or resetting
  const shuffledQuestions = useMemo(() => {
    if (mode === 'menu') return questionsData;
    return shuffle(questionsData);
  }, [mode]);

  const currentQuestion = useMemo(() => shuffledQuestions[currentIndex], [shuffledQuestions, currentIndex]);

  const handleSelectMode = (newMode) => {
    setCurrentIndex(0);
    setMode(newMode);
    if (hp <= 0) resetHP();
  };

  const handleBackToMenu = () => {
    setMode('menu');
    if (hp <= 0) resetHP();
  };

  return (
    <div className="min-h-screen bg-google-lightGray font-sans text-gray-900 selection:bg-google-blue/20">
      <Header
        mode={mode}
        hp={hp}
        xp={xp}
        level={level}
        streak={streak}
        INITIAL_HP={INITIAL_HP}
        XP_PER_LEVEL={XP_PER_LEVEL}
        completedCount={completedIds.size}
        totalQuestions={questionsData.length}
      />

      <main className="pb-24 pt-4">
        <AnimatePresence mode="wait">
          {mode === 'menu' && (
            <MainMenu
              key="menu"
              onSelectMode={handleSelectMode}
              stats={{
                level,
                totalCorrect: store.totalCorrect,
                totalWrong: store.totalWrong,
                bestStreak: store.bestStreak,
                completedCount: completedIds.size
              }}
            />
          )}

          {mode === 'study' && (
            <StudyMode
              key="study"
              question={currentQuestion}
              hp={hp}
              streak={streak}
              correctCount={correctCounts[currentQuestion?.id] || 0}
              onCorrect={handleCorrect}
              onWrong={handleWrong}
              onNext={goToNext}
              onBack={handleBackToMenu}
              isComplete={currentIndex >= shuffledQuestions.length}
            />
          )}

          {mode === 'test' && (
            <TestMode
              key="test"
              questions={shuffledQuestions}
              onBack={handleBackToMenu}
            />
          )}
        </AnimatePresence>
      </main>

      {/* Floating Action Buttons */}
      <div className="fixed bottom-6 right-6 flex flex-col gap-3 z-30">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => setSidebarOpen(true)}
          className="w-14 h-14 bg-white text-google-blue rounded-2xl shadow-google-lg flex items-center justify-center border border-gray-100 hover:bg-google-lightBlue transition-colors"
          title="Universal Skill Book"
        >
          <BookMarked className="w-6 h-6" />
        </motion.button>
      </div>

      <Sidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <LevelUpOverlay
        show={showLevelUp}
        level={level}
      />

      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none z-[-1] overflow-hidden opacity-[0.03]">
        <div className="absolute top-[10%] left-[5%] w-64 h-64 rounded-full bg-google-blue blur-3xl" />
        <div className="absolute bottom-[20%] right-[10%] w-96 h-96 rounded-full bg-google-red blur-3xl" />
        <div className="absolute top-[40%] right-[15%] w-48 h-48 rounded-full bg-google-yellow blur-3xl" />
        <div className="absolute bottom-[10%] left-[20%] w-80 h-80 rounded-full bg-google-green blur-3xl" />
      </div>
    </div>
  );
}
