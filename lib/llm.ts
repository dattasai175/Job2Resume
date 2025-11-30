interface ResumeVariant {
  name: string
  content: string
  markdown: string
  sections?: Array<{ title: string; content?: string; items?: string[] }>
}

interface GeneratedResumes {
  ats: ResumeVariant
  tech: ResumeVariant
  design: ResumeVariant
  onepage: ResumeVariant
  startup: ResumeVariant
  cover: { content: string; markdown: string }
}

const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions'
const GROK_API_URL = 'https://api.x.ai/v1/chat/completions'
const HUGGINGFACE_API_URL = 'https://api-inference.huggingface.co/models/meta-llama/Llama-3.1-8B-Instruct'

async function callLLM(prompt: string, systemPrompt: string): Promise<string> {
  const apiKey = process.env.DEEPSEEK_API_KEY || process.env.GROK_API_KEY || process.env.HUGGINGFACE_API_KEY
  const provider = process.env.DEEPSEEK_API_KEY ? 'deepseek' : process.env.GROK_API_KEY ? 'grok' : 'huggingface'

  if (!apiKey) {
    // No API key - use mock data immediately
    console.warn('No LLM API key found. Using mock data. Add your API key to .env.local to generate real resumes.')
    return generateMockResponse(prompt)
  }

  try {
    let response: Response

    if (provider === 'deepseek') {
      response = await fetch(DEEPSEEK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'deepseek-chat',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      })
    } else if (provider === 'grok') {
      // Grok API - using grok-3 (grok-beta was deprecated on 2025-09-15)
      response = await fetch(GROK_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model: 'grok-3', // Updated: grok-beta was deprecated, use grok-3
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: prompt },
          ],
          temperature: 0.7,
          max_tokens: 2000,
        }),
      })
    } else {
      // HuggingFace
      response = await fetch(HUGGINGFACE_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          inputs: `<|system|>\n${systemPrompt}<|end|>\n<|user|>\n${prompt}<|end|>\n<|assistant|>\n`,
          parameters: {
            max_new_tokens: 2000,
            temperature: 0.7,
          },
        }),
      })
    }

    // Check response status - if not OK, fall back to mock data
    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error')
      console.warn(`LLM API error (${response.status}): ${errorText.substring(0, 200)}. Falling back to mock data.`)
      return generateMockResponse(prompt)
    }

    const data = await response.json()

    if (provider === 'huggingface') {
      return data[0]?.generated_text || generateMockResponse(prompt)
    } else {
      return data.choices[0]?.message?.content || generateMockResponse(prompt)
    }
  } catch (error: any) {
    // Network errors, timeouts, etc. - always fall back gracefully
    console.warn('LLM API call failed:', error.message || error)
    console.warn('Falling back to mock data. To use real LLM, add your API key to .env.local')
    return generateMockResponse(prompt)
  }
}

