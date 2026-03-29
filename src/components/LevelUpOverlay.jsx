import { motion, AnimatePresence } from 'framer-motion';
import { Star } from 'lucide-react';

export default function LevelUpOverlay({ show, level }) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            exit={{ scale: 0, rotate: 180 }}
            transition={{ type: 'spring', damping: 12 }}
            className="bg-white rounded-3xl shadow-2xl p-10 text-center max-w-xs mx-4"
          >
            <motion.div
              animate={{ scale: [1, 1.3, 1], rotate: [0, 10, -10, 0] }}
              transition={{ duration: 0.6, repeat: 2 }}
            >
              <Star className="w-16 h-16 text-google-yellow fill-google-yellow mx-auto" />
            </motion.div>
            <h2 className="text-3xl font-black shimmer-text mt-4 mb-2">LEVEL UP!</h2>
            <p className="text-5xl font-black text-google-blue">{level}</p>
            <p className="text-sm text-gray-500 mt-2">계속 이 페이스를 유지하세요! 🚀</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
