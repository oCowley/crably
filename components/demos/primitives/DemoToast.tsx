'use client'

import { useEffect } from 'react'
import { AnimatePresence } from 'motion/react'
import * as m from 'motion/react-m'
import { CheckCircle2 } from 'lucide-react'
import { springs } from '@/lib/motion'

interface Props {
  message: string | null
  onDone: () => void
  duration?: number
}

/** Toast interno do demo (fica dentro do frame, não no site da Crably). */
export function DemoToast({ message, onDone, duration = 2600 }: Props) {
  useEffect(() => {
    if (!message) return
    const t = setTimeout(onDone, duration)
    return () => clearTimeout(t)
  }, [message, onDone, duration])

  return (
    <AnimatePresence>
      {message && (
        <m.div
          role="status"
          initial={{ opacity: 0, y: 12, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1, transition: springs.smooth }}
          exit={{ opacity: 0, y: 12, scale: 0.96, transition: springs.exit }}
          className="pointer-events-none absolute bottom-4 left-1/2 z-(--z-raised) flex -translate-x-1/2 items-center gap-2 rounded-xl border border-border bg-surface px-4 py-2.5 text-sm font-medium text-foreground shadow-card-hover"
        >
          <CheckCircle2 size={16} className="text-(--demo-accent)" aria-hidden="true" />
          {message}
        </m.div>
      )}
    </AnimatePresence>
  )
}
