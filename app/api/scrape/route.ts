import { NextRequest, NextResponse } from 'next/server'
import { scrapeJobPosting } from '@/lib/scraper'

export async function POST(request: NextRequest) {
  try {
    const { url } = await request.json()
    
    if (!url) {
      return NextResponse.json({ error: 'URL is required' }, { status: 400 })
    }

    const jobData = await scrapeJobPosting(url)
    return NextResponse.json(jobData)
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Failed to scrape job posting' },
      { status: 500 }
    )
  }
}

