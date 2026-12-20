import { useRef, useCallback } from 'react'
import { useScrollProgress, range } from '../../hooks/useScrollProgress'
import wk01 from '../../assets/review/wk01.webp'
import wk04 from '../../assets/review/wk04.webp'
import wk05 from '../../assets/review/wk05.webp'
import wk07 from '../../assets/review/wk07.webp'
import wk09 from '../../assets/review/wk09.webp'
import wk10 from '../../assets/review/wk10.webp'

// 26T3 posters with the text painted out. Questions are verbatim from each
// week's handout (week 7 had no handout uploaded).
const REEL = [
  { week: 9,  src: wk09, title: 'Is Language Just Noises?',
    q: 'Is a question meaningless if we do not know how to answer it?' },
  { week: 5,  src: wk05, title: 'What Makes Something Beautiful?',
    q: 'Could something be beautiful even if nobody finds it beautiful?' },
  { week: 4,  src: wk04, title: 'Should Your Genes Be Eliminated?',
    q: 'If we could eliminate all genetic flaws and human vulnerabilities, would doing so destroy our capacity for empathy and unconditional love?' },
  { week: 7,  src: wk07, title: 'Is Abortion Murder?' },
  { week: 1,  src: wk01, title: 'Is War Ever Just?',
    q: 'Are there any actions that should never be permitted in war, even if they could end the war sooner and save lives?' },
  { week: 10, src: wk10, title: 'Should We Reintroduce the Death Penalty?',
    q: 'By executing a captive and defenseless prisoner, do we admit moral failure by permanently giving up on the possibility of their rehabilitation?' },
]

/**
 * Term in review: a pinned reel that slides sideways as you scroll down.
 * The panel nearest the centre comes into focus; the rest sit back in shadow.
 */
export default function TermReel({ term = '26T3' }) {
  const runway = useRef(null)
  const track  = useRef(null)
  const panels = useRef([])
  const shades = useRef([])
  const arts   = useRef([])

  const onFrame = useCallback(p => {
    const vw = window.innerWidth
    const el = track.current
    const travel = Math.max(0, el.scrollWidth - vw)
    el.style.transform = `translate3d(${-range(p, 0.04, 0.96) * travel}px, 0, 0)`

    panels.current.forEach((panel, i) => {
      if (!panel) return
      const r = panel.getBoundingClientRect()
      const d = Math.min(1, Math.abs(r.left + r.width / 2 - vw / 2) / (vw * 0.6))
      panel.style.transform = `scale(${1 - d * 0.08})`
      shades.current[i].style.opacity = 0.15 + d * 0.65
      arts.current[i].style.transform = `translate3d(${(r.left + r.width / 2 - vw / 2) / vw * -6}%, 0, 0) scale(1.14)`
    })
  }, [])

  const reduced = useScrollProgress(runway, onFrame, { smoothing: 0.12 })

  return (
    <section
      ref={runway}
      className="relative bg-black"
      style={{ height: reduced ? 'auto' : `${REEL.length * 55 + 60}vh` }}
      aria-label={`${term} in review`}
    >
      <div className={reduced ? 'py-24 overflow-x-auto' : 'sticky-stage flex flex-col justify-center short:pt-14'}>
        <div className="max-w-7xl w-full mx-auto px-6 md:px-12 mb-8 md:mb-10 short:mb-4 flex items-end justify-between gap-6">
          <div>
            <p className="font-display text-[11px] tracking-[0.4em] text-accentText uppercase mb-3 short:hidden">{term} in review</p>
            <h2 className="font-serif text-4xl md:text-6xl short:text-3xl text-secondary tracking-[-0.02em] leading-none">
              What we argued about.
            </h2>
          </div>
          <p className="hidden md:block font-sans text-[11px] tracking-[0.3em] uppercase text-muted">Keep scrolling →</p>
        </div>

        <div ref={track} className="flex gap-6 md:gap-10 px-6 md:px-[12vw] w-max will-change-transform">
          {REEL.map((item, i) => (
            <article
              key={item.week}
              ref={el => (panels.current[i] = el)}
              className="relative w-[74vw] sm:w-[52vw] md:w-[30vw] lg:w-[26vw] short:w-[62vw] short:flex short:items-center short:gap-5 shrink-0 origin-center"
            >
              <div className="relative aspect-[4/5] max-h-[58dvh] md:max-h-[62dvh] short:h-[58dvh] short:shrink-0 overflow-hidden bg-shade2">
                <img
                  ref={el => (arts.current[i] = el)}
                  src={item.src}
                  alt=""
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 w-full h-full object-cover will-change-transform"
                />
                <div ref={el => (shades.current[i] = el)} className="absolute inset-0 bg-black" style={{ opacity: 0.5 }} />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                <div className="absolute bottom-0 inset-x-0 p-5 md:p-6 short:p-3">
                  <p className="font-display text-[10px] tracking-[0.35em] text-secondary/80 uppercase mb-2">Week {item.week}</p>
                  <h3 className="font-serif italic text-2xl md:text-3xl short:text-lg text-secondary leading-tight">{item.title}</h3>
                </div>
              </div>
              {item.q && (
                <p className="mt-4 font-serif text-base md:text-lg text-secondary/75 leading-snug max-w-[40ch]">
                  “{item.q}”
                </p>
              )}
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
