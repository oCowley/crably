'use client'

import { useCallback, useState } from 'react'
import { ExternalLink, Globe } from 'lucide-react'
import { HudFrame } from '@/components/ui/HudFrame'
import { cn } from '@/lib/cn'

export function normalizeUrl(url: string): string {
  if (!url) return url
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

export function toDomain(url: string): string {
  try {
    return new URL(normalizeUrl(url)).hostname.replace(/^www\./, '')
  } catch {
    return url
  }
}

interface Props {
  url: string
  title?: string
  /** Altura visível do recorte, em px. */
  height?: number
  /** Largura "real" do site renderizado no iframe antes da escala. */
  frameWidth?: number
  className?: string
}

/**
 * Site externo em miniatura: iframe em 1280px escalado para caber no container,
 * dentro de um chrome de navegador. Sites que bloqueiam embed caem no fallback.
 */
export function IframePreview({ url, title, height = 200, frameWidth = 1280, className }: Props) {
  const [blocked, setBlocked] = useState(false)
  const [scale, setScale] = useState(0.25)
  const normalized = normalizeUrl(url)
  const domain = toDomain(url)

  const measure = useCallback(
    (el: HTMLDivElement | null) => {
      if (!el) return
      const ro = new ResizeObserver(([entry]) => {
        if (entry) setScale(Math.max(0.1, entry.contentRect.width / frameWidth))
      })
      ro.observe(el)
      return () => ro.disconnect()
    },
    [frameWidth]
  )

  return (
    <HudFrame
      url={domain}
      title={title}
      className={cn('group', className)}
      bodyClassName="p-0"
      actions={
        <a
          href={normalized}
          target="_blank"
          rel="noopener noreferrer"
          className="press flex h-7 w-7 items-center justify-center rounded-lg text-muted transition-colors hover:bg-foreground/5 hover:text-foreground"
          aria-label={`Abrir ${domain} em nova aba`}
        >
          <ExternalLink size={13} aria-hidden="true" />
        </a>
      }
    >
      <div ref={measure} className="relative overflow-hidden bg-inset" style={{ height }}>
        {!blocked ? (
          <iframe
            src={normalized}
            title={title || domain}
            loading="lazy"
            tabIndex={-1}
            aria-hidden="true"
            onError={() => setBlocked(true)}
            className="pointer-events-none absolute left-0 top-0 border-0"
            style={{ width: frameWidth, height: height / scale, transform: `scale(${scale})`, transformOrigin: 'top left' }}
          />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-muted">
            <Globe size={24} aria-hidden="true" />
            <p className="font-mono text-xs">{domain}</p>
          </div>
        )}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-surface to-transparent" aria-hidden="true" />
        <a
          href={normalized}
          target="_blank"
          rel="noopener noreferrer"
          className="absolute inset-0 flex items-center justify-center bg-overlay/0 opacity-0 transition-[opacity,background-color] duration-300 group-hover:bg-overlay/40 group-hover:opacity-100 focus-visible:bg-overlay/40 focus-visible:opacity-100"
        >
          <span className="sticker sticker-surface sticker-md gap-1.5">
            <ExternalLink size={13} aria-hidden="true" />
            Abrir site
          </span>
        </a>
      </div>
    </HudFrame>
  )
}

export default IframePreview
