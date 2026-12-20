import { Link } from 'react-router-dom'
import EventCard from '../EventCard.jsx'
import TermWrapMessage from '../TermWrapMessage.jsx'

const TZ = 'Australia/Sydney'

// Events only store a start time; treat each one as running for two hours.
export const LIVE_WINDOW_MS = 2 * 60 * 60 * 1000

export function eventPhase(event, now) {
  const start = new Date(event.date).getTime()
  if (now >= start && now < start + LIVE_WINDOW_MS) return 'live'
  if (now < start) return 'upcoming'
  return 'past'
}

const fmt = (iso, opts) => new Date(iso).toLocaleString('en-AU', { timeZone: TZ, ...opts })

const mapsUrl = location =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${location} UNSW Sydney`)}`

/** Questions action for an event — in-site viewer, .docx link, or nothing. */
function QuestionsAction({ event, onOpenQuestions, className }) {
  if (event.question_json) {
    return (
      <button onClick={() => onOpenQuestions(event)} className={className}>
        Read the Questions
      </button>
    )
  }
  if (event.question_doc) {
    return (
      <a href={event.question_doc} target="_blank" rel="noopener noreferrer" className={className}>
        ↓ Read the Questions
      </a>
    )
  }
  return null
}

function LiveEvent({ event, onSelect, onOpenQuestions }) {
  const ends = new Date(new Date(event.date).getTime() + LIVE_WINDOW_MS).toISOString()
  return (
    <div className="relative overflow-hidden border border-accentText/40 bg-gradient-to-br from-burgundy/70 via-black to-black mb-16 md:mb-24">
      {event.image_url && (
        <img
          src={event.image_url}
          alt=""
          aria-hidden="true"
          className="absolute inset-y-0 right-0 w-full md:w-1/2 h-full object-cover opacity-25 md:opacity-50 [mask-image:linear-gradient(to_left,black_40%,transparent)]"
        />
      )}
      <div className="relative p-8 md:p-14 max-w-3xl">
        <p className="flex items-center gap-3 font-sans text-[11px] md:text-xs tracking-[0.18em] md:tracking-[0.35em] uppercase text-secondary mb-6">
          <span className="live-dot inline-block w-2.5 h-2.5 rounded-full bg-accentText" />
          Live now · until ~{fmt(ends, { hour: 'numeric', minute: '2-digit' })}
        </p>
        <h3 className="font-serif italic text-4xl md:text-6xl text-secondary leading-[1.05] mb-4">
          “{event.title}”
        </h3>
        <p className="font-sans text-sm tracking-widest text-secondary/80 mb-10">
          {event.location} · Started {fmt(event.date, { hour: 'numeric', minute: '2-digit' })}
        </p>
        <div className="flex flex-wrap gap-3">
          <QuestionsAction
            event={event}
            onOpenQuestions={onOpenQuestions}
            className="font-sans text-xs tracking-[0.25em] uppercase text-primary bg-secondary hover:bg-accentText hover:text-secondary px-7 py-3.5 transition-colors"
          />
          <a
            href={mapsUrl(event.location)}
            target="_blank"
            rel="noopener noreferrer"
            className="font-sans text-xs tracking-[0.25em] uppercase text-secondary border border-secondary/50 hover:border-secondary px-7 py-3.5 transition-colors"
          >
            Join us → {event.location}
          </a>
          <button
            onClick={() => onSelect(event)}
            className="font-sans text-xs tracking-[0.25em] uppercase text-muted hover:text-secondary px-4 py-3.5 transition-colors"
          >
            Details
          </button>
        </div>
      </div>
    </div>
  )
}

function EarlierList({ events, onSelect, onOpenQuestions, title }) {
  if (!events.length) return null
  return (
    <div className="mt-16 md:mt-24">
      <p className="font-display text-[11px] tracking-[0.35em] text-accentText uppercase mb-6">{title}</p>
      <ul className="border-t border-white/10">
        {events.map(ev => (
          <li key={ev.id} className="group border-b border-white/10">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-8 py-5">
              <span className="font-sans text-xs tracking-widest text-muted uppercase w-36 shrink-0">
                Wk {ev.week} · {fmt(ev.date, { day: 'numeric', month: 'short' })}
              </span>
              <button
                onClick={() => onSelect(ev)}
                className="text-left font-serif italic text-2xl text-secondary/90 group-hover:text-secondary group-hover:translate-x-2 transition-all duration-300 flex-1"
              >
                “{ev.title}”
              </button>
              <QuestionsAction
                event={ev}
                onOpenQuestions={onOpenQuestions}
                className="self-start sm:self-auto font-sans text-[11px] tracking-[0.2em] uppercase text-muted hover:text-accentText transition-colors"
              />
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

/**
 * Act III — this term's programme. Data comes from Home (Supabase, unchanged);
 * this component only arranges it: live event → coming up rail → earlier list.
 */
export default function TermEvents({
  events, now, termState, currentTerm,
  onSelect, onDelete, onEdit, onOpenQuestions,
}) {
  const live     = events.filter(e => eventPhase(e, now) === 'live')
  const upcoming = events.filter(e => eventPhase(e, now) === 'upcoming')
  const past     = events.filter(e => eventPhase(e, now) === 'past').reverse()

  return (
    <section className="bg-black px-6 md:px-12 py-24 md:py-36">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-end justify-between flex-wrap gap-6 mb-12 md:mb-16">
          <div>
            <p className="font-display text-[11px] tracking-[0.4em] text-accentText uppercase mb-4">
              II · {currentTerm ? `This Term · ${currentTerm}` : 'This Term'}
            </p>
            <h2 className="font-serif text-5xl md:text-7xl text-secondary tracking-[-0.02em] leading-none">
              The Programme
            </h2>
          </div>
          <Link
            to="/events"
            className="font-sans text-xs tracking-[0.25em] uppercase text-muted hover:text-secondary transition-colors"
          >
            All Events →
          </Link>
        </div>

        {live.map(ev => (
          <LiveEvent key={ev.id} event={ev} onSelect={onSelect} onOpenQuestions={onOpenQuestions} />
        ))}

        {termState.state === 'between' && (
          <TermWrapMessage currentTerm={termState.currentTerm} nextTerm={termState.nextTerm} />
        )}

        {upcoming.length > 0 ? (
          <>
            <p className="font-display text-[11px] tracking-[0.35em] text-muted uppercase mb-6">Coming up</p>
            <div className="rail flex gap-6 md:gap-8 overflow-x-auto pb-6 -mx-6 px-6 md:mx-0 md:px-0">
              {upcoming.map(ev => (
                <div key={ev.id} className="w-[78vw] sm:w-[340px] shrink-0 flex">
                  <EventCard
                    event={ev}
                    onSelect={() => onSelect(ev)}
                    onDelete={onDelete ? () => onDelete(ev.id) : null}
                    onEdit={onEdit ? () => onEdit(ev) : null}
                    onOpenQuestions={onOpenQuestions}
                  />
                </div>
              ))}
            </div>
          </>
        ) : !live.length && termState.state !== 'between' && (
          <p className="font-serif text-2xl text-secondary/70 italic">
            {termState.state === 'unknown'
              ? 'Next term is in the works. See you then.'
              : 'That was the last event this term. More soon.'}
          </p>
        )}

        <EarlierList
          events={past}
          onSelect={onSelect}
          onOpenQuestions={onOpenQuestions}
          title={termState.state === 'active' ? 'Earlier this term' : `Every session of ${currentTerm}`}
        />
      </div>
    </section>
  )
}
