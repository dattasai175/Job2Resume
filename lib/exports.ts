import JSZip from 'jszip'

export async function generatePDF(content: any, type: string): Promise<void> {
  try {
    // Validate and sanitize content
    if (!content || typeof content !== 'object') {
      throw new Error('Invalid content for PDF generation')
    }

    // Use server-side API route for PDF generation (renderToBuffer works on server)
    const response = await fetch('/api/pdf', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(content),
    })

    if (!response.ok) {
      let errorMessage = `Failed to generate PDF: ${response.status}`
      try {
        const errorData = await response.json()
        console.error('PDF API error response:', errorData)
        // Extract error message more carefully
        if (errorData && typeof errorData === 'object') {
          errorMessage = errorData.error || errorData.message || errorMessage
          if (errorData.details && process.env.NODE_ENV === 'development') {
            console.error('PDF API error details:', errorData.details)
          }
        } else {
          errorMessage = String(errorData) || errorMessage
        }
      } catch (e) {
        const text = await response.text().catch(() => '')
        console.error('PDF API error (non-JSON):', text)
        errorMessage = text || errorMessage
      }
      throw new Error(errorMessage)
    }

    // Get PDF blob from response
    const blob = await response.blob()
    
    // Download the PDF
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `resume-${type}.pdf`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    // Show success toast
    const { showToast } = await import('@/components/toast')
    showToast('PDF downloaded successfully!')
  } catch (error: any) {
    console.error('PDF generation error:', error)
    const { showToast } = await import('@/components/toast')
    showToast('Failed to generate PDF. Please try again.')
  }
}

