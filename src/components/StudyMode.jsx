import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, ChevronRight, CheckCircle2, XCircle, Info, Star } from 'lucide-react';
import { speak } from '../utils/speech';

// Helper to get random distractors
const COMMON_DISTRACTORS = [
  'solution', 'platform', 'infrastructure', 'automation', 'integrated', 
  'deployment', 'technical', 'environment', 'process', 'strategy',
  'impact', 'customer', 'success', 'cloud', 'scaling', 'provisioning',
  'growth', 'innovation', 'efficiency', 'security', 'governance', 
  'migration', 'execution', 'architecture', 'expert', 'support'
];

function getOptions(correctWord, sentenceWords = []) {
  // Try to find distractors from the same sentence first (challenging!)
  const otherWordsInSentence = sentenceWords
    .filter(w => w.length > 3 && w.toLowerCase() !== correctWord.toLowerCase())
    .map(w => w.replace(/[.,!?;:]/g, ''));
  
  const potentialDistractors = [...new Set([...otherWordsInSentence, ...COMMON_DISTRACTORS])]
    .filter(d => d.toLowerCase() !== correctWord.toLowerCase())
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);
  
  return [correctWord, ...potentialDistractors].sort(() => 0.5 - Math.random());
}

// Logic for progressive blanking selection
function selectBlanks(fullText, keyWords, correctCount) {
  // Correct counts map to levels:
  // 0-1: Level 1 (Keywords only)
  // 2: Level 2 (Keywords + 2 more)
  // 3: Level 3 (Keywords + 50%)
  // 4+: Level 4 (100% - All non-tiny words)
  
  const words = fullText.split(/\s+/).map(w => w.replace(/[.,!?;:]/g, ''));
  let candidates = [...keyWords];
  
  if (correctCount >= 2) {
    const nonKeywords = words.filter(w => w.length > 3 && !keyWords.some(k => k.toLowerCase() === w.toLowerCase()));
    const moreBlanks = nonKeywords.sort(() => 0.5 - Math.random()).slice(0, 2);
    candidates = [...candidates, ...moreBlanks];
  }

  if (correctCount >= 3) {
    const moreWords = words.filter(w => w.length > 2 && !candidates.some(c => c.toLowerCase() === w.toLowerCase()));
    // Take 50% more from remaining
    const extraQty = Math.floor(moreWords.length * 0.5);
    const extraBlanks = moreWords.sort(() => 0.5 - Math.random()).slice(0, extraQty);
    candidates = [...candidates, ...extraBlanks];
  }

  if (correctCount >= 4) {
    // 100% Blank (Everything longer than 1 char)
    candidates = words.filter(w => w.length > 1);
  }

  return [...new Set(candidates)];
}