function generateMockResponse(prompt: string): string {
  // Mock response for development/demo
  // This is used when API calls fail or no API key is provided
  if (prompt.includes('ATS') || prompt.includes('ATS-optimized')) {
    return `John Doe
+1 (555) 000-0000
email@example.com
linkedin.com/in/johndoe

EDUCATION

Bachelor of Science in Computer Science
University Name, City, State
Graduation: May 2018
- Relevant Coursework: Data Structures, Algorithms, Database Systems, Software Engineering
- GPA: 3.8/4.0

SKILLS

- Programming Languages: JavaScript, TypeScript, Python, Java
- Frameworks: React, Next.js, Node.js, Express
- Cloud & DevOps: AWS, Docker, Kubernetes, CI/CD
- Databases: PostgreSQL, MongoDB, Redis
- Tools: Git, Visual Studio Code, Eclipse

EXPERIENCE

Senior Software Engineer | Tech Corp | 2020-Present
- Developed scalable web applications using React and Node.js, serving 100K+ users
- Led team of 5 engineers in agile environment, improving deployment frequency by 40%
- Architected microservices infrastructure reducing latency by 30%
- Implemented CI/CD pipelines reducing deployment time from 2 hours to 15 minutes

Software Engineer | StartupXYZ | 2018-2020
- Built RESTful APIs handling 1M+ requests daily
- Collaborated with design team to implement responsive UI components
- Optimized database queries improving page load times by 50%

PROJECTS

E-Commerce Platform | Personal Project | 2019-2020
- Designed and developed full-stack e-commerce application using React and Node.js
- Implemented payment processing and order management system
- Deployed on AWS with auto-scaling capabilities`
  } else if (prompt.includes('Tech') || prompt.includes('tech-heavy')) {
    return `# Jane Smith
jane.smith@email.com | +1 (555) 111-2222 | github.com/janesmith

## Technical Expertise

**Languages & Frameworks**
- JavaScript/TypeScript (Expert) - 6+ years
- Python (Advanced) - 4+ years  
- Go, Rust (Proficient) - 2+ years
- React, Next.js, Vue.js - 5+ years
- Node.js, Express, FastAPI - 4+ years

**Infrastructure & Tools**
- AWS (EC2, S3, Lambda, CloudFormation)
- Docker, Kubernetes, Terraform
- PostgreSQL, MongoDB, Redis, Elasticsearch
- Git, GitHub Actions, Jenkins
- Linux, Bash scripting

## Engineering Projects

**Distributed Systems Architecture** | 2022-Present
- Designed and implemented microservices architecture handling 10M+ requests/day
- Built event-driven system using Kafka reducing processing latency by 60%
- Implemented distributed caching layer improving response times by 45%

**Open Source Contributions**
- Maintainer of popular npm package (50K+ weekly downloads)
- Contributor to React ecosystem libraries
- Published technical blog posts with 100K+ views`
  } else if (prompt.includes('Design') || prompt.includes('design/creative')) {
    return `# Alex Johnson
alex@designportfolio.com | +1 (555) 222-3333 | behance.net/alexjohnson

## Creative Director & UI/UX Designer

Passionate designer with 7+ years creating beautiful, user-centered digital experiences. Specialized in brand identity, web design, and interactive prototypes.

## Design Skills
- UI/UX Design: Figma, Sketch, Adobe XD
- Prototyping: Framer, Principle, InVision
- Visual Design: Photoshop, Illustrator, After Effects
- Frontend: HTML/CSS, React, Framer Motion

## Portfolio Highlights

**E-commerce Platform Redesign** | 2023
- Led complete redesign increasing conversion rate by 35%
- Created design system used across 50+ pages
- Collaborated with engineering team on component library

**Mobile App Design** | 2022
- Designed iOS and Android apps with 500K+ downloads
- Created animated onboarding experience
- Established brand guidelines and design language`
  } else if (prompt.includes('One-Page') || prompt.includes('one-page')) {
    return `# Sarah Williams
sarah.williams@email.com | +1 (555) 333-4444 | linkedin.com/in/sarahwilliams

**Product Manager** | 5+ years building products users love

Led product strategy and execution for B2B SaaS platforms. Shipped features used by 50K+ businesses. Expert in user research, data analysis, and cross-functional collaboration.

**Key Achievements:** Increased user retention by 40% | Launched 3 major product features | Reduced churn by 25%

**Skills:** Product Strategy, User Research, Data Analysis, Agile, SQL, Figma, Jira

**Experience:** Senior PM @ TechCo (2020-Present) | PM @ Startup (2018-2020) | Analyst @ BigCorp (2016-2018)

**Education:** MBA, Business School | BS Computer Science, State University`
  } else if (prompt.includes('Startup') || prompt.includes('startup-focused')) {
    return `# Mike Chen
mike@startup.io | +1 (555) 444-5555 | github.com/mikechen

## Full-Stack Engineer & Startup Founder

Built 3 startups from 0 to 1. Expert at rapid prototyping, product-market fit, and scaling technical teams. Comfortable wearing multiple hats in fast-paced environments.

## Startup Experience

**Co-Founder & CTO** | MyStartup | 2021-Present
- Built MVP in 6 weeks, reached 10K users in 3 months
- Raised $2M seed round, grew team from 2 to 15
- Architected system handling 1M+ API calls/day
- Wore hats: engineer, product manager, designer, recruiter

**Technical Co-Founder** | PreviousStartup | 2019-2021
- Built marketplace platform connecting 5K+ vendors
- Implemented payment processing handling $500K+ monthly
- Exited via acquisition

**Skills:** React, Node.js, Python, AWS, PostgreSQL, Product Management, Fundraising`
  } else if (prompt.includes('cover letter') || prompt.includes('Cover Letter')) {
    return `Dear Hiring Manager,

I am writing to express my strong interest in the [Position Title] role at [Company Name]. With [X] years of experience in [relevant field], I am excited about the opportunity to contribute to your team.

In my current role at [Current Company], I have [key achievement or responsibility]. This experience has prepared me to [how you'll contribute]. I am particularly drawn to [Company Name] because of [specific reason related to company].

I would welcome the opportunity to discuss how my skills and experience align with your needs. Thank you for considering my application.

Sincerely,
[Your Name]`
  }
  
  return `# Professional Resume

## Summary
Experienced professional with a proven track record of success. Skilled in [relevant skills] with expertise in [key areas].

## Experience
**Current Role** | Company Name | Dates
- Key achievement or responsibility
- Impact or result

**Previous Role** | Company Name | Dates  
- Key achievement or responsibility
- Impact or result

## Skills
- Skill 1, Skill 2, Skill 3
- Skill 4, Skill 5, Skill 6

## Education
**Degree** | University Name | Year

---
*Note: This is mock data. Add your LLM API key to .env.local to generate real, tailored resumes.*`
}

