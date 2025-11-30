import * as cheerio from 'cheerio'

const USER_AGENTS = [
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
]

function getRandomUserAgent() {
  return USER_AGENTS[Math.floor(Math.random() * USER_AGENTS.length)]
}

export async function scrapeJobPosting(url: string): Promise<{
  title: string
  company: string
  description: string
  location?: string
  url: string
}> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': getRandomUserAgent(),
        'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        'Accept-Language': 'en-US,en;q=0.5',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.status}`)
    }

    const html = await response.text()
    const $ = cheerio.load(html)

    // Try to extract job information based on common patterns
    let title = ''
    let company = ''
    let description = ''
    let location = ''

    // LinkedIn patterns
    if (url.includes('linkedin.com')) {
      title = $('h1.topcard__title').text().trim() || $('h1.job-details-jobs-unified-top-card__job-title').text().trim()
      company = $('a.topcard__org-name-link').text().trim() || $('a.job-details-jobs-unified-top-card__company-name').text().trim()
      description = $('.description__text').text().trim() || $('.jobs-description-content__text').text().trim()
      location = $('.topcard__flavor--bullet').text().trim() || $('.job-details-jobs-unified-top-card__primary-description-without-tagline').text().trim()
    }
    // Indeed patterns
    else if (url.includes('indeed.com')) {
      title = $('h1.jobsearch-JobInfoHeader-title').text().trim()
      company = $('[data-testid="inlineHeader-companyName"]').text().trim()
      description = $('#jobDescriptionText').text().trim()
      location = $('[data-testid="job-location"]').text().trim()
    }
    // Generic fallback - try common selectors
    else {
      title = $('h1').first().text().trim() || $('title').text().trim()
      company = $('[class*="company"]').first().text().trim() || $('[class*="employer"]').first().text().trim()
      description = $('[class*="description"]').text().trim() || $('main').text().trim() || $('article').text().trim()
      location = $('[class*="location"]').first().text().trim()
    }

    // Clean up description
    description = description.replace(/\s+/g, ' ').trim()

    if (!description || description.length < 100) {
      throw new Error('Could not extract sufficient job description. Please paste the job description manually.')
    }

    return {
      title: title || 'Job Posting',
      company: company || 'Company',
      description,
      location,
      url,
    }
  } catch (error: any) {
    // If scraping fails, return a structure that allows manual input
    throw new Error(`Scraping failed: ${error.message}. Please ensure the URL is accessible or paste the job description manually.`)
  }
}

export function parseJobDescription(text: string): {
  title: string
  company: string
  description: string
  location?: string
} {
  // Simple parser for manually pasted descriptions
  const lines = text.split('\n').map(l => l.trim()).filter(l => l)
  
  return {
    title: lines[0] || 'Job Posting',
    company: lines.find(l => l.toLowerCase().includes('company')) || 'Company',
    description: text,
    location: lines.find(l => l.toLowerCase().includes('location')) || undefined,
  }
}

export interface LinkedInProfile {
  name: string
  headline?: string
  location?: string
  email?: string
  phone?: string
  linkedinUrl?: string
  summary?: string
  experience: Array<{
    title: string
    company: string
    location?: string
    startDate?: string
    endDate?: string
    description?: string
    duration?: string
  }>
  education: Array<{
    school: string
    degree?: string
    field?: string
    startDate?: string
    endDate?: string
    description?: string
  }>
  skills: string[]
  projects?: Array<{
    name: string
    description?: string
    url?: string
  }>
  certifications?: Array<{
    name: string
    issuer?: string
    date?: string
  }>
}

