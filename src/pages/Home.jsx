import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { getCurrentTerm, getTermState } from '../lib/termCalendar'
import EventDetailModal from '../components/EventDetailModal.jsx'
import AddEventModal from '../components/AddEventModal.jsx'
import DiscussionViewer from '../components/DiscussionViewer.jsx'
import HeroSchool from '../components/home/HeroSchool.jsx'
import Manifesto from '../components/home/Manifesto.jsx'
import TermEvents from '../components/home/TermEvents.jsx'
import TermReel from '../components/home/TermReel.jsx'
import Questions from '../components/home/Questions.jsx'
import JoinCircle from '../components/home/JoinCircle.jsx'

export default function Home() {
  const { user } = useAuth()
  const [termEvents, setTermEvents]         = useState([])
  const [selectedEvent, setSelectedEvent]   = useState(null)
  const [editingEvent, setEditingEvent]     = useState(null)
  const [questionsEvent, setQuestionsEvent] = useState(null)
  // Dev-only time travel for previewing states, e.g. /?now=2026-10-01T17:30:00%2B10:00
  const simulated = import.meta.env.DEV
    ? new URLSearchParams(window.location.search).get('now')
    : null
  const offset = simulated ? new Date(simulated).getTime() - Date.now() : 0

  // Re-evaluated every minute so an event flips to "live" without a reload
  const [now, setNow] = useState(() => Date.now() + offset)

  const termState   = getTermState(new Date(now))
  const currentTerm = getCurrentTerm(new Date(now))

  // Every event in the current term; TermEvents splits live / upcoming / past
  const fetchTermEvents = useCallback(async () => {
    const { data, error } = await supabase
      .from('events')
      .select('*')
      .eq('term', currentTerm)
      .order('date', { ascending: true })

    setTermEvents(error || !data ? [] : data)
  }, [currentTerm])

  useEffect(() => { fetchTermEvents() }, [fetchTermEvents])

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now() + offset), 60_000)
    return () => clearInterval(id)
  }, [offset])

  const handleDelete = async id => {
    if (!confirm('Delete this event? This cannot be undone.')) return
    if (selectedEvent?.id === id) setSelectedEvent(null)
    await supabase.from('events').delete().eq('id', id)
    fetchTermEvents()
  }

  return (
    <div className="flex flex-col">

      {/* ── I · The School (pinned parallax) ───── */}
      <HeroSchool />

      {/* ── Into the light ───────────────────────── */}
      <Manifesto />

      {/* ── This term's programme / live event ──── */}
      <TermEvents
        events={termEvents}
        now={now}
        termState={termState}
        currentTerm={currentTerm}
        onSelect={setSelectedEvent}
        onDelete={user ? handleDelete : null}
        onEdit={user ? setEditingEvent : null}
        onOpenQuestions={setQuestionsEvent}
      />

      {/* ── Last term, poster by poster ──────────── */}
      <TermReel term="26T3" />

      {/* ── The questions we ask ─────────────────── */}
      <Questions />

      {/* ── Join the circle ──────────────────────── */}
      <JoinCircle />

      {/* ── Event detail modal ───────────────────── */}
      {selectedEvent && (
        <EventDetailModal
          event={selectedEvent}
          onClose={() => setSelectedEvent(null)}
          onEdit={user ? () => { setEditingEvent(selectedEvent); setSelectedEvent(null) } : null}
          onDelete={user ? () => handleDelete(selectedEvent.id) : null}
          onOpenQuestions={setQuestionsEvent}
        />
      )}

      {/* ── Discussion questions viewer ──────────── */}
      {questionsEvent && (
        <DiscussionViewer
          event={questionsEvent}
          onClose={() => setQuestionsEvent(null)}
        />
      )}

      {/* ── Edit event modal ─────────────────────── */}
      {editingEvent && (
        <AddEventModal
          event={editingEvent}
          onClose={() => setEditingEvent(null)}
          onEventAdded={fetchTermEvents}
        />
      )}
    </div>
  )
}
