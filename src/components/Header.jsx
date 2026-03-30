import { motion } from 'framer-motion';
import { Heart, Zap, Trophy, Flame } from 'lucide-react';

export default function Header({ mode, hp, xp, level, streak, INITIAL_HP, XP_PER_LEVEL, completedCount, totalQuestions }) {
  const xpInLevel = xp % XP_PER_LEVEL;
  const progress = (completedCount / totalQuestions) * 100;

  return (
    <motion.header
      initial={{ y: -60, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      className="sticky top-0 z-40 bg-white/90 backdrop-blur-xl border-b border-google-border"
    >
      {/* Progress bar */}
      <div className="h-1.5 bg-gray-100">
        <motion.div
          className="h-full rounded-r-full"
          style={{ background: 'linear-gradient(90deg, #4285F4, #34A853, #FBBC05, #EA4335)' }}
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>

      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-2">
          <div className="flex gap-0.5">
            <span className="w-2.5 h-2.5 rounded-full bg-google-blue"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-google-red"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-google-yellow"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-google-green"></span>
          </div>
          <h1 className="text-lg font-bold text-gray-800 hidden sm:block">CE Interview Master</h1>
        </div>

        {/* Stats */}
        <div className="flex items-center gap-3 sm:gap-5">
          {/* Streak */}
          {streak > 0 && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              className="flex items-center gap-1"
            >
              <Flame className={`w-5 h-5 text-orange-500 ${streak >= 3 ? 'fire-glow' : ''}`} />
              <span className="text-sm font-bold text-orange-500">{streak}</span>
            </motion.div>
          )}

          {/* HP - Hide in Study Mode */}
          {mode !== 'study' && (
            <div className="flex items-center gap-1">
              {Array.from({ length: INITIAL_HP }).map((_, i) => (
                <motion.div
                  key={i}
                  animate={i < hp ? { scale: [1, 1.2, 1] } : { scale: 1 }}
                  transition={{ duration: 0.3 }}
                >
                  <Heart
                    className={`w-5 h-5 transition-colors ${i < hp ? 'text-google-red fill-google-red' : 'text-gray-300'}`}
                  />
                </motion.div>
              ))}
            </div>
          )}

          {/* Level & XP */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-google-lightBlue px-2.5 py-1 rounded-full">
              <Trophy className="w-4 h-4 text-google-blue" />
              <span className="text-sm font-bold text-google-blue">Lv.{level}</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5">
              <Zap className="w-4 h-4 text-google-yellow" />
              <div className="w-20 h-2 bg-gray-200 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-google-yellow rounded-full"
                  animate={{ width: `${(xpInLevel / XP_PER_LEVEL) * 100}%` }}
                  transition={{ duration: 0.5 }}
                />
              </div>
              <span className="text-xs text-gray-500 font-medium">{xpInLevel}/{XP_PER_LEVEL}</span>
            </div>
          </div>

          {/* Progress */}
          <div className="hidden md:block text-xs text-gray-500 font-medium">
            {completedCount}/{totalQuestions}
          </div>
        </div>
      </div>
    </motion.header>
  );
}