export function generateLaTeX(content: any): string {
  if (!content || typeof content !== 'object') {
    return '\\documentclass[11pt,a4paper]{article}\n\\begin{document}\nInvalid content\n\\end{document}'
  }

  // Extract name, email, phone - try multiple possible locations
  const name = content.name || 'Your Name'
  const email = content.email || 'email@example.com'
  const phone = content.phone || '+1 (555) 000-0000'

  // Escape LaTeX special characters
  const escapeLaTeX = (text: string): string => {
    return text.replace(/[&%$#_{}~^\\]/g, (m: string) => `\\${m}`)
  }

  let latex = `\\documentclass[11pt,a4paper]{article}
\\usepackage[utf8]{inputenc}
\\usepackage[T1]{fontenc}
\\usepackage{geometry}
\\usepackage{xcolor}
\\geometry{margin=0.75in}

\\definecolor{cyan}{RGB}{0,255,255}

\\begin{document}
\\pagestyle{empty}

\\begin{center}
{\\huge\\textbf{${escapeLaTeX(name)}}}\\\\
${escapeLaTeX(email)} \\quad $|$ \\quad ${escapeLaTeX(phone)}
\\end{center}

\\vspace{0.5cm}
\\hrule
\\vspace{0.5cm}
`

  // Handle sections if they exist
  if (Array.isArray(content.sections) && content.sections.length > 0) {
    content.sections.forEach((section: any) => {
      if (!section || typeof section !== 'object') return
      
      if (section.title) {
        latex += `\\section*{${escapeLaTeX(section.title)}}\n`
      }
      
      if (section.content) {
        latex += `${escapeLaTeX(section.content)}\n\n`
      }
      
      if (Array.isArray(section.items) && section.items.length > 0) {
        latex += `\\begin{itemize}\n`
        section.items.forEach((item: string) => {
          if (item && typeof item === 'string') {
            latex += `  \\item ${escapeLaTeX(item)}\n`
          }
        })
        latex += `\\end{itemize}\n\n`
      }
    })
  } 
  
  // Fallback to content or markdown if no sections
  const textContent = content.content || content.markdown || ''
  if (textContent && (!content.sections || content.sections.length === 0)) {
    // Split content into lines and format
    const lines = textContent.split('\n')
    let currentSection = ''
    
    for (const line of lines) {
      const trimmed = line.trim()
      if (!trimmed) continue
      
      // Check if it's a heading
      if (trimmed.match(/^#{1,3}\s+/)) {
        if (currentSection) {
          latex += `${escapeLaTeX(currentSection)}\n\n`
          currentSection = ''
        }
        const title = trimmed.replace(/^#{1,3}\s+/, '').trim()
        latex += `\\section*{${escapeLaTeX(title)}}\n`
      } else if (trimmed.startsWith('-') || trimmed.startsWith('*')) {
        if (currentSection) {
          latex += `${escapeLaTeX(currentSection)}\n\n`
          currentSection = ''
        }
        const item = trimmed.replace(/^[-*]\s+/, '').trim()
        latex += `\\begin{itemize}\n  \\item ${escapeLaTeX(item)}\n\\end{itemize}\n\n`
      } else {
        currentSection += (currentSection ? ' ' : '') + trimmed
      }
    }
    
    if (currentSection) {
      latex += `${escapeLaTeX(currentSection)}\n\n`
    }
  }

  latex += `\\end{document}`

  return latex
}

export async function copyToClipboard(text: string): Promise<void> {
  try {
    await navigator.clipboard.writeText(text)
    if (typeof window !== 'undefined') {
      const { showToast } = await import('@/components/toast')
      showToast('Copied to clipboard!')
    }
  } catch (error) {
    console.error('Failed to copy:', error)
    if (typeof window !== 'undefined') {
      const { showToast } = await import('@/components/toast')
      showToast('Failed to copy to clipboard')
    }
  }
}

export async function downloadAllAsZip(resumes: any): Promise<void> {
  try {
    if (!resumes || typeof resumes !== 'object') {
      throw new Error('Invalid resumes data')
    }

    const zip = new JSZip()
    
    // Add PDFs using server-side API
    for (const [key, resume] of Object.entries(resumes)) {
      if (!resume || typeof resume !== 'object') continue

      try {
        const resumeData = resume as any
        
        // Create safe content object
        const safeContent = {
          name: String(resumeData.name || 'Your Name'),
          email: String(resumeData.email || 'email@example.com'),
          phone: String(resumeData.phone || '+1 (555) 000-0000'),
          content: String(resumeData.content || resumeData.markdown || ''),
          sections: Array.isArray(resumeData.sections) 
            ? resumeData.sections.filter((s: any) => s && typeof s === 'object')
            : [],
        }

        if (key === 'cover') {
          const coverContent = {
            name: safeContent.name,
            email: safeContent.email,
            phone: safeContent.phone,
            content: safeContent.content,
            sections: [],
          }
          
          // Generate PDF via API route
          const pdfResponse = await fetch('/api/pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(coverContent),
          })
          
          if (pdfResponse.ok) {
            const pdfBlob = await pdfResponse.blob()
            const arrayBuffer = await pdfBlob.arrayBuffer()
            zip.file(`cover-letter.pdf`, arrayBuffer)
          }
          
          zip.file(`cover-letter.md`, resumeData.markdown || resumeData.content || '')
          zip.file(`cover-letter.tex`, generateLaTeX({ content: resumeData.content || resumeData.markdown || '' }))
        } else {
          // Generate PDF via API route
          const pdfResponse = await fetch('/api/pdf', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(safeContent),
          })
          
          if (pdfResponse.ok) {
            const pdfBlob = await pdfResponse.blob()
            const arrayBuffer = await pdfBlob.arrayBuffer()
            zip.file(`resume-${key}.pdf`, arrayBuffer)
          }
          
          zip.file(`resume-${key}.md`, resumeData.markdown || resumeData.content || '')
          zip.file(`resume-${key}.tex`, generateLaTeX(resumeData))
        }
      } catch (error) {
        console.warn(`Failed to generate PDF for ${key}:`, error)
        // Continue with other files even if one fails
      }
    }

    const zipBlob = await zip.generateAsync({ type: 'blob' })
    const url = URL.createObjectURL(zipBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'job2resume-all-files.zip'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(url)
    
    const { showToast } = await import('@/components/toast')
    showToast('ZIP downloaded successfully!')
  } catch (error: any) {
    console.error('ZIP generation error:', error)
    const { showToast } = await import('@/components/toast')
    showToast('Failed to generate ZIP. Please try again.')
  }
}