export async function scrapeLinkedInProfile(url: string): Promise<LinkedInProfile> {
  try {
    // Normalize LinkedIn URL
    let profileUrl = url.trim()
    if (!profileUrl.startsWith('http')) {
      profileUrl = `https://${profileUrl}`
    }
    if (!profileUrl.includes('linkedin.com/in/')) {
      throw new Error('Invalid LinkedIn profile URL. Expected format: https://linkedin.com/in/username')
    }

    let response: Response
    try {
      response = await fetch(profileUrl, {
        headers: {
          'User-Agent': getRandomUserAgent(),
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
        },
      })
    } catch (fetchError: any) {
      throw new Error(`Network error while fetching LinkedIn profile: ${fetchError.message || 'Unknown error'}. LinkedIn may be blocking automated requests.`)
    }

    // Validate response status code
    if (!response || typeof response.status !== 'number') {
      throw new Error('Invalid response from LinkedIn. LinkedIn may be blocking automated scraping.')
    }

    if (response.status < 200 || response.status >= 600) {
      throw new Error(`Invalid HTTP status code: ${response.status}. LinkedIn may be blocking automated scraping.`)
    }

    if (!response.ok) {
      throw new Error(`Failed to fetch LinkedIn profile: ${response.status}. LinkedIn may require authentication or the profile may be private.`)
    }

    let html: string
    try {
      html = await response.text()
    } catch (textError: any) {
      throw new Error(`Failed to read LinkedIn profile content: ${textError.message || 'Unknown error'}`)
    }
    
    // Check if LinkedIn is showing a login page or blocking access
    if (!html || html.length < 100) {
      throw new Error('Received invalid response from LinkedIn. The profile may be private or LinkedIn may be blocking access.')
    }
    
    if (html.includes('Sign In') || html.includes('authwall') || html.includes('challenge') || html.includes('security check')) {
      throw new Error('LinkedIn profile requires authentication. Please ensure the profile is publicly accessible. Note: LinkedIn may block automated scraping - consider using LinkedIn\'s public profile export feature or manually entering your information.')
    }
    
    const $ = cheerio.load(html)

    // Extract profile information
    const profile: LinkedInProfile = {
      name: '',
      experience: [],
      education: [],
      skills: [],
      projects: [],
      certifications: [],
    }

    // Extract name
    profile.name = $('h1.text-heading-xlarge').text().trim() || 
                   $('h1.pv-text-details__left-panel').text().trim() ||
                   $('h1[class*="name"]').text().trim() ||
                   'Your Name'

    // Extract headline
    profile.headline = $('.text-body-medium.break-words').first().text().trim() ||
                      $('[class*="headline"]').first().text().trim()

    // Extract location
    profile.location = $('.text-body-small.inline.t-black--light.break-words').first().text().trim() ||
                      $('[class*="location"]').first().text().trim()

    // Extract summary/about
    profile.summary = $('section[data-section="summary"] .pv-shared-text-with-see-more').text().trim() ||
                     $('[class*="summary"]').text().trim()

    // Extract experience
    $('section[data-section="experience"] li, [class*="experience"] li').each((_, el) => {
      const $el = $(el)
      const title = $el.find('h3, [class*="title"]').first().text().trim()
      const company = $el.find('[class*="company"], [class*="organization"]').first().text().trim()
      const location = $el.find('[class*="location"]').first().text().trim()
      const dateRange = $el.find('[class*="date"], [class*="time"]').first().text().trim()
      const description = $el.find('[class*="description"], [class*="details"]').text().trim()

      if (title && company) {
        const dates = parseDateRange(dateRange)
        profile.experience.push({
          title,
          company,
          location,
          startDate: dates.start,
          endDate: dates.end,
          duration: dateRange,
          description,
        })
      }
    })

    // Extract education
    $('section[data-section="education"] li, [class*="education"] li').each((_, el) => {
      const $el = $(el)
      const school = $el.find('h3, [class*="school"], [class*="university"]').first().text().trim()
      const degree = $el.find('[class*="degree"], [class*="field"]').first().text().trim()
      const dateRange = $el.find('[class*="date"], [class*="time"]').first().text().trim()
      const description = $el.find('[class*="description"]').text().trim()

      if (school) {
        const dates = parseDateRange(dateRange)
        profile.education.push({
          school,
          degree,
          startDate: dates.start,
          endDate: dates.end,
          description,
        })
      }
    })

    // Extract skills
    $('section[data-section="skills"] span, [class*="skill"] span').each((_, el) => {
      const skill = $(el).text().trim()
      if (skill && skill.length > 1 && skill.length < 50) {
        profile.skills.push(skill)
      }
    })

    // Extract projects
    $('section[data-section="projects"] li, [class*="project"] li').each((_, el) => {
      const $el = $(el)
      const name = $el.find('h3, [class*="name"]').first().text().trim()
      const description = $el.find('[class*="description"]').text().trim()
      const url = $el.find('a').attr('href') || ''

      if (name) {
        profile.projects!.push({
          name,
          description,
          url: url.startsWith('http') ? url : url ? `https://linkedin.com${url}` : undefined,
        })
      }
    })

    // Extract certifications
    $('section[data-section="certifications"] li, [class*="certification"] li').each((_, el) => {
      const $el = $(el)
      const name = $el.find('h3, [class*="name"]').first().text().trim()
      const issuer = $el.find('[class*="issuer"]').first().text().trim()
      const date = $el.find('[class*="date"]').first().text().trim()

      if (name) {
        profile.certifications!.push({
          name,
          issuer,
          date,
        })
      }
    })

    profile.linkedinUrl = profileUrl

    return profile
  } catch (error: any) {
    // Return a basic profile structure if scraping fails
    const errorMessage = error?.message || String(error) || 'Unknown error'
    throw new Error(`LinkedIn scraping failed: ${errorMessage}. Please ensure the profile URL is correct and publicly accessible.`)
  }
}

function parseDateRange(dateRange: string): { start?: string; end?: string } {
  if (!dateRange) return {}
  
  // Try to parse formats like "Jan 2020 - Present" or "2020 - 2023"
  const parts = dateRange.split('-').map(p => p.trim())
  if (parts.length >= 2) {
    return {
      start: parts[0] || undefined,
      end: parts[1] === 'Present' ? 'Present' : parts[1] || undefined,
    }
  }
  
  return { start: dateRange }
}

