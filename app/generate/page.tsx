'use client'

import { useEffect, useState, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Terminal } from '@/components/terminal'
import { ResultsView } from '@/components/results-view'

function GenerateContent() {
  const searchParams = useSearchParams()
  const router = useRouter()
  const url = searchParams.get('url')
  const description = searchParams.get('description')
  const linkedinUrl = searchParams.get('linkedin')
  
  const [stage, setStage] = useState<'loading' | 'results'>('loading')
  const [loadingMessage, setLoadingMessage] = useState('')
  const [jobData, setJobData] = useState<any>(null)
  const [resumes, setResumes] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!url && !description) {
      router.push('/')
      return
    }

    const processJob = async () => {
      try {
        let scraped: any
        let linkedinProfile: any = null
        
        // Extract LinkedIn profile if URL provided (optional - fails gracefully)
        if (linkedinUrl) {
          setLoadingMessage('Extracting LinkedIn profile information...')
          try {
            const linkedinRes = await fetch('/api/linkedin', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: decodeURIComponent(linkedinUrl) }),
            })
            
            if (linkedinRes.ok) {
              linkedinProfile = await linkedinRes.json()
              console.log('LinkedIn profile extracted successfully')
            } else {
              const errorData = await linkedinRes.json().catch(() => ({}))
              console.warn('LinkedIn profile extraction failed:', errorData.error || 'Unknown error')
              // Continue without LinkedIn data - this is expected as LinkedIn blocks scraping
            }
          } catch (err: any) {
            console.warn('LinkedIn profile extraction error:', err?.message || err)
            // Continue without LinkedIn data - LinkedIn often blocks automated scraping
          }
        }
        
        if (description) {
          // Manual paste - parse description
          setLoadingMessage('Parsing job description...')
          const { parseJobDescription } = await import('@/lib/scraper')
          scraped = parseJobDescription(description)
          scraped.url = 'manual-paste'
        } else if (url) {
          // Stage 1: Scraping
          setLoadingMessage('Scraping job description...')
          const scrapeRes = await fetch('/api/scrape', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ url }),
          })
          
          if (!scrapeRes.ok) {
            const errorData = await scrapeRes.json()
            throw new Error(errorData.error || 'Failed to scrape job posting')
          }
          
          scraped = await scrapeRes.json()
        }
        
        setJobData(scraped)
        
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Stage 2: Extracting keywords
        setLoadingMessage('Extracting keywords & responsibilities...')
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Stage 3: Analyzing company
        setLoadingMessage('Analyzing company vibe...')
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        // Stage 4: Generating resumes
        setLoadingMessage('Tailoring 5 resume variants + cover letter...')
        const generateRes = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...scraped,
            linkedinProfile, // Include LinkedIn profile data
          }),
        })
        
        if (!generateRes.ok) {
          throw new Error('Failed to generate resumes')
        }
        
        const generated = await generateRes.json()
        setResumes(generated)
        
        await new Promise(resolve => setTimeout(resolve, 1000))
        setStage('results')
      } catch (err: any) {
        setError(err.message || 'Something went wrong')
      }
    }

    processJob()
  }, [url, description, linkedinUrl, router])

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-strong rounded-2xl p-8 max-w-md">
          <h2 className="text-2xl font-bold text-red-400 mb-4">Error</h2>
          <p className="text-gray-300">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="mt-6 px-6 py-3 bg-cyan-500/20 hover:bg-cyan-500/30 rounded-lg transition-colors"
          >
            Go Back
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen relative">
      <AnimatePresence mode="wait">
        {stage === 'loading' ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="min-h-screen flex items-center justify-center"
          >
            <Terminal message={loadingMessage} />
          </motion.div>
        ) : (
          <motion.div
            key="results"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <ResultsView jobData={jobData} resumes={resumes} />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function GeneratePage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center">
        <div className="glass-strong rounded-2xl p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-cyan-400 mx-auto mb-4"></div>
            <p className="text-gray-300">Loading...</p>
          </div>
        </div>
      </div>
    }>
      <GenerateContent />
    </Suspense>
  )
}

