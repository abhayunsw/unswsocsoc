import { useRef, useCallback } from 'react'
import { useScrollProgress, range } from '../../hooks/useScrollProgress'
import defiance from '../../assets/layers/portrait-defiance.webp'

const LINE = 'The unexamined life is not worth living.'
const WORDS = LINE.split(' ')

/**
 * Act II — out of the arch and into the light. A parchment section where the
 * Apology line is read into being word by word as you scroll, beside a
 * glaring face that drifts inside its frame.
 */
export default function Manifesto() {
  const runway = useRef(null)
  const words  = useRef([])
  const image  = useRef(null)
  const ask    = useRef(null)

  const onFrame = useCallback(p => {
    const r = range(p, 0, 0.38)
    words.current.forEach((el, i) => {
      if (!el) return
      const w = range(r * WORDS.length, i, i + 1)
      el.style.opacity = 0.14 + w * 0.86
      el.style.transform = `translate3d(0, ${(1 - w) * 0.18}em, 0)`
    })
    image.current.style.transform = `translate3d(0, ${(p - 0.5) * -14}%, 0) scale(1.18)`
    const a = range(p, 0.36, 0.52)
    ask.current.style.opacity = a
    ask.current.style.transform = `translate3d(0, ${(1 - a) * 20}px, 0)`
  }, [])

  const reduced = useScrollProgress(runway, onFrame)

  return (
    <section ref={runway} className={`relative bg-[#fffaf9] text-black ${reduced ? '' : 'h-[150vh]'}`}>
      <div className={reduced ? 'py-24' : 'sticky-stage flex items-center'}>
        <div className="max-w-7xl mx-auto w-full px-6 md:px-12 grid grid-cols-1 md:grid-cols-[1.25fr_1fr] gap-8 md:gap-16 items-center short:grid-cols-[1.7fr_1fr] short:gap-8 short:pt-16">

          {/* Portrait — first on mobile, right on desktop */}
          <figure className="md:order-2 short:order-2 relative h-[34dvh] md:h-[72dvh] short:h-[70dvh] overflow-hidden bg-black">
            <img
              ref={image}
              src={defiance}
              alt="Oil painting: a figure with wild auburn hair glares over a raised forearm"
              className="absolute inset-0 w-full h-full object-cover object-[50%_30%] will-change-transform"
              loading="lazy"
              decoding="async"
            />
          </figure>

          <div className="md:order-1 short:order-1">
            <p className="font-display text-[11px] tracking-[0.4em] uppercase text-burgundy mb-6 md:mb-10 short:mb-3">
              I · The Examined Life
            </p>

            <p className="sr-only">{LINE}</p>
            <h2
              aria-hidden="true"
              className="font-serif italic text-black leading-[1.02] tracking-[-0.02em] short:!text-[2rem]"
              style={{ fontSize: 'clamp(2.4rem, 6.2vw, 6.25rem)' }}
            >
              {WORDS.map((w, i) => (
                <span
                  key={i}
                  ref={el => (words.current[i] = el)}
                  className="inline-block mr-[0.22em] will-change-transform"
                  style={{ opacity: reduced ? 1 : 0.14 }}
                >
                  {w}
                </span>
              ))}
            </h2>

            <div ref={ask} className="mt-8 md:mt-12 short:mt-3 max-w-[52ch]" style={{ opacity: reduced ? 1 : 0 }}>
              <p className="font-display text-xs tracking-[0.3em] uppercase text-burgundy mb-3">Socrates, in Plato's <em className="not-italic">Apology</em></p>
              <p className="font-serif text-xl md:text-2xl text-black/80 leading-relaxed short:text-base short:leading-snug">
                Every week we sit in a circle and pull one idea apart to see if it
                holds up. No lectures and no prerequisites. Bring a question, or just
                come and listen.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Back into the dark */}
      <div className="absolute bottom-0 inset-x-0 h-40 bg-gradient-to-b from-transparent to-black pointer-events-none" />
    </section>
  )
}
