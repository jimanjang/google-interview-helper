import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, ArrowLeft, Eye, ChevronRight, ChevronLeft, Mic, MicOff, CheckCircle2, XCircle } from 'lucide-react';
import { speak } from '../utils/speech';

// Helper for result similarity
function calculateSimilarity(str1, str2) {
  const s1 = str1.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
  const s2 = str2.toLowerCase().replace(/[^\w\s]/g, '').split(/\s+/);
  
  const matches = s1.filter(word => s2.includes(word));
  return matches.length / Math.max(s1.length, s2.length);
}

export default function TestMode({ questions, onBack }) {
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [accuracy, setAccuracy] = useState(null);
  
  const recognitionRef = useRef(null);
  const question = questions[index];

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.lang = 'en-US';

      recognition.onresult = (event) => {
        const result = event.results[0][0].transcript;
        setTranscript(result);
        const sim = calculateSimilarity(result, question.full);
        setAccuracy(sim);
        setRevealed(true);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognition.onerror = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, [question?.full]);

  useEffect(() => {
    setRevealed(false);
    setTranscript('');
    setAccuracy(null);
  }, [index]);

  if (!question) return null;

  const startRecording = () => {
    if (isRecording) {
      recognitionRef.current?.stop();
    } else {
      setTranscript('');
      setAccuracy(null);
      setIsRecording(true);
      recognitionRef.current?.start();
    }
  };

  const handleReveal = () => setRevealed(true);
  const handleNext = () => {
    setRevealed(false);
    setIndex(prev => Math.min(prev + 1, questions.length - 1));
  };
  const handlePrev = () => {
    setRevealed(false);
    setIndex(prev => Math.max(prev - 1, 0));
  };

  const isPass = accuracy >= 0.7;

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

      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-google-blue/10 text-google-blue text-xs font-semibold rounded-full">
            🎤 Test Mode
          </span>
          {accuracy !== null && (
            <motion.span
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className={`px-3 py-1 text-xs font-bold rounded-full ${isPass ? 'bg-green-100 text-google-green' : 'bg-red-100 text-google-red'}`}
            >
              Accuracy: {Math.round(accuracy * 100)}% {isPass ? '✅' : '❌'}
            </motion.span>
          )}
        </div>
        <span className="text-sm text-gray-400 font-medium">{index + 1} / {questions.length}</span>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={question.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="bg-white rounded-2xl shadow-google-lg overflow-hidden mb-6"
        >
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-2 mb-3">
              <span className="text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">{question.cat}</span>
              <span className="text-xs text-gray-400">#{question.id}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-xl font-bold text-gray-800">🗣️ {question.q}</h3>
              <button onClick={() => speak(question.q)} className="p-2 rounded-full hover:bg-blue-50 transition-colors flex-shrink-0">
                <Volume2 className="w-5 h-5 text-google-blue" />
              </button>
            </div>
            
            {/* Recording Feedback */}
            {isRecording && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="mt-4 flex items-center gap-3 text-google-blue"
              >
                <div className="flex gap-1 items-end h-4">
                  {[1, 2, 3, 4, 3, 2, 1].map((h, i) => (
                    <motion.div
                      key={i}
                      animate={{ height: [4, h * 4, 4] }}
                      transition={{ duration: 0.5, repeat: Infinity, delay: i * 0.1 }}
                      className="w-1 bg-google-blue rounded-full"
                    />
                  ))}
                </div>
                <span className="text-sm font-medium animate-pulse">발표 중... 들어주세요!</span>
              </motion.div>
            )}

            {transcript && (
              <div className="mt-4 p-4 bg-blue-50 rounded-xl border border-blue-100">
                <p className="text-xs text-google-blue font-bold mb-1 uppercase tracking-wider">Your Speech</p>
                <p className="text-base text-gray-800 italic">"{transcript}"</p>
              </div>
            )}
          </div>

          <AnimatePresence>
            {revealed && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-gray-50 p-6"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <p className="text-xs text-google-green font-semibold mb-2 uppercase tracking-wider">✅ Model Answer</p>
                    <p className="text-base text-gray-800 leading-relaxed font-medium">{question.full}</p>
                  </div>
                  <button onClick={() => speak(question.full)} className="p-2 rounded-full hover:bg-green-100 flex-shrink-0">
                    <Volume2 className="w-5 h-5 text-google-green" />
                  </button>
                </div>
                
                <div className="mt-4 pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-500">🇰🇷 {question.ko}</p>
                </div>

                <div className="mt-4 flex items-center gap-2 flex-wrap">
                  <span className="text-xs text-gray-400 font-medium">Keywords:</span>
                  {question.keyWords?.map(kw => (
                    <span key={kw} className="px-2.5 py-1 bg-google-lightBlue text-google-blue text-[10px] font-bold rounded-full uppercase">
                      {kw}
                    </span>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </AnimatePresence>

      <div className="space-y-3">
        <div className="flex gap-3">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={startRecording}
            className={`flex-1 h-14 rounded-2xl flex items-center justify-center gap-2 font-bold shadow-google transition-all ${
              isRecording 
                ? 'bg-google-red text-white' 
                : 'bg-white text-google-blue border-2 border-google-blue hover:bg-google-blue/5'
            }`}
          >
            {isRecording ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
            {isRecording ? '그만 말하기' : '말해서 답변하기'}
          </motion.button>

          {!revealed && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={handleReveal}
              className="flex-1 h-14 bg-google-green text-white rounded-2xl flex items-center justify-center gap-2 font-bold shadow-google"
            >
              <Eye className="w-5 h-5" /> 정답 확인
            </motion.button>
          )}
        </div>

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
