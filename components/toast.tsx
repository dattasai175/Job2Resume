'use client'

import { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { CheckCircle2 } from 'lucide-react'

let toastId = 0
const toasts: Array<{ id: number; message: string }> = []
const listeners: Array<() => void> = []

export function showToast(message: string) {
  const id = toastId++
  toasts.push({ id, message })
  listeners.forEach(listener => listener())
  setTimeout(() => {
    const index = toasts.findIndex(t => t.id === id)
    if (index > -1) {
      toasts.splice(index, 1)
      listeners.forEach(listener => listener())
    }
  }, 3000)
}

export function ToastContainer() {
  const [toastList, setToastList] = useState<Array<{ id: number; message: string }>>([])

  useEffect(() => {
    const update = () => setToastList([...toasts])
    listeners.push(update)
    update()
    return () => {
      const index = listeners.indexOf(update)
      if (index > -1) listeners.splice(index, 1)
    }
  }, [])

  return (
    <div className="fixed top-4 right-4 z-[10000] space-y-2">
      <AnimatePresence>
        {toastList.map(toast => (
          <motion.div
            key={toast.id}
            initial={{ opacity: 0, y: -20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="glass-strong rounded-lg px-4 py-3 flex items-center gap-2 min-w-[200px]"
          >
            <CheckCircle2 className="w-5 h-5 text-green-400 flex-shrink-0" />
            <span className="text-sm text-white">{toast.message}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