export async function generateResumes(jobData: {
  title: string
  company: string
  description: string
  location?: string
  linkedinProfile?: any
}): Promise<GeneratedResumes> {
  // Build LinkedIn profile context if available
  let linkedinContext = ''
  if (jobData.linkedinProfile) {
    const profile = jobData.linkedinProfile
    linkedinContext = `\n\nUse the following information from the candidate's LinkedIn profile:\n`
    linkedinContext += `Name: ${profile.name || 'Not provided'}\n`
    if (profile.headline) linkedinContext += `Headline: ${profile.headline}\n`
    if (profile.location) linkedinContext += `Location: ${profile.location}\n`
    if (profile.summary) linkedinContext += `Summary: ${profile.summary}\n`
    
    if (profile.experience && profile.experience.length > 0) {
      linkedinContext += `\nExperience:\n`
      profile.experience.forEach((exp: any) => {
        linkedinContext += `- ${exp.title} at ${exp.company}`
        if (exp.duration) linkedinContext += ` (${exp.duration})`
        linkedinContext += `\n`
        if (exp.description) linkedinContext += `  ${exp.description}\n`
      })
    }
    
    if (profile.education && profile.education.length > 0) {
      linkedinContext += `\nEducation:\n`
      profile.education.forEach((edu: any) => {
        linkedinContext += `- ${edu.degree || ''} ${edu.field || ''} from ${edu.school}`
        if (edu.endDate) linkedinContext += ` (${edu.endDate})`
        linkedinContext += `\n`
      })
    }
    
    if (profile.skills && profile.skills.length > 0) {
      linkedinContext += `\nSkills: ${profile.skills.join(', ')}\n`
    }
    
    if (profile.projects && profile.projects.length > 0) {
      linkedinContext += `\nProjects:\n`
      profile.projects.forEach((proj: any) => {
        linkedinContext += `- ${proj.name}`
        if (proj.description) linkedinContext += `: ${proj.description}`
        linkedinContext += `\n`
      })
    }
    
    linkedinContext += `\nUse this LinkedIn information to create accurate and personalized resumes.`
  }

  const basePrompt = `Generate a professional resume tailored for this job posting. Format it with clear sections using ALL CAPS for section headers (e.g., EDUCATION, SKILLS, EXPERIENCE, PROJECTS). Use bullet points for details. Keep it clean and professional - no fancy formatting or graphics.

Job Details:
Title: ${jobData.title}
Company: ${jobData.company}
Location: ${jobData.location || 'Remote'}
Description: ${jobData.description.substring(0, 2000)}${linkedinContext}`

  // Check for easter eggs
  const isEasterEgg = jobData.title.toLowerCase().includes('clown') || 
                     jobData.title.toLowerCase().includes('meme lord')

  const systemPrompts = {
    ats: isEasterEgg 
      ? 'You are a hilarious resume generator. Create an absurdly funny resume.'
      : 'You are an ATS optimization expert. Create a professional resume optimized for Applicant Tracking Systems. Format it with clear sections: EDUCATION, SKILLS, EXPERIENCE, PROJECTS (use all caps for section headers). Use bullet points for details. Keep formatting clean and simple - no fancy graphics or colors. Include contact info at the top (name, phone, email, LinkedIn). Focus on relevant keywords from the job posting.',
    tech: 'You are a technical resume expert. Create a resume emphasizing technical skills, projects, and engineering achievements.',
    design: 'You are a creative resume designer. Create a visually-oriented resume highlighting design skills and creative projects.',
    onepage: 'You are a concise resume writer. Create a one-page resume that is minimal yet impactful.',
    startup: 'You are a startup-focused resume writer. Create a resume emphasizing agility, innovation, and startup experience.',
    cover: 'You are a cover letter expert. Write a compelling cover letter tailored to this specific job.',
  }

  const [ats, tech, design, onepage, startup, cover] = await Promise.all([
    callLLM(`${basePrompt}\n\nGenerate an ATS-optimized resume.`, systemPrompts.ats),
    callLLM(`${basePrompt}\n\nGenerate a tech-heavy resume.`, systemPrompts.tech),
    callLLM(`${basePrompt}\n\nGenerate a design/creative resume.`, systemPrompts.design),
    callLLM(`${basePrompt}\n\nGenerate a one-page minimal resume.`, systemPrompts.onepage),
    callLLM(`${basePrompt}\n\nGenerate a startup-focused resume.`, systemPrompts.startup),
    callLLM(`${basePrompt}\n\nGenerate a cover letter.`, systemPrompts.cover),
  ])

  return {
    ats: { name: 'ATS Resume', content: ats, markdown: ats, sections: parseResume(ats) },
    tech: { name: 'Tech Resume', content: tech, markdown: tech, sections: parseResume(tech) },
    design: { name: 'Design Resume', content: design, markdown: design, sections: parseResume(design) },
    onepage: { name: 'One-Page Resume', content: onepage, markdown: onepage, sections: parseResume(onepage) },
    startup: { name: 'Startup Resume', content: startup, markdown: startup, sections: parseResume(startup) },
    cover: { content: cover, markdown: cover },
  }
}

function parseResume(text: string): Array<{ title: string; content?: string; items?: string[] }> {
  const sections: Array<{ title: string; content?: string; items?: string[] }> = []
  const lines = text.split('\n')
  let currentSection: { title: string; content?: string; items?: string[] } | null = null

  for (const line of lines) {
    if (line.match(/^#{1,3}\s+/)) {
      if (currentSection) sections.push(currentSection)
      currentSection = { title: line.replace(/^#{1,3}\s+/, '').trim(), items: [] }
    } else if (line.trim().startsWith('-') || line.trim().startsWith('*')) {
      if (currentSection) {
        if (!currentSection.items) currentSection.items = []
        currentSection.items.push(line.replace(/^[-*]\s+/, '').trim())
      }
    } else if (line.trim() && currentSection) {
      if (!currentSection.content) currentSection.content = ''
      currentSection.content += line.trim() + ' '
    }
  }

  if (currentSection) sections.push(currentSection)
  return sections
}
