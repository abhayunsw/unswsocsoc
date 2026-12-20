import { useEffect, useState } from 'react'

const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Tracks the user's reduced-motion preference, live. */
export function useReducedMotion() {
  const [reduced, setReduced] = useState(prefersReducedMotion)
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onChange = () => setReduced(mq.matches)
    mq.addEventListener('change', onChange)
    return () => mq.removeEventListener('change', onChange)
  }, [])
  return reduced
}

export const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v))

/** Maps p from [a, b] to [0, 1], clamped. */
export const range = (p, a, b) => clamp((p - a) / (b - a))

/** Smoothstep-style ease for choreography segments. */
export const ease = t => t * t * (3 - 2 * t)

/**
 * Drives `onFrame(progress)` from the scroll position of `ref` without React
 * re-renders. Progress is 0 when the element's top hits the viewport top and 1
 * when its bottom hits the viewport bottom (i.e. across a sticky runway).
 * With `through: true` it instead runs 0→1 while the element crosses the
 * viewport (top enters at the bottom → bottom leaves at the top).
 *
 * The value is lerp-smoothed for weight; the rAF loop only runs while the
 * smoothed value is still catching up, so an idle page costs nothing.
 * With reduced motion, onFrame is called once with 0 and never again.
 */
export function useScrollProgress(ref, onFrame, { smoothing = 0.14, through = false } = {}) {
  const reduced = useReducedMotion()

  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced) { onFrame(0); return }

    let target = 0
    let current = null
    let raf = 0

    const measure = () => {
      const rect = el.getBoundingClientRect()
      const vh = window.innerHeight
      if (through) {
        target = clamp((vh - rect.top) / (vh + rect.height))
        return
      }
      const span = rect.height - vh
      target = span > 0 ? clamp(-rect.top / span) : clamp(-rect.top / vh)
    }

    const tick = () => {
      raf = 0
      if (current === null) current = target
      current += (target - current) * smoothing
      if (Math.abs(target - current) < 0.0005) current = target
      onFrame(current)
      if (current !== target) raf = requestAnimationFrame(tick)
    }

    const wake = () => {
      measure()
      if (!raf) raf = requestAnimationFrame(tick)
    }

    measure()
    current = target
    onFrame(current)

    window.addEventListener('scroll', wake, { passive: true })
    window.addEventListener('resize', wake)
    return () => {
      window.removeEventListener('scroll', wake)
      window.removeEventListener('resize', wake)
      if (raf) cancelAnimationFrame(raf)
    }
    // onFrame is expected to be stable (writes to refs only)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ref, reduced, smoothing, through])

  return reduced
}
