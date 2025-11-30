'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Sparkles, Zap, FileText, Download } from 'lucide-react'
import { JobInput } from '@/components/job-input'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'

const jobSchema = z.object({
  url: z.string().min(1, 'Please enter a URL or job description'),
  linkedinUrl: z.string().optional(),
})

type JobForm = z.infer<typeof jobSchema>

export default function Home() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)

  const { handleSubmit, control } = useForm<JobForm>({
    resolver: zodResolver(jobSchema),
    defaultValues: { url: '', linkedinUrl: '' },
  })

  const onSubmit = async (data: JobForm) => {
    setIsLoading(true)
    // Check if it's a URL or manual description
    const isUrl = data.url.startsWith('http://') || data.url.startsWith('https://')
    const params = new URLSearchParams()
    
    if (isUrl) {
      params.set('url', data.url)
    } else {
      params.set('description', data.url)
    }
    
    if (data.linkedinUrl && data.linkedinUrl.trim()) {
      params.set('linkedin', encodeURIComponent(data.linkedinUrl.trim()))
    }
    
    router.push(`/generate?${params.toString()}`)
  }

  return (
    <div className="min-h-screen relative overflow-hidden">
      {/* Animated gradient hero */}
      <div className="absolute inset-0 bg-gradient-to-br from-cyan-900/20 via-purple-900/20 to-pink-900/20 animate-pulse" />
      
      <div className="relative z-10 container mx-auto px-4 py-20">
        {/* Floating title */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <motion.h1
            className="text-7xl md:text-9xl font-bold mb-4 neon-text"
            animate={{ y: [0, -10, 0] }}
            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
          >
            Job2Resume
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="text-xl md:text-2xl text-gray-300 max-w-2xl mx-auto"
          >
            Paste any job posting URL → instantly get 5 perfectly tailored resumes + a custom cover letter
          </motion.p>
        </motion.div>

        {/* Main input card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.5, duration: 0.5 }}
          className="max-w-4xl mx-auto"
        >
          <div className="glass-strong rounded-3xl p-8 md:p-12 shadow-2xl">
            <JobInput onSubmit={handleSubmit(onSubmit)} isLoading={isLoading} control={control} />
          </div>
        </motion.div>

        {/* Feature cards */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="grid md:grid-cols-3 gap-6 mt-20 max-w-5xl mx-auto"
        >
          {[
            { icon: Zap, title: '5 Resume Variants', desc: 'ATS, Tech, Design, One-Page, Startup' },
            { icon: FileText, title: 'Custom Cover Letter', desc: 'Tailored to the exact role' },
            { icon: Download, title: 'Multiple Formats', desc: 'PDF, Markdown, LaTeX, ZIP' },
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 + i * 0.1 }}
              className="glass rounded-2xl p-6 hover:glass-strong transition-all duration-300"
            >
              <feature.icon className="w-8 h-8 text-cyan-400 mb-4" />
              <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
              <p className="text-gray-400">{feature.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  )
}

