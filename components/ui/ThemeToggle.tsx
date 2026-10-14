'use client'

import { useTheme } from '@/components/providers/ThemeProvider'
import { Sun, Moon } from 'lucide-react'
import { cn } from '@/lib/cn'

export default function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, toggleTheme } = useTheme()
  const isDark = resolvedTheme === 'dark'

  return (
    <button
      type="button"
      onClick={toggleTheme}
      className={cn(
        'sticker sticker-surface relative flex h-9 w-9 cursor-pointer items-center justify-center shadow-sticker-sm',
        className
      )}
      aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      <Sun
        size={16}
        strokeWidth={2.5}
        className={cn('absolute transition-[opacity,transform] duration-500', isDark ? 'rotate-90 scale-0 opacity-0' : 'rotate-0 scale-100 opacity-100 text-brand')}
        aria-hidden="true"
      />
      <Moon
        size={16}
        strokeWidth={2.5}
        className={cn('absolute transition-[opacity,transform] duration-500', isDark ? 'rotate-0 scale-100 opacity-100 text-brand' : '-rotate-90 scale-0 opacity-0')}
        aria-hidden="true"
      />
    </button>
  )
}
