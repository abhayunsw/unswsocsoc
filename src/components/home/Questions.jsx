import { useRef, useCallback } from 'react'
import { useScrollProgress } from '../../hooks/useScrollProgress'
import astronaut from '../../assets/layers/portrait-astronaut.webp'
import philosopher from '../../assets/layers/portrait-philosopher.webp'
import ascent from '../../assets/layers/portrait-ascent.webp'

const ITEMS = [
  {
    src: astronaut,
    alt: 'Oil painting of an astronaut gazing upward through his visor',
    numeral: 'I',
    question: 'Is there meaning beyond us?',
    field: 'Metaphysics · Existentialism',
    speed: -60,
  },
  {
    src: philosopher,
    alt: 'Oil portrait of an eighteenth-century philosopher among his books',
    numeral: 'II',
    question: 'What ought I to do?',
    field: 'Ethics · Kant',
    speed: 40,
    offset: 'md:mt-40',
  },
  {
    src: ascent,
    alt: 'A man climbs a staircase painted with sky toward a dark doorway',
    numeral: 'III',
    question: 'What can we truly know?',
    field: 'Epistemology · The Cave',
    speed: -20,
    offset: 'md:mt-16',
  },
]

/**
 * Act IV — three portraits drifting at different speeds, each paired with a
 * question. Captions are always visible; fine pointers get a hover flourish.
 */
export default function Questions() {
  const runway = useRef(null)
  const cols   = useRef([])

  const onFrame = useCallback(p => {
    const amp = window.innerWidth < 768 ? 0.35 : 1
    cols.current.forEach((el, i) => {
      if (el) el.style.transform = `translate3d(0, ${(p - 0.5) * ITEMS[i].speed * 2 * amp}px, 0)`
    })
  }, [])

  useScrollProgress(runway, onFrame, { smoothing: 0.1, through: true })

  return (
    <section ref={runway} className="bg-black px-6 md:px-12 py-24 md:py-40 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        <div className="max-w-2xl mb-16 md:mb-24">
          <p className="font-display text-[11px] tracking-[0.4em] text-accentText uppercase mb-4">III · The Questions We Ask</p>
          <h2 className="font-serif text-5xl md:text-7xl text-secondary tracking-[-0.02em] leading-[0.95]">
            Old questions.<br /><em className="text-secondary/80">New rooms.</em>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 short:grid-cols-3 gap-14 md:gap-10 short:gap-5">
          {ITEMS.map((item, i) => (
            <div key={item.numeral} className={item.offset ?? ''}>
              <figure ref={el => (cols.current[i] = el)} className="group will-change-transform">
                <div className="relative overflow-hidden aspect-[4/5] bg-shade2">
                  <img
                    src={item.src}
                    alt={item.alt}
                    loading="lazy"
                    decoding="async"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-[1200ms] ease-out [@media(hover:hover)]:group-hover:scale-[1.06]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
                  <span className="absolute top-4 left-5 font-display text-sm tracking-[0.3em] text-secondary/80">{item.numeral}</span>
                  <figcaption className="absolute bottom-0 inset-x-0 p-6 short:p-4 transition-transform duration-500 [@media(hover:hover)]:group-hover:-translate-y-2">
                    <p className="font-serif italic text-3xl lg:text-4xl short:text-xl text-secondary leading-tight">{item.question}</p>
                    <p className="font-sans text-[11px] tracking-[0.25em] uppercase text-secondary/75 mt-3">
                      {item.field}
                    </p>
                  </figcaption>
                </div>
              </figure>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
