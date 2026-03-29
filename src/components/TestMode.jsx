import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, Eye, ChevronRight, ChevronLeft } from 'lucide-react';
import { speak } from '../utils/speech';

export default function TestMode({ questions, onBack }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const question = questions[index];

  if (!question) return null;

  const handleReveal = () => setRevealed(true);
  const handleNext = () => {
    setRevealed(false);
    setIndex(prev => Math.min(prev + 1, questions.length - 1));
  };
  const handlePrev = () => {
    setRevealed(false);
    setIndex(prev => Math.max(prev - 1, 0));
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 50 }}
      animate={{ opacity: 1, x: 0 }}
      className="max-w-xl mx-auto px-4 py-6"
    >
      <button onClick={onBack} className="flex items-center gap-1 text-gray-500 hover:text-gray-800 mb-4 transition-colors">
        <ArrowLeft className="w-4 h-4" />
        <span className="text-sm font-medium">뒤로</span>
      </button>

      {/* Progress */}
      <div className="flex items-center justify-between mb-4">
        <span className="px-3 py-1 bg-green-50 text-google-green text-xs font-semibold rounded-full">
          🎤 Test Mode
        </span>
        <span className="text-sm text-gray-400 font-medium">{index + 1} / {questions.length}</span>
      </div>

      {/* Question Card */}
      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-white rounded-2xl shadow-google-lg overflow-hidden mb-6"
        >
          {/* Question */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{question.cat}</span>
              <span className="text-xs text-gray-400">#{question.id}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-bold text-gray-800">🗣️ {question.q}</h3>
              <button
                onClick={() => speak(question.q)}
                className="p-2 rounded-full hover:bg-blue-50 transition-colors flex-shrink-0"
              >
                <Volume2 className="w-5 h-5 text-google-blue" />
              </button>
            </div>
            <p className="mt-3 text-sm text-gray-400 italic">
              소리 내어 영어로 답변해 보세요! 준비되면 아래 버튼을 눌러 정답을 확인하세요.
            </p>
          </div>

          {/* Answer (revealed) */}
          <AnimatePresence>
            {revealed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-gray-50"
              >
                <div className="p-6">
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <div>
                      <p className="text-xs text-google-green font-semibold mb-2">✅ Model Answer</p>
                      <p className="text-base text-gray-800 leading-relaxed font-medium">{question.full}</p>
                    </div>
                    <button
                      onClick={() => speak(question.full)}
                      className="p-2 rounded-full hover:bg-green-100 transition-colors flex-shrink-0"
                    >
                      <Volume2 className="w-5 h-5 text-google-green" />
                    </button>
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <p className="text-sm text-gray-500">🇰🇷 {question.ko}</p>
                  </div>

                  {/* Key Word */}
                  <div className="mt-4 flex items-center gap-2 flex-wrap">
                    <span className="text-xs text-gray-400 font-medium">Key Word:</span>
                    <span className="px-2.5 py-1 bg-google-lightBlue text-google-blue text-xs font-bold rounded-full">
                      {question.blank}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      {/* Actions */}
      <div className="space-y-3">
        {!revealed && (
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleReveal}
            className="w-full google-btn bg-google-green hover:bg-green-600 flex items-center justify-center gap-2"
          >
            <Eye className="w-5 h-5" /> 정답 확인
          </motion.button>
        )}

        <div className="flex gap-3">
          <button
            onClick={handlePrev}
            disabled={index === 0}
            className="flex-1 google-btn-outline flex items-center justify-center gap-1 disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" /> 이전
          </button>
          <button
            onClick={handleNext}
            disabled={index === questions.length - 1}
            className="flex-1 google-btn-blue flex items-center justify-center gap-1 disabled:opacity-40"
          >
            다음 <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </motion.div>
  );
}
