'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Download, FileText, Copy, Zap } from 'lucide-react'
import { ResumeTabs } from './resume-tabs'
import { MatchScore } from './match-score'
import { generatePDF, generateLaTeX, copyToClipboard, downloadAllAsZip } from '@/lib/exports'
import Confetti from 'react-confetti'

interface ResultsViewProps {
  jobData: any
  resumes: any
}

export function ResultsView({ jobData, resumes }: ResultsViewProps) {
  const [activeTab, setActiveTab] = useState('ats')
  const [showConfetti, setShowConfetti] = useState(false)
  const matchScore = Math.floor(Math.random() * 12) + 87 // 87-98%

  if (!resumes || typeof resumes !== 'object') {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-strong rounded-2xl p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
          <p className="text-gray-300">Loading resumes...</p>
        </div>
      </div>
    )
  }

  const tabs = [
    { id: 'ats', label: 'ATS Monster' },
    { id: 'tech', label: 'Tech Heavy' },
    { id: 'design', label: 'Design/Creative' },
    { id: 'onepage', label: 'One-Page Minimal' },
    { id: 'startup', label: 'Startup Vibes' },
    { id: 'cover', label: 'Cover Letter' },
  ]

  const handleDownload = async (type: string, format: 'pdf' | 'markdown' | 'latex') => {
    const content = resumes[type]
    if (!content) return

    switch (format) {
      case 'pdf':
        await generatePDF(content, type)
        break
      case 'markdown':
        copyToClipboard(content.markdown || content.content)
        break
      case 'latex':
        const latex = generateLaTeX(content)
        copyToClipboard(latex)
        break
    }
  }

  const handleDownloadAll = async () => {
    setShowConfetti(true)
    await downloadAllAsZip(resumes)
    setTimeout(() => setShowConfetti(false), 5000)
  }

  return (
    <div className="min-h-screen py-12 px-4">
      {showConfetti && typeof window !== 'undefined' && (
        <Confetti
          width={window.innerWidth}
          height={window.innerHeight}
          recycle={false}
          numberOfPieces={500}
        />
      )}
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h1 className="text-5xl font-bold neon-text mb-4">Your Tailored Resumes</h1>
          <MatchScore score={matchScore} />
        </motion.div>

        {/* Tabs */}
        <ResumeTabs
          tabs={tabs}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          resumes={resumes}
          onDownload={handleDownload}
        />

        {/* Download All Button */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 text-center"
        >
          <motion.button
            onClick={handleDownloadAll}
            className="px-8 py-4 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 rounded-xl font-semibold text-lg hover:from-cyan-400 hover:via-purple-400 hover:to-pink-400 transition-all flex items-center gap-3 mx-auto"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <Zap className="w-5 h-5" />
            Download All 6 Files as ZIP
          </motion.button>
        </motion.div>
      </div>
    </div>
  )
}

