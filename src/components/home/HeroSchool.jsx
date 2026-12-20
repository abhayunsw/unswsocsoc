import { useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useScrollProgress, range, ease } from '../../hooks/useScrollProgress'
import athensBg from '../../assets/layers/athens-bg.webp'
import athensBgMobile from '../../assets/layers/athens-bg-mobile.webp'
import athensFigures from '../../assets/layers/athens-figures.webp'
import athensFiguresMobile from '../../assets/layers/athens-figures-mobile.webp'

const MOBILE = '(max-width: 767px)'

// Zoom anchor: the far arch. Architecture and
// figures share one transform, so everyone stays planted on the steps.
const ORIGIN = '50.6% 28.5%'

function Layer({ src, srcMobile, layerRef, priority, style }) {
  return (
    <div ref={layerRef} className="scene-layer" style={{ transformOrigin: ORIGIN, ...style }} aria-hidden="true">
      <picture>
        <source media={MOBILE} srcSet={srcMobile} />
        <img src={src} alt="" draggable="false" fetchpriority={priority ? 'high' : undefined} decoding="async" />
      </picture>
    </div>
  )
}

/**
 * Act I — "The School". A pinned School of Athens scene:
 *   architecture → scrim → headline → philosophers → light
 * Scrolling dollies the camera down the hall: the headline drifts away on its
 * own plane, the philosophers fade like a memory once we've passed them, and
 * the far arch floods the frame with light into the manifesto below.
 */
