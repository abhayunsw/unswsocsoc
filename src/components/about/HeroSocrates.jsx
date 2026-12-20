import { useRef, useCallback } from 'react'
import { useScrollProgress, range, ease } from '../../hooks/useScrollProgress'
import socBg from '../../assets/layers/socrates-bg.webp'
import socBgMobile from '../../assets/layers/socrates-bg-mobile.webp'
import socFigures from '../../assets/layers/socrates-figures.webp'
import socFiguresMobile from '../../assets/layers/socrates-figures-mobile.webp'

const MOBILE = '(max-width: 767px)'

// Depth anchor inside the bed. Both layers contain the bed, chains and stools;
// the figures layer always scales a little more about this point, so its
// copy of every shared prop grows over the cell's copy instead of sliding off it.
const ORIGIN = '58% 66%'

/**
 * About hero: "The Last Lesson". The Death of Socrates in four planes:
 *   cell → light shaft → title → figures, plus a dark foreground frame.
 * The cell drifts slowly, the figures push toward camera, the title sinks
 * behind Socrates' raised hand, and the light shaft sweeps across the wall.
 */
export default function HeroSocrates() {
  const runway = useRef(null)
  const bg     = useRef(null)
  const scrim  = useRef(null)
  const beam   = useRef(null)
  const title  = useRef(null)
  const fig    = useRef(null)
  const frame  = useRef(null)
  const kicker = useRef(null)
  const copy   = useRef(null)

  const onFrame = useCallback(p => {
    const vh = window.innerHeight
    const mobile = window.innerWidth < 768
    const z = ease(range(p, 0, 0.95))

    bg.current.style.transform = `scale(${1 + z * (mobile ? 0.04 : 0.07)})`
    fig.current.style.transform = `scale(${1 + z * (mobile ? 0.09 : 0.14)})`
    scrim.current.style.opacity = 0.3 + z * 0.3

    // Title starts above the heads and sinks behind them
    const t = ease(range(p, 0.04, 0.72))
    title.current.style.transform = `translate3d(0, ${t * vh * (mobile ? 0.1 : 0.14)}px, 0)`
    title.current.style.opacity = 1 - ease(mobile ? range(p, 0.28, 0.6) : range(p, 0.42, 0.74))

    // Light shaft sweeps across the back wall and builds to the end
    beam.current.style.transform = `translate3d(${(z - 0.5) * 42}%, 0, 0)`
    beam.current.style.opacity = 0.25 + ease(range(p, 0.08, 0.75)) * 0.75

    // Foreground darkness closes in slightly
    frame.current.style.transform = `scale(${1.08 - z * 0.08})`

    const k = ease(range(p, 0.38, 0.68))
    kicker.current.style.opacity = k
    kicker.current.style.transform = `translate3d(0, ${(1 - k) * 18}px, 0)`
    const c = ease(range(p, 0.45, 0.8))
    copy.current.style.opacity = c
    copy.current.style.transform = `translate3d(0, ${(1 - c) * 30}px, 0)`
  }, [])

  const reduced = useScrollProgress(runway, onFrame)

  return (
    <section
      ref={runway}
      className={reduced ? 'relative h-[100dvh]' : 'relative h-[165vh]'}
      aria-label="About the Socratic Society: The Death of Socrates"
      data-pinned-hero
    >
      <div className="sticky-stage bg-black">
        <div
          className="scene-box"
          style={{
            '--ar-d': 2438 / 1600, '--fx-d': 0.56, '--fy-d': 0.45,
            '--ar-m': 1200 / 1500, '--fx-m': 0.57, '--fy-m': 0.49,
            '--fy-short': 0.31,
          }}
        >
          {/* 1 · Empty cell */}
          <div ref={bg} className="scene-layer" style={{ transformOrigin: ORIGIN }} aria-hidden="true">
            <picture>
              <source media={MOBILE} srcSet={socBgMobile} />
              <img src={socBg} alt="" fetchpriority="high" />
            </picture>
          </div>

          <div ref={scrim} className="scene-layer bg-black" style={{ opacity: 0.3 }} />

          {/* 2 · Light shaft from the upper left, as in David's painting */}
          <div ref={beam} className="scene-layer pointer-events-none">
            <div
              className="absolute -inset-[20%]"
              style={{ background: 'linear-gradient(118deg, transparent 28%, rgba(255,228,185,.26) 40%, rgba(255,210,165,.09) 49%, transparent 56%)' }}
            />
          </div>

          {/* 3 · Title between the wall and the figures */}
          <div ref={title} className="scene-layer pointer-events-none">
            <h1
              className="absolute left-[14%] md:left-0 right-0 top-[28%] md:top-[33%] -translate-y-full text-center font-display text-secondary leading-[0.85] tracking-[-0.01em] drop-shadow-[0_4px_30px_rgba(0,0,0,0.7)]"
              style={{ fontSize: 'clamp(3.3rem, min(12.5vw, 22dvh), 13rem)' }}
            >
              ABOUT&nbsp;US
            </h1>
          </div>

          {/* 4 · Figures */}
          <div ref={fig} className="scene-layer" style={{ transformOrigin: ORIGIN }} aria-hidden="true">
            <picture>
              <source media={MOBILE} srcSet={socFiguresMobile} />
              <img src={socFigures} alt="" />
            </picture>
          </div>
        </div>

        {/* 5 · Foreground darkness */}
        <div
          ref={frame}
          className="absolute inset-0 pointer-events-none will-change-transform"
          style={{ background: 'radial-gradient(ellipse 75% 70% at 55% 50%, transparent 40%, rgba(0,0,0,.9))' }}
        />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />

        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/80 to-transparent pt-28 short:pt-16 pb-10 md:pb-14 short:pb-5">
          <div className="max-w-7xl mx-auto px-6 md:px-12">
            <p
              ref={kicker}
              className="font-display text-[11px] tracking-[0.4em] text-secondary/75 uppercase mb-3"
              style={{ opacity: reduced ? 1 : 0 }}
            >
              UNSW Arc Club · The Last Lesson
            </p>
            <div ref={copy} style={{ opacity: reduced ? 1 : 0 }}>
              <p className="font-serif italic text-2xl md:text-4xl text-secondary leading-snug max-w-[34ch]">
                Socrates chose the cup over silence.
                We meet to keep the conversation going.
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
