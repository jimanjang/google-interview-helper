import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, Volume2, ChevronDown, ChevronUp, BookMarked } from 'lucide-react';
import { speak } from '../utils/speech';
import templates from '../data/templates';

const TEMPLATE_CATEGORIES = [
  { key: 'all', label: '전체', emoji: '📋' },
  { key: '질문 확인', label: '질문 확인', emoji: '❓' },
  { key: 'Clarification', label: 'Clarification', emoji: '🔍' },
  { key: '시간 벌기', label: '시간 벌기', emoji: '⏳' },
  { key: 'Buying Time', label: 'Buying Time', emoji: '🕐' },
  { key: '모를 때', label: '모를 때', emoji: '🤔' },
  { key: 'Unknowns', label: 'Unknowns', emoji: '❔' },
  { key: '강점 연결', label: '강점 연결', emoji: '💪' },
  { key: 'Bridging', label: 'Bridging', emoji: '🌉' },
  { key: '논리적', label: '논리적 구조', emoji: '🏗️' },
  { key: 'Structuring', label: 'Structuring', emoji: '📐' },
  { key: '면접관', label: '면접관 확인', emoji: '✋' },
  { key: 'Checking', label: 'Checking In', emoji: '✅' },
  { key: '구글리', label: '구글리니스', emoji: '🌈' },
  { key: 'Googleyness', label: 'Googleyness', emoji: '🎨' },
  { key: '수습', label: '답변 수습', emoji: '🔄' },
  { key: 'Recalibrating', label: 'Recalibrating', emoji: '🎯' },
  { key: '마무리', label: '마무리/감사', emoji: '🙏' },
  { key: 'Closing', label: 'Closing', emoji: '👋' },
];

export default function Sidebar({ isOpen, onClose }) {
  const [search, setSearch] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [expandedId, setExpandedId] = useState(null);

  const filtered = useMemo(() => {
    return templates.filter(t => {
      const matchesSearch = search === '' || 
        t.full.toLowerCase().includes(search.toLowerCase()) ||
        t.ko.includes(search);
      const matchesCat = selectedCat === 'all' || t.cat.includes(selectedCat);
      return matchesSearch && matchesCat;
    });
  }, [search, selectedCat]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/30 backdrop-blur-sm z-50"
          />

          {/* Sidebar */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 200 }}
            className="fixed right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-100">
              <div className="flex items-center gap-2">
                <BookMarked className="w-5 h-5 text-google-blue" />
                <h2 className="text-lg font-bold text-gray-800">Universal Skill Book</h2>
              </div>
              <button onClick={onClose} className="p-2 rounded-full hover:bg-gray-100">
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>

            {/* Search */}
            <div className="p-4 border-b border-gray-100">
              <div className="relative">
                <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="템플릿 검색..."
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-google-blue/30 focus:border-google-blue"
                />
              </div>
            </div>

            {/* Category filter */}
            <div className="px-4 py-3 border-b border-gray-100 overflow-x-auto">
              <div className="flex gap-2 flex-wrap">
                {TEMPLATE_CATEGORIES.map(cat => (
                  <button
                    key={cat.key}
                    onClick={() => setSelectedCat(cat.key)}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium whitespace-nowrap transition-all ${
                      selectedCat === cat.key
                        ? 'bg-google-blue text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {cat.emoji} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Templates List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-gray-400">
                  <p className="text-sm">검색 결과가 없습니다</p>
                </div>
              ) : (
                filtered.map((t, i) => (
                  <motion.div
                    key={t.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.02 }}
                    className="bg-gray-50 rounded-xl overflow-hidden border border-gray-100 hover:border-google-blue/30 transition-colors"
                  >
                    <button
                      onClick={() => setExpandedId(expandedId === t.id ? null : t.id)}
                      className="w-full flex items-center justify-between p-3 text-left"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-gray-800 truncate">{t.full}</p>
                        <p className="text-xs text-gray-400 mt-0.5">{t.cat}</p>
                      </div>
                      {expandedId === t.id ? (
                        <ChevronUp className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      )}
                    </button>

                    <AnimatePresence>
                      {expandedId === t.id && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          className="border-t border-gray-200"
                        >
                          <div className="p-3 space-y-2">
                            <div className="flex items-center justify-between">
                              <p className="text-sm text-gray-700">{t.full}</p>
                              <button
                                onClick={(e) => { e.stopPropagation(); speak(t.full); }}
                                className="p-1.5 rounded-full hover:bg-blue-50 flex-shrink-0"
                              >
                                <Volume2 className="w-4 h-4 text-google-blue" />
                              </button>
                            </div>
                            <p className="text-xs text-gray-500">🇰🇷 {t.ko}</p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                ))
              )}
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
              <p className="text-xs text-gray-400">{filtered.length}개 템플릿</p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
