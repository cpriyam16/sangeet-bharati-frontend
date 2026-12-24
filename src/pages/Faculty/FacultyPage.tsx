import { useEffect, useState, type SubmitEvent } from 'react'
import { origin, useSubmission, useCollection } from '../../api'
import { useFormValidation } from '../../hooks/useFormValidation'
import { localToday, composeValidators, email, notPast, phone, required, type FieldErrors } from '../../utils/validation'

type FacultyMember = { id: number; name: string; designation: string; bio: string; image_url: string | null }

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


type BookingField = 'name' | 'email' | 'phone' | 'date' | 'time'

const bookingRules = {
  name: required('Please enter the student name'),
  email: composeValidators(required('Please enter an email address'), email()),
  phone: composeValidators(required('Please enter a phone number'), phone()),
  date: composeValidators(required('Please choose a preferred date'), notPast()),
  time: required('Please choose a preferred time'),
}

function BookingModal({
  person,
  values,
  errors,
  isSubmitted, pending, failure,
  onChange,
  onBlur,
  onSubmit,
  onClose,
}: Readonly<{
  person: FacultyMember
  values: Record<BookingField, string>
  errors: FieldErrors<BookingField>
  isSubmitted: boolean
  pending: boolean
  failure: string
  onChange: (field: BookingField, value: string) => void
  onBlur: (field: BookingField) => void
  onSubmit: (event: SubmitEvent<HTMLFormElement>) => void
  onClose: () => void
}>) {
  return (
    <dialog open className="booking-modal-shell" aria-labelledby="faculty-booking-title">
      <button type="button" className="booking-overlay" aria-label="Close booking form" onClick={onClose} />
      <div className="booking-modal">
        <button type="button" className="booking-close" onClick={onClose} aria-label="Close booking form">
          x
        </button>
        <p className="eyebrow">Book with faculty</p>
        <h3 id="faculty-booking-title">{person.name}</h3>
        <p className="booking-role">{person.designation}</p>
        <p className="booking-rate">
          Times are in {Intl.DateTimeFormat().resolvedOptions().timeZone}. We’ll confirm availability and fees.
        </p>

        <form className="booking-form" onSubmit={onSubmit} noValidate>
          <div className="form-floating">
            <input
              id="booking-name"
              type="text"
              placeholder="Student name"
              className={`form-control${errors.name ? ' is-invalid' : ''}`}
              value={values.name}
              onChange={(event) => onChange('name', event.target.value)}
              onBlur={() => onBlur('name')}
            />
            <label htmlFor="booking-name">Student name</label>
          </div>
          {errors.name ? <p className="field-error">{errors.name}</p> : null}

          <div className="form-floating">
            <input
              id="booking-email"
              type="email"
              placeholder="Email address"
              className={`form-control${errors.email ? ' is-invalid' : ''}`}
              value={values.email}
              onChange={(event) => onChange('email', event.target.value)}
              onBlur={() => onBlur('email')}
            />
            <label htmlFor="booking-email">Email address</label>
          </div>
          {errors.email ? <p className="field-error">{errors.email}</p> : null}

          <div className="form-floating">
            <input
              id="booking-phone"
              type="tel"
              placeholder="Phone number"
              className={`form-control${errors.phone ? ' is-invalid' : ''}`}
              value={values.phone}
              onChange={(event) => onChange('phone', event.target.value)}
              onBlur={() => onBlur('phone')}
            />
            <label htmlFor="booking-phone">Phone number</label>
          </div>
          {errors.phone ? <p className="field-error">{errors.phone}</p> : null}

          <div className="booking-datetime-row">
            <div className="form-floating">
              <input
                id="booking-date"
                type="date"
                placeholder="Preferred date"
                className={`form-control${errors.date ? ' is-invalid' : ''}`}
                min={localToday()}
                value={values.date}
                onChange={(event) => onChange('date', event.target.value)}
                onBlur={() => onBlur('date')}
              />
              <label htmlFor="booking-date">Preferred date</label>
            </div>
            <div className="form-floating">
              <input
                id="booking-time"
                type="time"
                placeholder="Preferred time"
                className={`form-control${errors.time ? ' is-invalid' : ''}`}
                value={values.time}
                onChange={(event) => onChange('time', event.target.value)}
                onBlur={() => onBlur('time')}
              />
              <label htmlFor="booking-time">Preferred time</label>
            </div>
          </div>
          {errors.date || errors.time ? <p className="field-error">{errors.date ?? errors.time}</p> : null}

          {isSubmitted ? (
            <p className="booking-success">Thanks. Our team will contact you shortly to confirm your class.</p>
          ) : null}

          <input hidden name="website" autoComplete="off" />
          {failure && <p role="alert" className="field-error">{failure}</p>}
          <button disabled={pending || isSubmitted} type="submit" className="btn btn-gold full-width">
            {pending ? 'Sending…' : isSubmitted ? 'Request sent' : 'Request class slot'}
          </button>
        </form>
      </div>
    </dialog>
  )
}

export default function FacultyPage() {
  const [selectedFaculty, setSelectedFaculty] = useState<FacultyMember | null>(null)
  const { data, failed } = useCollection<{ data: FacultyMember[] }>('faculty')
  const { send, clear, pending, failure, isSubmitted } = useSubmission('booking-requests')
  const { values, errors, handleChange, handleBlur, validateAll, reset } = useFormValidation<BookingField>(
    { name: '', email: '', phone: '', date: '', time: '' },
    bookingRules,
  )

  useEffect(() => {
    const onEscape = (event: KeyboardEvent) => {
      if (!pending && event.key === 'Escape') {
        setSelectedFaculty(null)
      }
    }

    if (selectedFaculty) {
      window.addEventListener('keydown', onEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      window.removeEventListener('keydown', onEscape)
      document.body.style.overflow = ''
    }
  }, [selectedFaculty, pending])

  const handleBookClass = (person: FacultyMember) => {
    setSelectedFaculty(person)
    clear()
    reset()
  }

  const closeModal = () => {
    if (pending) return
    setSelectedFaculty(null)
    clear()
  }

  const handleModalSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!selectedFaculty || isSubmitted || !validateAll()) return
    await send(event.currentTarget, {
      ...values, teacher_id: selectedFaculty.id, timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    })
  }

  return (
    <>
      <PageHero
        eyebrow="Faculty"
        title="Mentors who model mastery and inspiration"
        description="Our faculty bring discipline, artistic depth, and rigorous creative mentorship to every student journey."
      />

      <section className="section-pad">
        <div className="container card-grid four-up">
          {!data && <p role="status">{failed ? 'Faculty could not be loaded. Please refresh.' : 'Loading faculty…'}</p>}
          {data?.data.length === 0 && <p>Faculty profiles will be available soon.</p>}
          {data?.data.map((person) => (
            <article className="faculty-card" key={person.id}>
              {person.image_url && <img src={origin + person.image_url} alt={person.name} className="faculty-photo" />}
              <h3>{person.name}</h3>
              <p className="faculty-role">{person.designation}</p>
              <p>{person.bio}</p>
              <button
                type="button"
                className="btn btn-outline-light faculty-book-btn"
                onClick={() => handleBookClass(person)}
              >
                Book a class
              </button>
            </article>
          ))}
        </div>
      </section>

      {selectedFaculty ? (
        <BookingModal
          person={selectedFaculty}
          values={values}
          errors={errors}
          isSubmitted={isSubmitted} pending={pending} failure={failure}
          onChange={handleChange}
          onBlur={handleBlur}
          onSubmit={handleModalSubmit}
          onClose={closeModal}
        />
      ) : null}
    </>
  )
}
