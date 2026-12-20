import { useRef, useCallback } from 'react'
import { Link } from 'react-router-dom'
import { useScrollProgress } from '../../hooks/useScrollProgress'

const RING = 'KNOW THYSELF · THE UNEXAMINED LIFE IS NOT WORTH LIVING · I KNOW THAT I KNOW NOTHING · '

/**
 * Act V — the circle. A ring of maxims turns as you scroll around the
 * invitation; it's the shape of how we actually meet.
 */
export default function JoinCircle() {
  const runway = useRef(null)
  const ring   = useRef(null)

  const onFrame = useCallback(p => {
    ring.current.style.transform = `rotate(${p * 160 - 40}deg)`
  }, [])

  useScrollProgress(runway, onFrame, { smoothing: 0.08, through: true })

  return (
    <section ref={runway} className="relative bg-black overflow-hidden px-6 md:px-12 py-28 md:py-44 border-t border-white/10">
      {/* Rotating ring of maxims */}
      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[150vw] max-w-[900px] md:w-[900px] aspect-square pointer-events-none" aria-hidden="true">
        <svg ref={ring} viewBox="0 0 500 500" className="w-full h-full will-change-transform">
          <defs>
            <path id="ring-path" d="M250,250 m-220,0 a220,220 0 1,1 440,0 a220,220 0 1,1 -440,0" />
          </defs>
          <circle cx="250" cy="250" r="236" fill="none" stroke="rgba(255,250,249,0.08)" />
          <circle cx="250" cy="250" r="204" fill="none" stroke="rgba(255,250,249,0.05)" />
          <text className="font-display" fill="rgba(255,250,249,0.22)" fontSize="13" letterSpacing="4.2">
            <textPath href="#ring-path">{RING}{RING}</textPath>
          </text>
        </svg>
      </div>

      <div className="relative max-w-3xl mx-auto text-center">
        <p className="font-display text-[11px] tracking-[0.4em] text-accentText uppercase mb-6">IV · Join the Circle</p>
        <h2 className="font-serif text-5xl md:text-8xl text-secondary tracking-[-0.03em] leading-[0.95] mb-8">
          Pull up a <em>chair.</em>
        </h2>
        <p className="font-serif text-xl md:text-2xl text-secondary/75 leading-relaxed max-w-[52ch] mx-auto mb-12">
          The Socratic Society is a community dedicated to examining and critically
          discussing the ideas of philosophy's great traditions. We sit in a circle,
          we argue, we question, and we leave a little wiser than we came.
        </p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link
            to="/about"
            className="font-sans text-xs tracking-[0.25em] uppercase text-primary bg-secondary hover:bg-accentText hover:text-secondary px-8 py-3.5 transition-colors duration-300"
          >
            Meet the Team
          </Link>
          <a
            href="https://www.instagram.com/unswsocsoc"
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-xs tracking-[0.25em] uppercase text-secondary border border-secondary/40 hover:border-secondary px-8 py-3.5 transition-colors duration-300"
          >
            Follow on Instagram
          </a>
        </div>
      </div>
    </section>
  )
}
