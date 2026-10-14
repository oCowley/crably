import { ExternalLink, Globe } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { IconTile } from '@/components/ui/IconTile'

interface Props {
  url: string
  label?: string
}

function normalize(url: string) {
  return /^https?:\/\//i.test(url) ? url : `https://${url}`
}

/** Tile cobalt (tech) com o link de preview/deploy. */
export function DeployPreviewCard({ url, label = 'Preview em tempo real' }: Props) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-cobalt/25 bg-cobalt/10 p-4">
      <IconTile icon={Globe} tone="cobalt" size="sm" />
      <div className="min-w-0 flex-1">
        <p className="type-label text-cobalt">{label}</p>
        <p className="mt-0.5 truncate font-mono text-sm text-foreground">{url}</p>
      </div>
      <Button size="sm" variant="secondary" href={normalize(url)} external iconRight={ExternalLink}>
        Abrir
      </Button>
    </div>
  )
}

export default DeployPreviewCard
