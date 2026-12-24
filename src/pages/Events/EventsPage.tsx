import { useState } from 'react'

import { origin, useCollection } from '../../api'

type AcademyEvent = { image_url: string | null; id: number; title: string; category: string; description: string; event_date: string }
const formatter = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric', timeZone: 'UTC' })

type Tab = 'upcoming' | 'past'

function PageHero({ eyebrow, title, description }: Readonly<{ eyebrow: string; title: string; description: string }>) {
  return (
    <section className="page-hero">
      <div className="container">
        <div className="page-hero-inner">
          <p className="eyebrow">{eyebrow}</p>
          <h1>{title}</h1>
          <p className="lead-text">{description}</p>
        </div>
      </div>
    </section>
  )
}

interface EventCardProps {
  date: string
  title: string
  copy: string
  tag: string
  image: string | null
  isPast?: boolean
}

function EventCard({ image, date, title, copy, tag, isPast }: Readonly<EventCardProps>) {
  return (
    <article className={`event-card${isPast ? ' event-card--past' : ''}`}>
      <div className="event-date">
        <strong>{date}</strong>
      </div>
      <div className="event-content">
        <span className="tag">{tag}</span>
        <h3>{title}</h3>
        <p>{copy}</p>
        {image && <img src={origin + image} loading="lazy" className="img-fluid mt-3 rounded" alt="" />}
      </div>
    </article>
  )
}

function EmptyState({ message }: Readonly<{ message: string }>) {
  return (
    <div className="empty-state">
      <p>{message}</p>
    </div>
  )
}

export default function EventsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('upcoming')

  const { data, failed } = useCollection<Record<Tab, AcademyEvent[]>>('events')
  const upcomingEvents = data?.upcoming ?? []
  const pastEvents = data?.past ?? []
  const displayedEvents = activeTab === 'upcoming' ? upcomingEvents : pastEvents

  return (
    <>
      <PageHero
        eyebrow="Events"
        title="Celebrations, workshops, and moments of artistic joy"
        description="Participation is central to our learning culture. Explore upcoming performances, immersive workshops, and community events."
      />

      <section className="section-pad">
        <div className="container">
          {/* Tab Bar */}
          <div className="events-tabs" role="tablist" aria-label="Event categories">
            <button
              id="tab-upcoming"
              role="tab"
              aria-selected={activeTab === 'upcoming'}
              aria-controls="tabpanel-upcoming"
              className={`events-tab-btn${activeTab === 'upcoming' ? ' events-tab-btn--active' : ''}`}
              onClick={() => setActiveTab('upcoming')}
            >
              Upcoming Events
              <span className="events-tab-count">{upcomingEvents.length}</span>
            </button>
            <button
              id="tab-past"
              role="tab"
              aria-selected={activeTab === 'past'}
              aria-controls="tabpanel-past"
              className={`events-tab-btn${activeTab === 'past' ? ' events-tab-btn--active' : ''}`}
              onClick={() => setActiveTab('past')}
            >
              Past Events
              <span className="events-tab-count">{pastEvents.length}</span>
            </button>
          </div>

          {/* Tab Panel */}
          <div
            id={`tabpanel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="events-tab-panel"
          >
            {!data ? <EmptyState message={failed ? 'Events could not be loaded. Please refresh.' : 'Loading events…'} /> : displayedEvents.length > 0 ? (
              <div className="event-list">
                {displayedEvents.map((event) => (
                  <EventCard key={event.id} image={event.image_url} isPast={activeTab === 'past'} title={event.title} tag={event.category}
                    copy={event.description} date={formatter.format(new Date(event.event_date))} />
                ))}
              </div>
            ) : (
              <EmptyState
                message={
                  activeTab === 'upcoming'
                    ? 'No upcoming events at this time. Check back soon!'
                    : 'No past events to display yet.'
                }
              />
            )}
          </div>
        </div>
      </section>
    </>
  )
}
