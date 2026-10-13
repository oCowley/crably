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
        'press relative flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-surface/50 backdrop-blur-sm cursor-pointer',
        'transition-[border-color,background-color] duration-300 hover:border-brand/30 hover:bg-elevated',
        className
      )}
      aria-label={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
    >
      <Sun
        size={16}
        className={cn(
          'absolute transition-[opacity,transform] duration-500',
          isDark ? 'opacity-0 rotate-90 scale-0' : 'opacity-100 rotate-0 scale-100 text-sun-text'
        )}
        aria-hidden="true"
      />
      <Moon
        size={16}
        className={cn(
          'absolute transition-[opacity,transform] duration-500',
          isDark ? 'opacity-100 rotate-0 scale-100 text-cobalt' : 'opacity-0 -rotate-90 scale-0'
        )}
        aria-hidden="true"
      />
    </button>
  )
}
