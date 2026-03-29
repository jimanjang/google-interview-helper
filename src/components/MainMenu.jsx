import { motion } from 'framer-motion';
import { BookOpen, Mic, Trophy, Flame, Target, ChevronRight, AlertTriangle } from 'lucide-react';

export default function MainMenu({ onSelectMode, stats }) {
  const { level, totalCorrect, totalWrong, bestStreak, completedCount } = stats;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -30 }}
      className="max-w-2xl mx-auto px-4 py-8"
    >
      {/* Hero */}
      <div className="text-center mb-10">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', delay: 0.2 }}
          className="inline-flex items-center gap-1 mb-4"
        >
          <span className="text-4xl font-black text-google-blue">G</span>
          <span className="text-4xl font-black text-google-red">o</span>
          <span className="text-4xl font-black text-google-yellow">o</span>
          <span className="text-4xl font-black text-google-blue">g</span>
          <span className="text-4xl font-black text-google-green">l</span>
          <span className="text-4xl font-black text-google-red">e</span>
        </motion.div>
        <h2 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-2">
          CE Interview Master
        </h2>
        <p className="text-gray-500 text-sm sm:text-base">
          Customer Engineer 면접을 완벽하게 준비하세요
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mb-8">
        {[
          { icon: Trophy, label: 'Level', value: level, color: 'text-google-blue', bg: 'bg-blue-50' },
          { icon: Target, label: 'Completed', value: completedCount, color: 'text-google-green', bg: 'bg-green-50' },
          { icon: Flame, label: 'Best Streak', value: bestStreak, color: 'text-orange-500', bg: 'bg-orange-50' },
          { icon: BookOpen, label: 'Correct', value: totalCorrect, color: 'text-google-yellow', bg: 'bg-yellow-50' },
          { icon: AlertTriangle, label: 'Wrong', value: totalWrong, color: 'text-google-red', bg: 'bg-red-50' },
        ].map((stat, i) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 + i * 0.1 }}
            className={`${stat.bg} rounded-2xl p-4 text-center`}
          >
            <stat.icon className={`w-6 h-6 ${stat.color} mx-auto mb-1`} />
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-gray-500 font-medium">{stat.label}</div>
          </motion.div>
        ))}
      </div>

      {/* Mode Selection */}
      <div className="space-y-4">
        <motion.button
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectMode('study')}
          className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-google-blue shadow-google hover:shadow-google-lg transition-all group"
        >
          <div className="w-14 h-14 rounded-2xl bg-google-blue flex items-center justify-center flex-shrink-0">
            <BookOpen className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-lg font-bold text-gray-800">📖 Study Mode</h3>
            <p className="text-sm text-gray-500">빈칸 채우기로 핵심 단어를 암기하세요</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-google-blue transition-colors" />
        </motion.button>

        <motion.button
          initial={{ opacity: 0, x: -30 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.6 }}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectMode('test')}
          className="w-full flex items-center gap-4 p-5 bg-white rounded-2xl border-2 border-google-green shadow-google hover:shadow-google-lg transition-all group"
        >
          <div className="w-14 h-14 rounded-2xl bg-google-green flex items-center justify-center flex-shrink-0">
            <Mic className="w-7 h-7 text-white" />
          </div>
          <div className="flex-1 text-left">
            <h3 className="text-lg font-bold text-gray-800">🎤 Test Mode</h3>
            <p className="text-sm text-gray-500">모의 면접으로 실전 감각을 키우세요</p>
          </div>
          <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-google-green transition-colors" />
        </motion.button>
      </div>
    </motion.div>
  );
}
