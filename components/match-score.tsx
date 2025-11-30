'use client'

import { motion } from 'framer-motion'

interface MatchScoreProps {
  score: number
}

export function MatchScore({ score }: MatchScoreProps) {
  return (
    <div className="glass rounded-2xl p-6 max-w-md mx-auto">
      <div className="flex items-center justify-between mb-4">
        <span className="text-gray-400">Match Score</span>
        <span className="text-3xl font-bold neon-text">{score}%</span>
      </div>
      <div className="h-3 bg-black/40 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${score}%` }}
          transition={{ duration: 1.5, ease: "easeOut" }}
          className="h-full bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 rounded-full"
          style={{
            boxShadow: '0 0 20px rgba(0, 255, 255, 0.5)',
          }}
        />
      </div>
    </div>
  )
}

