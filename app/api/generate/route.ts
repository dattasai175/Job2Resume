import { NextRequest, NextResponse } from 'next/server'
import { generateResumes } from '@/lib/llm'

export async function POST(request: NextRequest) {
  try {
    const jobData = await request.json()
    
    if (!jobData || !jobData.description) {
      return NextResponse.json({ error: 'Job data is required' }, { status: 400 })
    }

    // generateResumes will always return mock data if API fails
    const resumes = await generateResumes(jobData)
    return NextResponse.json(resumes)
  } catch (error: any) {
    // This should rarely happen since generateResumes has fallbacks
    console.error('Unexpected error in generate route:', error)
    return NextResponse.json(
      { error: 'Failed to generate resumes. Please try again.' },
      { status: 500 }
    )
  }
}

