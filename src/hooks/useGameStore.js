import { useState, useCallback } from 'react';

const INITIAL_HP = 5;
const XP_PER_CORRECT = 25;
const XP_PER_LEVEL = 100;
const STREAK_BONUS_THRESHOLD = 3;

export function useGameStore() {
  const [hp, setHp] = useState(INITIAL_HP);
  const [xp, setXp] = useState(0);
  const [level, setLevel] = useState(1);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [totalCorrect, setTotalCorrect] = useState(0);
  const [totalWrong, setTotalWrong] = useState(0);
  const [totalAnswered, setTotalAnswered] = useState(0);
  const [completedIds, setCompletedIds] = useState(new Set());
  const [correctCounts, setCorrectCounts] = useState({}); // { id: count }
  const [showLevelUp, setShowLevelUp] = useState(false);
  const [mode, setMode] = useState('menu'); // menu, study, test
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [filterCategory, setFilterCategory] = useState('all');

  const handleCorrect = useCallback((questionId) => {
    const newStreak = streak + 1;
    const bonus = newStreak >= STREAK_BONUS_THRESHOLD ? 10 : 0;
    const gained = XP_PER_CORRECT + bonus;
    const newXp = xp + gained;
    const newLevel = Math.floor(newXp / XP_PER_LEVEL) + 1;

    setStreak(newStreak);
    if (newStreak > bestStreak) setBestStreak(newStreak);
    setXp(newXp);
    setTotalCorrect(prev => prev + 1);
    setTotalAnswered(prev => prev + 1);
    setCompletedIds(prev => new Set([...prev, questionId]));
    setCorrectCounts(prev => ({
      ...prev,
      [questionId]: (prev[questionId] || 0) + 1
    }));

    if (newLevel > level) {
      setLevel(newLevel);
      setShowLevelUp(true);
      setTimeout(() => setShowLevelUp(false), 2500);
    }
  }, [streak, bestStreak, xp, level]);

  const handleWrong = useCallback(() => {
    setStreak(0);
    setHp(prev => Math.max(0, prev - 1));
    setTotalWrong(prev => prev + 1);
    setTotalAnswered(prev => prev + 1);
  }, []);

  const resetHP = useCallback(() => {
    setHp(INITIAL_HP);
  }, []);

  const goToNext = useCallback(() => {
    setSelectedAnswer(null);
    setShowAnswer(false);
    setCurrentIndex(prev => prev + 1);
  }, []);

  const resetGame = useCallback(() => {
    setHp(INITIAL_HP);
    setXp(0);
    setLevel(1);
    setStreak(0);
    setTotalCorrect(0);
    setTotalWrong(0);
    setTotalAnswered(0);
    setCompletedIds(new Set());
    setCorrectCounts({});
    setCurrentIndex(0);
    setSelectedAnswer(null);
    setShowAnswer(false);
  }, []);

  return {
    hp, xp, level, streak, bestStreak,
    totalCorrect, totalWrong, totalAnswered, completedIds,
    correctCounts,
    showLevelUp, mode, currentIndex,
    selectedAnswer, showAnswer, sidebarOpen,
    filterCategory,
    setMode, setCurrentIndex, setSelectedAnswer,
    setShowAnswer, setSidebarOpen, setFilterCategory,
    handleCorrect, handleWrong, resetHP, goToNext, resetGame,
    INITIAL_HP, XP_PER_LEVEL,
  };
}
