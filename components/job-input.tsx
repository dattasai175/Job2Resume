'use client'

import { Controller, Control } from 'react-hook-form'
import { motion } from 'framer-motion'
import { Sparkles } from 'lucide-react'

interface JobInputProps {
  onSubmit: (e?: React.BaseSyntheticEvent) => Promise<void> | void
  isLoading: boolean
  control: Control<{ url: string; linkedinUrl?: string }>
}

export function JobInput({ onSubmit, isLoading, control }: JobInputProps) {
  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div className="text-center mb-8">
        <h2 className="text-3xl font-bold mb-2 neon-text">
          Drop a job posting URL or paste description
        </h2>
        <p className="text-gray-400 text-sm">
          LinkedIn, Indeed, Wellfound, Greenhouse, remoteOK... or paste the job description directly
        </p>
      </div>

      <Controller
        name="url"
        control={control}
        render={({ field, fieldState }) => (
          <div className="space-y-2">
            <div className="relative">
              <motion.textarea
                {...field}
                placeholder="https://linkedin.com/jobs/view/... or paste job description here"
                disabled={isLoading}
                rows={4}
                className="w-full px-6 py-4 bg-black/40 border-2 border-cyan-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-cyan-400 focus:ring-2 focus:ring-cyan-400/20 transition-all resize-none"
                whileFocus={{ scale: 1.02 }}
              />
              {fieldState.error && (
                <p className="text-red-400 text-sm mt-2">{fieldState.error.message}</p>
              )}
            </div>
          </div>
        )}
      />

      <Controller
        name="linkedinUrl"
        control={control}
        render={({ field, fieldState }) => (
          <div className="space-y-2">
            <label className="text-sm text-gray-400">
              LinkedIn Profile URL (Optional - to extract your info)
              <span className="block text-xs text-gray-500 mt-1">
                Note: LinkedIn may block automated scraping. If extraction fails, resumes will still be generated.
              </span>
            </label>
            <div className="relative">
              <motion.input
                {...field}
                type="url"
                placeholder="https://linkedin.com/in/yourprofile"
                disabled={isLoading}
                className="w-full px-6 py-4 bg-black/40 border-2 border-purple-500/30 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:border-purple-400 focus:ring-2 focus:ring-purple-400/20 transition-all"
                whileFocus={{ scale: 1.02 }}
              />
              {fieldState.error && (
                <p className="text-red-400 text-sm mt-2">{fieldState.error.message}</p>
              )}
            </div>
          </div>
        )}
      />

      <motion.button
        type="submit"
        disabled={isLoading}
        className="w-full py-4 bg-gradient-to-r from-cyan-500 to-purple-500 rounded-xl font-semibold text-lg hover:from-cyan-400 hover:to-purple-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        whileHover={{ scale: isLoading ? 1 : 1.02 }}
        whileTap={{ scale: isLoading ? 1 : 0.98 }}
      >
        {isLoading ? (
          <>
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <Sparkles className="w-5 h-5" />
            </motion.div>
            Processing...
          </>
        ) : (
          <>
            <Sparkles className="w-5 h-5" />
            Generate Resumes
          </>
        )}
      </motion.button>
    </form>
  )
}

