'use client'

import { motion } from 'framer-motion'
import { Download, Copy, FileText } from 'lucide-react'
import { ResumePreview } from './resume-preview'
import { useRef } from 'react'

interface ResumeTabsProps {
  tabs: Array<{ id: string; label: string }>
  activeTab: string
  onTabChange: (id: string) => void
  resumes: any
  onDownload: (type: string, format: 'pdf' | 'markdown' | 'latex') => void
}

export function ResumeTabs({ tabs, activeTab, onTabChange, resumes, onDownload }: ResumeTabsProps) {
  const tabRefs = useRef<{ [key: string]: HTMLButtonElement | null }>({})

  return (
    <div className="space-y-6">
      {/* Tab Navigation */}
      <div className="glass rounded-2xl p-2 flex flex-wrap gap-2">
        {tabs.map(tab => (
          <motion.button
            key={tab.id}
            ref={el => { tabRefs.current[tab.id] = el }}
            onClick={() => onTabChange(tab.id)}
            className={`px-6 py-3 rounded-lg font-medium transition-all ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-cyan-500 to-purple-500 text-white'
                : 'text-gray-400 hover:text-white hover:bg-white/5'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {tab.label}
          </motion.button>
        ))}
      </div>

      {/* Tab Content */}
      <motion.div
        key={activeTab}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="glass-strong rounded-2xl p-8"
      >
        <div className="resume-card">
          <ResumePreview content={resumes?.[activeTab]} type={activeTab} />
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 mt-6">
            <motion.button
              onClick={() => onDownload(activeTab, 'pdf')}
              className="flex items-center gap-2 px-6 py-3 bg-cyan-500/20 hover:bg-cyan-500/30 rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Download className="w-4 h-4" />
              Download PDF
            </motion.button>
            <motion.button
              onClick={() => onDownload(activeTab, 'markdown')}
              className="flex items-center gap-2 px-6 py-3 bg-purple-500/20 hover:bg-purple-500/30 rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Copy className="w-4 h-4" />
              Copy Markdown
            </motion.button>
            <motion.button
              onClick={() => onDownload(activeTab, 'latex')}
              className="flex items-center gap-2 px-6 py-3 bg-pink-500/20 hover:bg-pink-500/30 rounded-lg transition-colors"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <FileText className="w-4 h-4" />
              Copy LaTeX
            </motion.button>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

