import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { TICKER_ITEMS } from '@/content/landing'
import { CTA } from '@/lib/cta'
import { cn } from '@/lib/cn'

function Track({ hidden }: { hidden?: boolean }) {
  return (
    <div
      className={cn(
        'flex shrink-0 items-center animate-marquee motion-reduce:animate-none',
        hidden ? 'motion-reduce:hidden' : 'motion-reduce:flex-wrap motion-reduce:justify-center motion-reduce:gap-y-2'
      )}
      aria-hidden={hidden || undefined}
    >
      {TICKER_ITEMS.map((item) => (
        <span key={item.label} className="flex items-center gap-7 pr-7">
          <span className="whitespace-nowrap font-mono text-sm font-bold uppercase tracking-label text-ink-fixed">{item.label}</span>
          <span className="h-2 w-2 shrink-0 bg-ink-fixed" aria-hidden="true" />
        </span>
      ))}
    </div>
  )
}

/** O único marquee da página: faixa laranja com as condições em mono. */
export function TickerStrip() {
  return (
    <section className="relative overflow-hidden border-b-2 border-ink bg-brand" aria-label="Condições">
      <div className="group flex items-stretch">
        <div className="flex min-h-[56px] flex-1 items-center overflow-hidden py-4 [&>div]:group-hover:[animation-play-state:paused]">
          <Track />
          <Track hidden />
        </div>
        <Link
          href="#sites"
          className="press hidden shrink-0 items-center gap-2 border-l-2 border-ink-fixed bg-ink-fixed px-7 font-mono text-xs font-bold uppercase tracking-label text-paper-fixed transition-colors hover:text-brand sm:flex"
        >
          {CTA.verModelos}
          <ArrowRight size={13} strokeWidth={3} aria-hidden="true" />
        </Link>
      </div>
    </section>
  )
}

export default TickerStrip
