import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { Sticker } from '@/components/ui/Sticker'
import { TICKER_ITEMS } from '@/content/landing'
import { CTA } from '@/lib/cta'

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <div
      className={`flex shrink-0 items-center gap-8 pr-8 animate-marquee motion-reduce:animate-none ${hidden ? 'motion-reduce:hidden' : 'motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-3 motion-reduce:pr-0'}`}
      aria-hidden={hidden || undefined}
    >
      {TICKER_ITEMS.map((item) => (
        <Sticker key={item.label} tone={item.tone} size="sm">
          {item.label}
        </Sticker>
      ))}
    </div>
  )
}

/** O único marquee da página: a faixa de condições, agora em stickers. */
export function TickerStrip() {
  return (
    <section className="relative overflow-hidden bg-inset" aria-label="Condições">
      <div className="hairline-glow" />
      <div className="group flex items-center">
        <div className="flex min-h-[60px] flex-1 items-center overflow-hidden py-3 [&>div]:group-hover:[animation-play-state:paused]">
          <Track />
          <Track hidden />
        </div>
        <Link
          href="#sites"
          className="press hidden h-[60px] shrink-0 items-center gap-1.5 border-l border-border bg-inset px-6 font-mono text-xs uppercase tracking-mono text-brand-ink transition-colors hover:text-brand sm:flex"
        >
          {CTA.verModelos}
          <ArrowRight size={12} aria-hidden="true" />
        </Link>
      </div>
      <div className="hairline-glow" />
    </section>
  )
}

export default TickerStrip
