import { NextRequest, NextResponse } from 'next/server'
import { scrapeLinkedInProfile } from '@/lib/scraper'

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    
    if (!url || typeof url !== 'string') {
      return NextResponse.json({ error: 'LinkedIn URL is required' }, { status: 400 })
    }

    const profile = await scrapeLinkedInProfile(url)
    
    return NextResponse.json(profile)
  } catch (error: any) {
    console.error('LinkedIn scraping error:', error)
    
    // Safely extract error message
    let errorMessage = 'Failed to scrape LinkedIn profile'
    if (error && typeof error === 'object') {
      if (error.message) {
        errorMessage = String(error.message)
      } else if (error.toString && typeof error.toString === 'function') {
        errorMessage = error.toString()
      }
    } else if (error) {
      errorMessage = String(error)
    }
    
    // Return error but with a helpful message about LinkedIn blocking
    // The frontend will handle this gracefully and continue without LinkedIn data
    return NextResponse.json(
      { 
        error: errorMessage,
        note: 'LinkedIn often blocks automated scraping. Resume generation will continue without LinkedIn data.'
      },
      { status: 500 }
    )
  }
}