export default function HeroSchool() {
  const runway = useRef(null)
  const bg     = useRef(null)
  const scrim  = useRef(null)
  const title  = useRef(null)
  const fig    = useRef(null)
  const glow   = useRef(null)
  const shade  = useRef(null)
  const flood  = useRef(null)
  const intro  = useRef(null)
  const cue    = useRef(null)

  const onFrame = useCallback(p => {
    const vh = window.innerHeight
    const mobile = window.innerWidth < 768

    // One continuous dolly toward the arch, capped so the columns and the
    // arch keep framing the shot all the way to the hand-off
    const z = ease(range(p, 0, 0.96))
    const s = 1 + z * (mobile ? 0.85 : 1.45)
    bg.current.style.transform = `scale(${s})`
    // Figures sit a hair closer to camera than the walls, then drift toward
    // us as the light takes them
    const near = 1 + range(p, 0, 0.45) * 0.012 + range(p, 0.45, 0.78) * 0.023
    fig.current.style.transform = `scale(${s * near})`
    fig.current.style.opacity = 1 - ease(range(p, 0.52, 0.78))

    // Chiaroscuro over the philosophers: they start in deep shadow
    shade.current.style.opacity = 0.85 - ease(range(p, 0.38, 0.76)) * 0.75

    // Headline: its own plane, sinking behind the heads as it fades
    const t = ease(range(p, 0.04, 0.36))
    title.current.style.transform = `translate3d(0, ${t * vh * 0.07}px, 0) scale(${1 - t * 0.1})`
    title.current.style.opacity = 1 - ease(range(p, 0.14, 0.34))

    scrim.current.style.opacity = 0.85 - ease(range(p, 0.25, 0.72)) * 0.75
    glow.current.style.opacity = ease(range(p, 0.4, 0.76))
    glow.current.style.transform = `scale(${0.85 + z * 1.65})`
    flood.current.style.opacity = ease(range(p, 0.66, 0.94))

    // Intro copy + CTAs (and their gradient band): visible on load, gone once
    // the journey starts, and out of the tab order when fully faded
    const i = ease(range(p, 0.06, 0.24))
    intro.current.style.opacity = 1 - i
    intro.current.style.transform = `translate3d(0, ${i * 32}px, 0)`
    intro.current.style.visibility = i >= 1 ? 'hidden' : 'visible'
    if (cue.current) cue.current.style.opacity = 1 - ease(range(p, 0.02, 0.14))
  }, [])

  const reduced = useScrollProgress(runway, onFrame)

  return (
    <section
      ref={runway}
      className={reduced ? 'relative h-[100dvh]' : 'relative h-[190vh] md:h-[215vh]'}
      aria-label="Socratic Society: The School of Athens"
      data-pinned-hero="flood"
    >
      <div className="sticky-stage bg-black">
        <div
          className="scene-box"
          style={{
            '--ar-d': 2560 / 1138, '--fx-d': 0.5, '--fy-d': 0.5,
            '--ar-m': 1200 / 1264, '--fx-m': 0.5, '--fy-m': 0.5,
          }}
        >
          {/* 1 · Architecture */}
          <Layer layerRef={bg} src={athensBg} srcMobile={athensBgMobile} priority />

          {/* 2 · Darkening scrim — heaviest at the edges, lifts as we approach the arch */}
          <div
            ref={scrim}
            className="scene-layer"
            style={{ background: 'radial-gradient(ellipse 55% 60% at 50.6% 30%, rgba(26,5,10,.35), #050102 85%)', opacity: 0.85 }}
          />

          {/* 3 · Headline — in the sky band; the philosophers' heads overlap its base */}
          <div ref={title} className="scene-layer pointer-events-none" style={{ transformOrigin: '50% 20%' }}>
            <h1
              className="absolute left-0 right-0 text-center font-display text-secondary leading-[0.9] md:leading-[0.82] tracking-[-0.01em] top-[29%] md:top-[30.5%] -translate-y-full drop-shadow-[0_4px_30px_rgba(0,0,0,0.6)]"
              style={{ fontSize: 'clamp(3.4rem, min(10vw, 15dvh), 11.5rem)' }}
            >
              <span className="block md:inline short:inline">SOCRATIC</span>
              <span className="hidden md:inline short:inline"> </span>
              <span className="block md:inline short:inline">SOCIETY</span>
            </h1>
          </div>

          {/* 4 · The philosophers, with their own chiaroscuro: the shadow is
                masked to the figures' silhouette so it never dims the headline */}
          <div ref={fig} className="scene-layer" style={{ transformOrigin: ORIGIN }} aria-hidden="true">
            <picture>
              <source media={MOBILE} srcSet={athensFiguresMobile} />
              <img src={athensFigures} alt="" draggable="false" decoding="async" />
            </picture>
            <div
              ref={shade}
              className="figure-shade absolute inset-0 pointer-events-none"
              style={{
                opacity: 0.85,
                '--mask-d': `url(${athensFigures})`,
                '--mask-m': `url(${athensFiguresMobile})`,
                background: 'radial-gradient(ellipse 52% 58% at 50.6% 38%, rgba(61,16,26,.2), rgba(10,2,4,.7) 60%, rgba(0,0,0,.92) 92%)',
              }}
            />
          </div>

          {/* Light pouring from the far arch */}
          <div
            ref={glow}
            className="scene-layer pointer-events-none"
            style={{ opacity: 0, transformOrigin: ORIGIN, background: 'radial-gradient(circle at 50.6% 28.5%, rgba(255,250,249,.92), rgba(255,236,214,.35) 24%, transparent 68%)' }}
          />
        </div>

        {/* Foreground: heavy vignette + nav legibility band */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 80% 70% at 50% 45%, transparent 45%, rgba(0,0,0,.85))' }} />
        <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />

        {/* Intro: subtitle, tagline, CTAs — visible immediately */}
        <div ref={intro} className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black via-black/70 to-transparent pt-24 md:pt-32 short:pt-14 pb-10 md:pb-14 short:pb-5">
          <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row short:flex-row md:items-end short:items-end md:justify-between short:justify-between gap-6">
            <div>
              <p className="font-display text-[10px] md:text-[11px] tracking-[0.22em] md:tracking-[0.4em] text-secondary/90 uppercase mb-3">
                University of New South Wales · Est. 2025
              </p>
              <p className="font-serif text-2xl md:text-3xl text-secondary italic">
                What do you dare to question?
              </p>
            </div>
            <div className="grid grid-cols-2 md:flex gap-3 md:gap-4 w-full md:w-auto short:w-auto">
              <Link
                to="/events"
                className="font-sans text-xs tracking-[0.25em] uppercase text-center text-primary bg-secondary hover:bg-accentText hover:text-secondary px-4 md:px-7 py-3.5 transition-colors duration-300"
              >
                Upcoming Events
              </Link>
              <Link
                to="/about"
                className="font-sans text-xs tracking-[0.25em] uppercase text-center text-secondary border border-secondary/40 hover:border-secondary px-4 md:px-7 py-3.5 transition-colors duration-300"
              >
                About Us
              </Link>
            </div>
          </div>
        </div>

        {!reduced && (
          <div ref={cue} className="absolute left-1/2 -translate-x-1/2 bottom-3 md:bottom-4 pointer-events-none hidden md:block short:hidden">
            <div className="scroll-cue font-sans text-[10px] tracking-[0.35em] uppercase text-secondary/65">Scroll · Enter the School</div>
          </div>
        )}

        {/* Final flood of light — hands off to the parchment manifesto */}
        <div ref={flood} className="absolute inset-0 bg-[#fffaf9] pointer-events-none" style={{ opacity: 0 }} />
      </div>
    </section>
  )
}
