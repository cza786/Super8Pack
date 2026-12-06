import { useState, type FormEvent } from 'react'
import { ExternalLink, Mail, MapPin, Phone } from 'lucide-react'
import { Breadcrumbs } from './components'
import { useStore } from './store'

const GERMANY_OFFICE = {
  country: 'Germany',
  company: 'Super8Pack GmbH',
  address: 'Spessartstr. 11, 63477 Maintal, Germany',
  email: 'info@super8pack.de',
  phone: '+49 6109 501100',
  mapsUrl:
    'https://www.google.com/maps/place/Super8Pack+GmbH/@50.144901,8.794874,14z/data=!4m6!3m5!1s0x47bd102e655b3f13:0x1dad53f9d60c3a7!8m2!3d50.144901!4d8.794874!16s%2Fg%2F1ptx_5vt2?hl=en-US&entry=ttu&g_ep=EgoyMDI2MTIwMi4wIKXMDSoASAFQAw%3D%3D',
  embedUrl:
    'https://maps.google.com/maps?q=Super8Pack+GmbH,+Spessartstr.+11,+63477+Maintal,+Germany&ll=50.144901,8.794874&z=15&hl=en&output=embed',
}

export function ContactPage() {
  const { announce } = useStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [enquiry, setEnquiry] = useState('')
  const [error, setError] = useState('')
  const [submitted, setSubmitted] = useState(false)

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const cleanName = name.trim()
    const cleanEmail = email.trim()
    const cleanEnquiry = enquiry.trim()

    if (!cleanName) {
      setSubmitted(false)
      setError('Please enter your name.')
      return
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setSubmitted(false)
      setError('Please enter a valid email address.')
      return
    }
    if (!cleanEnquiry) {
      setSubmitted(false)
      setError('Please enter your enquiry message.')
      return
    }

    setError('')
    setSubmitted(true)
    setName('')
    setEmail('')
    setEnquiry('')
    announce('Your enquiry has been sent to Super8Pack GmbH.')
  }

  return (
    <div className="wrap page contact-page">
      <Breadcrumbs items={[{ title: 'Contact Us' }]} />

      <section className="contact-location-row" aria-label="Super8Pack GmbH Germany office">
        <article className="contact-location-card is-highlighted">
          <h1>{GERMANY_OFFICE.country}</h1>
          <p className="contact-company-name">{GERMANY_OFFICE.company}</p>
          <p className="contact-detail-line">
            <span>Address: {GERMANY_OFFICE.address}</span>
          </p>
          <p className="contact-detail-line">
            <span>Email: </span>
            <a href={`mailto:${GERMANY_OFFICE.email}`}>{GERMANY_OFFICE.email}</a>
          </p>
          <p className="contact-detail-line">
            <span>Phone: </span>
            <a href={`tel:${GERMANY_OFFICE.phone.replace(/\s+/g, '')}`}>{GERMANY_OFFICE.phone}</a>
          </p>
          <a
            className="contact-maps-link"
            href={GERMANY_OFFICE.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            <MapPin size={14} aria-hidden="true" />
            <span>Open in Google Maps</span>
            <ExternalLink size={13} aria-hidden="true" />
          </a>
        </article>
      </section>

      <section className="contact-main-grid" aria-label="Enquiry form and location map">
        <div className="contact-form-card">
          <h2>Ask Us Anything</h2>
          <p className="contact-form-lead">
            Questions about wholesale packaging orders, custom printing, or deliveries in Germany?
          </p>

          {error && (
            <div className="account-alert is-error" role="alert">
              {error}
            </div>
          )}
          {submitted && (
            <div className="account-alert is-success" role="status">
              Thank you! Your enquiry has been received by Super8Pack GmbH. Our team in Maintal will reply shortly.
            </div>
          )}

          <form className="contact-form" onSubmit={handleSubmit} noValidate>
            <div className="contact-field">
              <label className="sr-only" htmlFor="contact-name">
                Your Name
              </label>
              <input
                id="contact-name"
                type="text"
                placeholder="Name *"
                value={name}
                onChange={e => {
                  setName(e.target.value)
                  if (error) setError('')
                  if (submitted) setSubmitted(false)
                }}
              />
            </div>

            <div className="contact-field">
              <label className="sr-only" htmlFor="contact-email">
                Email Address
              </label>
              <input
                id="contact-email"
                type="email"
                placeholder="Email *"
                value={email}
                onChange={e => {
                  setEmail(e.target.value)
                  if (error) setError('')
                  if (submitted) setSubmitted(false)
                }}
              />
            </div>

            <div className="contact-field">
              <label className="sr-only" htmlFor="contact-enquiry">
                Enquiry
              </label>
              <textarea
                id="contact-enquiry"
                placeholder="Enquiry *"
                rows={5}
                value={enquiry}
                onChange={e => {
                  setEnquiry(e.target.value)
                  if (error) setError('')
                  if (submitted) setSubmitted(false)
                }}
              />
            </div>

            <button type="submit" className="contact-submit-btn">
              SUBMIT
            </button>
          </form>

          <div className="contact-quick-meta" aria-label="Direct contact channels">
            <a href={`tel:${GERMANY_OFFICE.phone.replace(/\s+/g, '')}`}>
              <Phone size={14} aria-hidden="true" />
              <span>{GERMANY_OFFICE.phone}</span>
            </a>
            <a href={`mailto:${GERMANY_OFFICE.email}`}>
              <Mail size={14} aria-hidden="true" />
              <span>{GERMANY_OFFICE.email}</span>
            </a>
          </div>
        </div>

        <div className="contact-map-card">
          <iframe
            title="Super8Pack GmbH Location — Spessartstr. 11, 63477 Maintal, Germany"
            src={GERMANY_OFFICE.embedUrl}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
          <div className="contact-map-bar">
            <div className="contact-map-place">
              <strong>{GERMANY_OFFICE.company}</strong>
              <span>{GERMANY_OFFICE.address}</span>
            </div>
            <a
              className="contact-map-open-btn"
              href={GERMANY_OFFICE.mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Open in Maps</span>
              <ExternalLink size={14} aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    </div>
  )
}
