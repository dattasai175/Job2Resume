'use client'

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'

interface TerminalProps {
  message: string
}

export function Terminal({ message }: TerminalProps) {
  const [displayedText, setDisplayedText] = useState('')
  const [showCursor, setShowCursor] = useState(true)

  useEffect(() => {
    setDisplayedText('')
    let index = 0
    const interval = setInterval(() => {
      if (index < message.length) {
        setDisplayedText(message.slice(0, index + 1))
        index++
      } else {
        clearInterval(interval)
      }
    }, 50)

    return () => clearInterval(interval)
  }, [message])

  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setShowCursor(prev => !prev)
    }, 500)
    return () => clearInterval(cursorInterval)
  }, [])

  return (
    <div className="glass-strong rounded-2xl p-8 max-w-2xl w-full mx-4">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-3 h-3 rounded-full bg-red-500" />
        <div className="w-3 h-3 rounded-full bg-yellow-500" />
        <div className="w-3 h-3 rounded-full bg-green-500" />
        <span className="ml-4 text-sm text-gray-400">terminal</span>
      </div>
      <div className="font-mono text-green-400 text-lg">
        <span>{displayedText}</span>
        <span className={`terminal-cursor ${showCursor ? 'opacity-100' : 'opacity-0'}`}>
          ▊
        </span>
      </div>
    </div>
  )
}

