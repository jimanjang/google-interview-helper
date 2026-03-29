import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, ChevronRight, AlertTriangle, CheckCircle2, XCircle } from 'lucide-react';
import { speak } from '../utils/speech';

// Helper to get random distractors
const COMMON_DISTRACTORS = [
  'solution', 'platform', 'infrastructure', 'automation', 'integrated', 
  'deployment', 'technical', 'environment', 'process', 'strategy',
  'impact', 'customer', 'success', 'cloud', 'scaling', 'provisioning'
];

function getOptions(correctWord, allKeyWords = []) {
  const distractors = COMMON_DISTRACTORS
    .filter(d => d.toLowerCase() !== correctWord.toLowerCase())
    .sort(() => 0.5 - Math.random())
    .slice(0, 3);
  
  return [correctWord, ...distractors].sort(() => 0.5 - Math.random());
}

export default function StudyMode({ question, hp, streak, correctCount, onCorrect, onWrong, onNext, onBack, isComplete }) {
  const [activeBlanks, setActiveBlanks] = useState([]);
  const [currentBlankIndex, setCurrentBlankIndex] = useState(0);
  const [answers, setAnswers] = useState({}); // { index: { word, isCorrect } }
  const [showFeedback, setShowFeedback] = useState(false);
  const [finalResult, setFinalResult] = useState(null); // 'correct' or 'wrong'

  useEffect(() => {
    if (!question) return;

    // Adaptive difficulty: 1 blank if < 3, 2 if < 5, 3 if >= 5
    let numBlanks = 1;
    if (correctCount >= 5) numBlanks = 3;
    else if (correctCount >= 3) numBlanks = 2;

    // Ensure we don't try to blank more words than we have keywords
    const availableKeyWords = question.keyWords || [];
    numBlanks = Math.min(numBlanks, availableKeyWords.length);

    // Pick random keywords to blank out
    const selected = [...availableKeyWords]
      .sort(() => 0.5 - Math.random())
      .slice(0, numBlanks);
    
    setActiveBlanks(selected);
    setCurrentBlankIndex(0);
    setAnswers({});
    setShowFeedback(false);
    setFinalResult(null);
  }, [question?.id, correctCount]);

  if (hp <= 0) {
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="max-w-xl mx-auto px-4 py-16 text-center"
      >
        <div className="bg-white rounded-3xl shadow-google-lg p-8">
          <AlertTriangle className="w-16 h-16 text-google-red mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-800 mb-2">HP가 소진되었습니다!</h2>
          <p className="text-gray-500 mb-6">잠시 쉬었다가 다시 도전하세요 💪</p>
          <button onClick={onBack} className="google-btn-blue">메인으로 돌아가기</button>
        </div>
      </motion.div>
    );
  }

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

  const currentBlankWord = activeBlanks[currentBlankIndex];
  const options = useMemo(() => {
    if (!currentBlankWord) return [];
    return getOptions(currentBlankWord);
  }, [currentBlankWord]);

  const handleSelect = (opt) => {
    if (finalResult) return;

    const isCorrect = opt.toLowerCase() === currentBlankWord.toLowerCase();
    
    setAnswers(prev => ({
      ...prev,
      [currentBlankIndex]: { word: opt, isCorrect }
    }));

    if (!isCorrect) {
      setFinalResult('wrong');
      setShowFeedback(true);
      onWrong();
      return;
    }

    // If correct, move to next blank or finish
    if (currentBlankIndex < activeBlanks.length - 1) {
      setCurrentBlankIndex(prev => prev + 1);
    } else {
      setFinalResult('correct');
      setShowFeedback(true);
      onCorrect(question.id);
    }
  };

  // Split text into parts based on all active blanks
  const renderText = () => {
    let text = question.full;
    const elements = [];
    
    // Create a regex that matches any of the active blanks
    const escapedBlanks = activeBlanks.map(b => b.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
    const regex = new RegExp(`(${escapedBlanks.join('|')})`, 'gi');
    
    const parts = text.split(regex);
    
    parts.forEach((part, i) => {
      const blankIndex = activeBlanks.findIndex(b => b.toLowerCase() === part.toLowerCase());
      
      if (blankIndex !== -1) {
        const answer = answers[blankIndex];
        const isActive = blankIndex === currentBlankIndex && !finalResult;

        elements.push(
          <motion.span
            key={i}
            className={`inline-block px-2 py-0.5 mx-1 rounded-lg font-bold min-w-[60px] text-center border-2 transition-all ${
              answer 
                ? answer.isCorrect 
                  ? 'bg-green-50 border-google-green text-google-green' 
                  : 'bg-red-50 border-google-red text-google-red'
                : isActive
                  ? 'bg-google-lightBlue border-google-blue text-google-blue animate-pulse'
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
      <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-gray-800 mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm font-medium">뒤로</span>
      </button>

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
              className={`w-2 h-2 rounded-full ${i <= currentBlankIndex ? 'bg-google-blue' : 'bg-gray-200'}`}
            />
          ))}
          <span className="text-[10px] text-gray-400 ml-1">Difficulty: {activeBlanks.length}</span>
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

        {showFeedback && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="mt-3 pt-3 border-t border-gray-200">
            <p className="text-sm text-gray-500">🇰🇷 {question.ko}</p>
            <button onClick={() => speak(question.full)} className="mt-2 flex items-center gap-1 text-xs text-google-blue hover:underline">
              <Volume2 className="w-3.5 h-3.5" /> 전체 답변 듣기
            </button>
          </motion.div>
        )}
      </div>

      {!finalResult && (
        <div className="grid grid-cols-2 gap-3 mb-6">
          {options.map((opt, i) => (
            <motion.button
              key={opt}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              onClick={() => handleSelect(opt)}
              className="option-card h-14 flex items-center justify-center text-sm sm:text-base font-medium"
            >
              {opt}
            </motion.button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {showFeedback && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
            <div className={`rounded-2xl p-4 text-center border ${finalResult === 'correct' ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
              <div className="flex justify-center mb-1">
                {finalResult === 'correct' ? <CheckCircle2 className="text-google-green" /> : <XCircle className="text-google-red" />}
              </div>
              <p className={`font-bold ${finalResult === 'correct' ? 'text-google-green' : 'text-google-red'}`}>
                {finalResult === 'correct' ? `참 잘했어요! ${streak >= 3 ? `🔥 ${streak} Combo!` : ''}` : '틀렸습니다. 다시 공부해보세요!'}
              </p>
            </div>
            <button onClick={onNext} className="w-full google-btn-blue flex items-center justify-center gap-2">
              다음 문제 <ChevronRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
