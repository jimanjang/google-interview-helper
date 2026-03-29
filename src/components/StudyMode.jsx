import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, ChevronRight, AlertTriangle } from 'lucide-react';
import { speak } from '../utils/speech';

export default function StudyMode({ question, hp, streak, onCorrect, onWrong, onNext, onBack, isComplete }) {
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [showFeedback, setShowFeedback] = useState(false);

  useEffect(() => {
    setSelected(null);
    setIsCorrect(null);
    setShowFeedback(false);
  }, [question?.id]);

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

  // Create display text with blank
  const fullText = question.full;
  const blankWord = question.blank;
  const parts = fullText.split(new RegExp(`(${blankWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'i'));

  const handleSelect = (opt) => {
    if (selected !== null) return;
    setSelected(opt);
    const correct = opt === blankWord;
    setIsCorrect(correct);
    setShowFeedback(true);

    if (correct) {
      onCorrect(question.id);
    } else {
      onWrong();
    }
  };

  const handleNext = () => {
    onNext();
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -50 }}
      className="max-w-xl mx-auto px-4 py-6"
    >
      {/* Back button */}
      <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-gray-800 mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm font-medium">뒤로</span>
      </button>

      {/* Category badge */}
      <div className="flex items-center gap-2 mb-4">
        <span className="px-3 py-1 bg-google-lightBlue text-google-blue text-xs font-semibold rounded-full">
          {question.cat}
        </span>
        <span className="text-xs text-gray-400">#{question.id}</span>
      </div>

      {/* Question */}
      <div className="bg-white rounded-2xl shadow-google p-6 mb-6">
        <div className="flex items-start justify-between gap-3 mb-4">
          <h3 className="text-lg font-bold text-gray-800">💬 {question.q}</h3>
          <button
            onClick={() => speak(question.q)}
            className="p-2 rounded-full hover:bg-gray-100 transition-colors flex-shrink-0"
            title="Listen to question"
          >
            <Volume2 className="w-5 h-5 text-google-blue" />
          </button>
        </div>

        {/* Answer with blank */}
        <div className="text-base text-gray-700 leading-relaxed bg-gray-50 rounded-xl p-4">
          {parts.map((part, i) => {
            if (part.toLowerCase() === blankWord.toLowerCase()) {
              return (
                <motion.span
                  key={i}
                  className={`inline-block px-3 py-0.5 mx-1 rounded-lg font-bold min-w-[80px] text-center border-2 border-dashed ${
                    isCorrect === true
                      ? 'bg-green-100 border-google-green text-google-green'
                      : isCorrect === false
                      ? 'bg-red-100 border-google-red text-google-red'
                      : 'bg-google-lightBlue border-google-blue text-google-blue'
                  }`}
                  animate={isCorrect === true ? { scale: [1, 1.15, 1] } : isCorrect === false ? {} : {}}
                >
                  {selected !== null ? blankWord : '______'}
                </motion.span>
              );
            }
            return <span key={i}>{part}</span>;
          })}
        </div>

        {/* Korean translation */}
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-3 pt-3 border-t border-gray-200"
          >
            <p className="text-sm text-gray-500">🇰🇷 {question.ko}</p>
            <button
              onClick={() => speak(fullText)}
              className="mt-2 flex items-center gap-1 text-xs text-google-blue hover:underline"
            >
              <Volume2 className="w-3.5 h-3.5" /> 전체 답변 듣기
            </button>
          </motion.div>
        )}
      </div>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <AnimatePresence>
          {question.opts.map((opt, i) => (
            <motion.button
              key={opt}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              onClick={() => handleSelect(opt)}
              disabled={selected !== null}
              className={`option-card ${
                selected !== null
                  ? opt === blankWord
                    ? 'option-card-correct'
                    : opt === selected && opt !== blankWord
                    ? 'option-card-wrong'
                    : 'opacity-50'
                  : ''
              }`}
            >
              <span className="text-xs text-gray-400 mr-2">{i + 1}</span>
              {opt}
            </motion.button>
          ))}
        </AnimatePresence>
      </div>

      {/* Streak & Feedback */}
      <AnimatePresence>
        {showFeedback && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            {isCorrect ? (
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 text-center">
                <span className="text-2xl">🎯</span>
                <p className="text-google-green font-bold">
                  정답! {streak >= 3 && `🔥 ${streak} Combo!`}
                </p>
              </div>
            ) : (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-center">
                <span className="text-2xl">😢</span>
                <p className="text-google-red font-bold">
                  정답은 <span className="underline">{blankWord}</span> 입니다
                </p>
              </div>
            )}

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleNext}
              className="w-full google-btn-blue flex items-center justify-center gap-2"
            >
              다음 문제 <ChevronRight className="w-4 h-4" />
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
