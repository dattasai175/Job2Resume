import React from 'react'
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer'

const styles = StyleSheet.create({
  page: {
    padding: 40,
    fontSize: 10,
    fontFamily: 'Helvetica',
    color: '#000000',
  },
  header: {
    marginBottom: 20,
    borderBottom: '1 solid #000000',
    paddingBottom: 10,
  },
  name: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#000000',
  },
  contactInfo: {
    fontSize: 9,
    marginBottom: 3,
    color: '#000000',
  },
  section: {
    marginTop: 12,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    marginBottom: 6,
    color: '#000000',
    textTransform: 'uppercase',
  },
  text: {
    marginBottom: 4,
    lineHeight: 1.4,
    color: '#000000',
  },
  bulletItem: {
    marginBottom: 3,
    marginLeft: 10,
    lineHeight: 1.4,
    color: '#000000',
  },
})

export function PDFDocument({ content }: { content: any }) {
  // Ensure content is an object with safe defaults
  const safeContent = content && typeof content === 'object' ? content : {}
  
  // Ensure all values are strings to avoid React error #31
  // Use explicit type checking and conversion
  const name = safeContent.name != null ? String(safeContent.name) : 'Your Name'
  const email = safeContent.email != null ? String(safeContent.email) : 'email@example.com'
  const phone = safeContent.phone != null ? String(safeContent.phone) : '+1 (555) 000-0000'
  const textContent = safeContent.content != null || safeContent.markdown != null 
    ? String(safeContent.content || safeContent.markdown || '') 
    : ''
  
  // Safely get sections array - filter out any React elements
  let sections: any[] = []
  if (Array.isArray(safeContent.sections)) {
    sections = safeContent.sections.filter((s: any) => {
      if (s == null) return false
      if (typeof s !== 'object') return false
      if (s.$$typeof) return false // React element
      if (typeof s === 'function') return false
      return true
    })
  }

  // Use JSX but ensure all children are primitives or valid React elements
  // Double-check all text values are strings (not React elements)
  const safeName = typeof name === 'string' ? name : String(name || 'Your Name')
  const safeEmail = typeof email === 'string' ? email : String(email || 'email@example.com')
  const safePhone = typeof phone === 'string' ? phone : String(phone || '+1 (555) 000-0000')
  const safeTextContent = typeof textContent === 'string' ? textContent : String(textContent || '')
  
  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View style={styles.header}>
          <Text style={styles.name}>{safeName}</Text>
          <Text style={styles.contactInfo}>{safePhone}</Text>
          <Text style={styles.contactInfo}>{safeEmail}</Text>
        </View>
        {sections.map((section: any, i: number) => {
          if (!section || typeof section !== 'object') return null
          
          // Ensure all values are strings - handle null/undefined and filter React elements
          let title = ''
          if (section.title != null) {
            if (typeof section.title === 'object' && section.title.$$typeof) {
              console.warn('React element found in section.title, skipping')
              return null
            }
            title = String(section.title)
          }
          
          let sectionContent = ''
          if (section.content != null) {
            if (typeof section.content === 'object' && section.content.$$typeof) {
              console.warn('React element found in section.content, skipping')
              return null
            }
            sectionContent = String(section.content)
          }
          
          // Process items - ensure they're all strings
          const processedItems: string[] = []
          if (Array.isArray(section.items)) {
            for (const item of section.items) {
              if (item == null) continue
              let itemStr = ''
              if (typeof item === 'string') {
                itemStr = item
              } else if (typeof item === 'number' || typeof item === 'boolean') {
                itemStr = String(item)
              } else if (typeof item === 'object') {
                // Check if it's a React element
                if (item.$$typeof) {
                  console.warn('React element found in items, skipping')
                  continue
                }
                try {
                  itemStr = JSON.stringify(item)
                } catch {
                  itemStr = String(item)
                }
              } else {
                itemStr = String(item)
              }
              if (itemStr) processedItems.push(itemStr)
            }
          }
          
          // Only render section if it has content
          if (!title && !sectionContent && processedItems.length === 0) return null
          
          // Ensure all text values are strings before rendering - no objects allowed
          let safeTitle = ''
          if (title && typeof title === 'string') {
            safeTitle = title
          } else if (title != null) {
            // If it's not a string, convert it but check for React elements first
            if (typeof title === 'object' && (title as any).$$typeof) {
              console.warn('React element detected in title, skipping section')
              return null
            }
            safeTitle = String(title)
          }
          
          let safeSectionContent = ''
          if (sectionContent && typeof sectionContent === 'string') {
            safeSectionContent = sectionContent
          } else if (sectionContent != null) {
            if (typeof sectionContent === 'object' && (sectionContent as any).$$typeof) {
              console.warn('React element detected in sectionContent, skipping')
              return null
            }
            safeSectionContent = String(sectionContent)
          }
          
          // Render directly in JSX without building arrays - @react-pdf/renderer may not handle arrays well
          return (
            <View key={i} style={styles.section}>
              {safeTitle ? <Text style={styles.sectionTitle}>{safeTitle}</Text> : null}
              {safeSectionContent ? <Text style={styles.text}>{safeSectionContent}</Text> : null}
              {processedItems
                .filter((item: string) => item && typeof item === 'string')
                .map((item: string, j: number) => (
                  <Text key={j} style={styles.bulletItem}>• {item}</Text>
                ))}
            </View>
          )
        })}
        {safeTextContent ? <Text style={styles.text}>{safeTextContent}</Text> : null}
      </Page>
    </Document>
  )
}

