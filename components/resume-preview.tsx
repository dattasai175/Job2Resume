'use client'

import { PDFViewer } from '@react-pdf/renderer'
import { useState, useEffect } from 'react'
import { PDFDocument } from './pdf-document'
import { PDFErrorBoundary } from './pdf-error-boundary'

interface ResumePreviewProps {
  content: any
  type: string
}

export function ResumePreview({ content, type }: ResumePreviewProps) {
  const [showPDF, setShowPDF] = useState(false) // Default to text view to avoid PDFViewer issues
  const [isMounted, setIsMounted] = useState(false)
  const [pdfError, setPdfError] = useState(false)

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Handle PDF errors
  useEffect(() => {
    if (showPDF && isMounted) {
      // Reset error state when switching to PDF view
      setPdfError(false)
    }
  }, [showPDF, isMounted])

  if (!content || typeof content !== 'object') {
    return (
      <div className="text-gray-400 p-8 text-center">
        <p>No content available for this resume variant.</p>
        <p className="text-sm mt-2">Please try generating again.</p>
      </div>
    )
  }

  // Ensure content has required properties with deep validation
  const safeContent = {
    name: String(content.name || 'Your Name'),
    email: String(content.email || 'email@example.com'),
    phone: String(content.phone || '+1 (555) 000-0000'),
    content: String(content.content || content.markdown || ''),
    sections: Array.isArray(content.sections) 
      ? content.sections.filter((s: any) => s && typeof s === 'object')
      : [],
  }

  // Render text view by default, PDF only when explicitly requested and mounted
  return (
    <div className="space-y-4">
      {showPDF && isMounted ? (
        <div className="border border-cyan-500/30 rounded-lg overflow-hidden" style={{ height: '600px' }}>
          {pdfError ? (
            <div className="flex items-center justify-center h-full bg-black/20">
              <div className="text-center p-8">
                <p className="text-red-400 mb-2">PDF Preview Error</p>
                <p className="text-gray-400 text-sm">Please use the &quot;Show Raw Text&quot; view instead.</p>
              </div>
            </div>
          ) : (
            <div style={{ width: '100%', height: '100%', position: 'relative' }}>
              <PDFErrorBoundary 
                fallback={
                  <div className="flex items-center justify-center h-full bg-black/20 p-8">
                    <div className="text-center">
                      <p className="text-red-400 mb-2">PDF Preview Unavailable</p>
                      <p className="text-gray-400 text-sm">Please use the text view instead.</p>
                    </div>
                  </div>
                }
              >
                {typeof window !== 'undefined' && isMounted && (
                  <PDFViewer width="100%" height="100%">
                    <PDFDocument content={safeContent} />
                  </PDFViewer>
                )}
              </PDFErrorBoundary>
            </div>
          )}
        </div>
      ) : (
        <div className="glass rounded-lg p-6 max-h-[600px] overflow-y-auto">
          <pre className="text-sm text-gray-300 whitespace-pre-wrap font-mono">
            {content.markdown || content.content || JSON.stringify(content, null, 2)}
          </pre>
        </div>
      )}
      <button
        onClick={() => {
          if (!showPDF && isMounted) {
            setPdfError(false)
          }
          setShowPDF(!showPDF)
        }}
        className="text-sm text-cyan-400 hover:text-cyan-300 transition-colors"
      >
        {showPDF ? 'Show Raw Text' : 'Show PDF Preview'}
      </button>
    </div>
  )
}

