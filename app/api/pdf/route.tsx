import { NextRequest, NextResponse } from 'next/server'
import React from 'react'
import { renderToBuffer } from '@react-pdf/renderer'
import { PDFDocument } from '@/components/pdf-document'

export async function POST(request: NextRequest) {
  try {
    const rawContent = await request.json()
    
    if (!rawContent || typeof rawContent !== 'object') {
      return NextResponse.json({ error: 'Invalid content' }, { status: 400 })
    }

    // Sanitize function - convert values to strings but preserve structure
    const sanitizeValue = (value: any): string => {
      if (value === null || value === undefined) return ''
      if (typeof value === 'string') return value
      if (typeof value === 'number' || typeof value === 'boolean') return String(value)
      if (typeof value === 'object') {
        try {
          return JSON.stringify(value)
        } catch {
          return String(value)
        }
      }
      return String(value)
    }

    // Ensure content has required structure with safe defaults
    // Aggressively filter out any React elements or non-primitive values
    const safeContent = {
      name: sanitizeValue(rawContent.name || 'Your Name'),
      email: sanitizeValue(rawContent.email || 'email@example.com'),
      phone: sanitizeValue(rawContent.phone || '+1 (555) 000-0000'),
      content: sanitizeValue(rawContent.content || rawContent.markdown || ''),
      sections: Array.isArray(rawContent.sections) 
        ? rawContent.sections
            .filter((s: any) => {
              // Filter out React elements and invalid objects
              if (s == null) return false
              if (typeof s !== 'object') return false
              if (s.$$typeof) return false // React element
              if (typeof s === 'function') return false
              return true
            })
            .map((s: any) => {
              // Deep sanitize each section
              const safeSection: any = {
                title: '',
                content: '',
                items: [],
              }
              
              // Sanitize title
              if (s.title != null && typeof s.title !== 'object' && !s.title.$$typeof) {
                safeSection.title = sanitizeValue(s.title)
              }
              
              // Sanitize content
              if (s.content != null && typeof s.content !== 'object' && !s.content.$$typeof) {
                safeSection.content = sanitizeValue(s.content)
              }
              
              // Sanitize items
              if (Array.isArray(s.items)) {
                safeSection.items = s.items
                  .filter((item: any) => {
                    // Filter out React elements and functions
                    if (item == null) return false
                    if (typeof item === 'object' && item.$$typeof) return false
                    if (typeof item === 'function') return false
                    return true
                  })
                  .map((item: any) => sanitizeValue(item))
              }
              
              return safeSection
            })
            .filter((s: any) => s.title || s.content || s.items.length > 0)
        : [],
    }

    // Log sanitized content structure for debugging (only in dev)
    if (process.env.NODE_ENV === 'development') {
      console.log('Sanitized content structure:', JSON.stringify(safeContent, null, 2).substring(0, 1000))
      console.log('Sections count:', safeContent.sections?.length || 0)
      if (safeContent.sections && safeContent.sections.length > 0) {
        console.log('First section:', JSON.stringify(safeContent.sections[0], null, 2))
      }
      // Verify all values are primitives
      const verifyPrimitives = (obj: any, path = 'root'): void => {
        if (obj === null || obj === undefined) return
        if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') return
        if (Array.isArray(obj)) {
          obj.forEach((item, i) => verifyPrimitives(item, `${path}[${i}]`))
          return
        }
        if (typeof obj === 'object') {
          for (const [key, value] of Object.entries(obj)) {
            if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
              console.warn(`Non-primitive value at ${path}.${key}:`, typeof value, value)
            }
            verifyPrimitives(value, `${path}.${key}`)
          }
        }
      }
      verifyPrimitives(safeContent)
    }

    // Validate that safeContent doesn't contain any React elements or functions
    const validateContent = (obj: any, path = 'root'): void => {
      if (obj === null || obj === undefined) return
      if (typeof obj === 'string' || typeof obj === 'number' || typeof obj === 'boolean') return
      if (typeof obj === 'function') {
        throw new Error(`Function found at ${path} - functions cannot be rendered`)
      }
      if (Array.isArray(obj)) {
        obj.forEach((item, i) => validateContent(item, `${path}[${i}]`))
        return
      }
      if (typeof obj === 'object') {
        // Check if it's a React element (has $$typeof)
        if (obj.$$typeof) {
          throw new Error(`React element found at ${path} - React elements cannot be passed as content`)
        }
        for (const [key, value] of Object.entries(obj)) {
          validateContent(value, `${path}.${key}`)
        }
      }
    }
    
    try {
      validateContent(safeContent)
    } catch (validationError: any) {
      console.error('Content validation failed:', validationError)
      throw new Error(`Invalid content structure: ${validationError.message}`)
    }

    // Use JSX to create the PDFDocument element
    // renderToBuffer expects a ReactElement that renders to Document
    const doc = <PDFDocument content={safeContent} />
    
    // Render to buffer (server-side)
    let buffer: Buffer
    try {
      // Type assertion to satisfy TypeScript - renderToBuffer can handle function components
      buffer = await renderToBuffer(doc as any)
    } catch (renderError: any) {
      // Enhanced error logging
      const errorDetails: any = {
        message: renderError?.message,
        name: renderError?.name,
        stack: renderError?.stack,
      }
      
      // Try to extract more details
      if (renderError?.toString) {
        errorDetails.toString = renderError.toString()
      }
      if (renderError?.constructor) {
        errorDetails.constructor = renderError.constructor.name
      }
      
      console.error('renderToBuffer error:', errorDetails)
      console.error('Full error object:', renderError)
      
      // Create a more detailed error message
      let errorMsg = 'Unknown PDF rendering error'
      if (renderError?.message) {
        errorMsg = renderError.message
      } else if (typeof renderError === 'string') {
        errorMsg = renderError
      } else if (renderError?.toString && typeof renderError.toString === 'function') {
        errorMsg = renderError.toString()
      }
      
      throw new Error(`PDF rendering failed: ${errorMsg}`)
    }
    
    // Return PDF as response
    // Convert Buffer to Uint8Array for NextResponse compatibility
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="resume.pdf"`,
      },
    })
  } catch (error: any) {
    console.error('PDF generation error:', error)
    console.error('Error stack:', error.stack)
    console.error('Error details:', {
      message: error.message,
      name: error.name,
      cause: error.cause,
      toString: error.toString(),
    })
    
    // Extract error message safely
    let errorMessage = 'Failed to generate PDF'
    if (error && typeof error === 'object') {
      if (error.message) {
        errorMessage = String(error.message)
      } else if (error.toString && typeof error.toString === 'function') {
        errorMessage = error.toString()
      }
    } else if (error) {
      errorMessage = String(error)
    }
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? (error.stack || error.toString()) : undefined
      },
      { status: 500 }
    )
  }
}