export default function StudyMode({ question, streak, correctCount, onCorrect, onNext, onBack, isComplete }) {
  const [activeBlanks, setActiveBlanks] = useState([]);
  const [currentBlankIndex, setCurrentBlankIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { index: { word, isCorrect } }
  const [showFeedback, setShowFeedback] = useState(false);
  const [isWrongAttempt, setIsWrongAttempt] = useState(false);

  // New level display logic
  const level = Math.min(4, Math.floor(correctCount / 1) + 1); // Simple progression
  
  useEffect(() => {
    if (!question) return;

    // Use mastery levels (correctCount) for progressive blanking
    const selectedBlanks = selectBlanks(question.full, question.keyWords || [], correctCount);
    setActiveBlanks(selectedBlanks);
  }, [question?.id, correctCount]);

  // Separate effect for state reset - only when the question actually changes
  useEffect(() => {
    if (!question) return;
    
    // Reset state for new question
    setCurrentBlankIndex(0);
    setAnswers({});
    setShowFeedback(false);
    setIsWrongAttempt(false);
  }, [question?.id]);

  const currentBlankWord = activeBlanks[currentBlankIndex];
  const options = useMemo(() => {
    if (!currentBlankWord) return [];
    // Provide sentence words for Level 4 to make it easier to find the context
    const sentenceWords = question.full.split(/\s+/);
    return getOptions(currentBlankWord, sentenceWords);
  }, [currentBlankWord, question?.id]);

  if (isComplete || !question) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto px-4 py-16 text-center"
      >
        <div className="bg-white rounded-3xl shadow-google-lg p-8">
          <div className="text-6xl mb-4">🎉</div>
          <h2 className="text-2xl font-bold shimmer-text mb-2">모든 문제를 완료했습니다!</h2>
          <p className="text-gray-500 mb-6">대단해요! 면접 준비가 잘 되었네요.</p>
          <button onClick={onBack} className="google-btn-blue">메인으로 돌아가기</button>
        </div>
      </motion.div>
    );
  }

  const handleSelect = (opt) => {
    if (showFeedback) return;

    const isCorrect = opt.toLowerCase() === currentBlankWord.toLowerCase().replace(/[.,!?;:]/g, '');
    
    if (!isCorrect) {
      setIsWrongAttempt(true);
      setTimeout(() => setIsWrongAttempt(false), 1000);
      return;
    }

    setAnswers(prev => ({
      ...prev,
      [currentBlankIndex]: { word: opt, isCorrect: true }
    }));
    setIsWrongAttempt(false);

    if (currentBlankIndex < activeBlanks.length - 1) {
      setCurrentBlankIndex(prev => prev + 1);
    } else {
      setShowFeedback(true);
      onCorrect(question.id);
    }
  };

  const renderText = () => {
    let text = question.full;
    const elements = [];
    
    // Sort blanks by length (longer first) to avoid partial matching errors
    const sortedBlanks = [...activeBlanks].sort((a, b) => b.length - a.length);
    const escapedBlanks = sortedBlanks.map(b => b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escapedBlanks.join('|')})`, 'gi');
    
    const parts = text.split(regex);
    
    parts.forEach((part, i) => {
      // Find which blank it is (the index in our actual sequential list)
      const blankIndex = activeBlanks.findIndex(b => b.toLowerCase() === part.toLowerCase());
      
      if (blankIndex !== -1) {
        const answer = answers[blankIndex];
        const isCurrentlyTarget = blankIndex === currentBlankIndex && !showFeedback;

        elements.push(
          <motion.span
            key={i}
            animate={isCurrentlyTarget && isWrongAttempt ? { x: [-2, 2, -2, 2, 0] } : {}}
            className={`inline-block px-2 py-0.5 mx-1 rounded-lg font-bold min-w-[60px] text-center border-2 transition-all ${
              answer 
                ? 'bg-green-50 border-google-green text-google-green' 
                : isCurrentlyTarget
                  ? isWrongAttempt
                    ? 'bg-red-50 border-google-red text-google-red'
                    : 'bg-google-lightBlue border-google-blue text-google-blue animate-pulse'
                  : 'bg-gray-100 border-gray-300 text-transparent'
            }`}
          >
            {answer ? answer.word : '______'}
          </motion.span>
        );
      } else {
        elements.push(<span key={i}>{part}</span>);
      }
    });

    return elements;
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="max-w-xl mx-auto px-4 py-6"
    >
      <div className="flex items-center justify-between mb-4">
        <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-gray-800 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span className="text-sm font-medium">뒤로</span>
        </button>
        <div className="flex items-center gap-2 bg-google-yellow/10 px-3 py-1 rounded-full">
          <Star className={`w-4 h-4 ${correctCount >= 4 ? 'text-google-red fill-google-red' : 'text-google-yellow fill-google-yellow'}`} />
          <span className="text-xs font-bold text-google-yellow-dark">Mastery Level {Math.min(4, level)}/4</span>
        </div>
      </div>

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-google-lightBlue text-google-blue text-xs font-semibold rounded-full">
            {question.cat}
          </span>
          <span className="text-xs text-gray-400">#{question.id}</span>
        </div>
        <div className="flex items-center gap-1">
          {activeBlanks.map((_, i) => (
            <div 
              key={i} 
              className={`w-1.5 h-1.5 rounded-full ${i <= currentBlankIndex ? 'bg-google-blue' : 'bg-gray-200'}`}
            />
          ))}
          <span className="text-[10px] text-gray-400 ml-1">{activeBlanks.length} Blanks</span>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-google p-6 mb-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-gray-800">💬 {question.q}</h3>
          <button onClick={() => speak(question.q)} className="p-2 rounded-full hover:bg-gray-100 flex-shrink-0">
            <Volume2 className="w-5 h-5 text-google-blue" />
          </button>
        </div>

        <div className="text-base text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-4 mb-4">
          {renderText()}
        </div>

        <div className="mt-3 pt-3 border-t border-gray-100 flex items-center gap-2">
          <Info className="w-4 h-4 text-google-blue" />
          <p className="text-sm text-gray-500">🇰🇷 {question.ko}</p>
        </div>
      </div>

      {!showFeedback && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {options.map((opt, i) => (
            <motion.button
              key={opt + i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleSelect(opt)}
              className={`option-card h-14 flex items-center justify-center text-sm sm:text-base font-medium transition-colors ${
                isWrongAttempt ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              {opt}
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showFeedback && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className={`rounded-2xl p-4 text-center border bg-green-50 border-green-200`}>
              <div className="flex justify-center mb-1">
                <CheckCircle2 className="text-google-green" />
              </div>
              <p className={`font-bold text-google-green`}>
                {level >= 4 ? '🔥 전설적인 암기 수준!' : '완벽합니다! 암기 완료.'} {streak >= 3 ? `🔥 ${streak} Combo!` : ''}
              </p>
              <button 
                onClick={() => speak(question.full)} 
                className="mt-2 flex items-center gap-1 text-xs text-google-blue hover:underline mx-auto"
              >
                <Volume2 className="w-3.5 h-3.5" /> 전체 답변 듣기
              </button>
            </div>
            <button 
              onClick={onNext} 
              className="w-full google-btn-blue flex items-center justify-center gap-2"
            >
              {level >= 4 ? '완전 정복! 다음으로' : '다음 문제'} <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
