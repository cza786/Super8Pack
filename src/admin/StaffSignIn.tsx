import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Lock } from 'lucide-react'
import { useStore } from '../store'

export function StaffSignIn() {
  const { update, announce } = useStore()
  const [email, setEmail] = useState('staff@super8pack.example')
  const [password, setPassword] = useState('super8-staff')
  const [error, setError] = useState('')

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setError('Enter a valid work email address.')
      return
    }
    if (password.trim().length < 4) {
      setError('Enter your staff password.')
      return
    }
    update(previous => ({
      ...previous,
      staffSignedIn: true,
      staffEmail: email.trim(),
    }))
    announce('Signed in to SUPER 8 PACK Wholesale administration.')
  }

  return (
    <div className="adm-signin-page">
      <div className="adm-signin-left">
        <div className="adm-signin-brand">
          <Link to="/admin" className="adm-wordmark">
            SUPER<span>8</span>PACK
          </Link>
        </div>

        <div className="adm-signin-card">
          <div className="adm-signin-badge" aria-hidden="true">
            <Lock size={18} strokeWidth={2} />
          </div>
          <h1>Staff sign-in</h1>
          <p className="adm-signin-lead">
            Use your staff account to manage the SUPER 8 PACK wholesale store.
          </p>

          {error && (
            <div className="adm-alert is-error" role="alert">
              {error}
            </div>
          )}

          <form className="adm-signin-form" onSubmit={handleSubmit} noValidate>
            <label className="adm-field">
              <span>Work email</span>
              <input
                type="email"
                value={email}
                onChange={e => {
                  setEmail(e.target.value)
                  if (error) setError('')
                }}
                placeholder="staff@super8pack.example"
                required
              />
            </label>

            <label className="adm-field">
              <span>Password</span>
              <input
                type="password"
                value={password}
                onChange={e => {
                  setPassword(e.target.value)
                  if (error) setError('')
                }}
                placeholder="••••••••••••"
                required
              />
            </label>

            <button type="submit" className="adm-btn adm-btn-primary adm-btn-block">
              <ArrowRight size={16} />
              <span>Sign in</span>
            </button>
          </form>

          <p className="adm-signin-restricted">
            <Lock size={14} aria-hidden="true" />
            <span>Access is restricted to store staff.</span>
          </p>
        </div>

        <div className="adm-signin-footer">
          <span>Design preview · fictional account</span>
          <Link to="/" className="adm-signin-store-link">
            ← Return to customer storefront
          </Link>
        </div>
      </div>

      <div className="adm-signin-right" aria-hidden="true">
        <div className="adm-signin-visual">
          <div className="adm-signin-pedestal">
            <img
              src="/categories/bagasse-boxes.webp"
              alt=""
              className="adm-hero-img adm-hero-boxes"
            />
            <img
              src="/categories/paper-noodle-boxes.webp"
              alt=""
              className="adm-hero-img adm-hero-bag"
            />
            <img
              src="/categories/soup-bowls.webp"
              alt=""
              className="adm-hero-img adm-hero-bowls"
            />
            <img
              src="/categories/coffee-cups.webp"
              alt=""
              className="adm-hero-img adm-hero-cups"
            />
          </div>
          <div className="adm-signin-table-line" />
        </div>
      </div>
    </div>
  )
}
