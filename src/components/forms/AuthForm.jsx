import { loginWithGoogle } from "../../auth";
import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, Check, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, UserRound } from 'lucide-react'
import { FormField } from '../common/FormField'
import livingRoomImage from '../../assets/modern-living-hero.png'
import { useShop } from '../../hooks/useShop'
import { isAdminCredential, startAdminSession } from '../../auth/adminAuth'
import { api } from '../../lib/api'

export function AuthForm({ eyebrow, title, copy, done, setDone, submitLabel, success, linkText, linkLabel, linkTo, register = false, loginVisual = false }) {
  const [showPassword, setShowPassword] = useState(false)
  const [googleNotice, setGoogleNotice] = useState('')
  const [serverError, setServerError] = useState('')
  const [busy, setBusy] = useState(false)
  const { signIn } = useShop()
  const navigate = useNavigate()
  const location = useLocation()

  async function handleGoogleLogin() {
    try {
      const user = await loginWithGoogle()
      console.log('Google Login Successful:', user)
      alert(`Welcome ${user.displayName}`)
    } catch (error) {
      console.error('Google Login Error:', error)
      alert(error.message)
    }
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    const form = event.currentTarget
    if (register) {
      const password = form.elements.namedItem('password')
      const confirmation = form.elements.namedItem('confirmPassword')
      confirmation.setCustomValidity(password.value === confirmation.value ? '' : 'Passwords must match.')
      if (!form.reportValidity()) return
    }
    if (loginVisual) {
      const data = new FormData(form)
      const identifier = String(data.get('email')).trim()
      const password = String(data.get('password'))
      setBusy(true); setServerError('')
      try {
        if (!register && isAdminCredential(identifier, password)) {
          startAdminSession()
          navigate('/admin', { replace: true })
          return
        }
        const result = await api(register ? '/auth/register' : '/auth/login', {
          method: 'POST',
          body: register
            ? { name: String(data.get('name')).trim(), email: identifier, phone: String(data.get('phone')).trim(), password }
            : { email: identifier, password },
        })
        localStorage.setItem('sajawat-auth-token', result.token)
        signIn({ identifier: result.user.email, name: result.user.name, phone: result.user.phone })
        navigate(location.state?.returnTo || '/profile', { replace: true, state: location.state?.returnState })
      } catch (error) { setServerError(error.message) }
      finally { setBusy(false) }
      return
    }
    setDone(true)
  }

  if (loginVisual) {
    return <section className={`auth-login-page${register ? ' auth-register-page' : ''}`} aria-label={register ? 'Create customer account' : 'Customer account login'}>
      <div className="auth-login-image"><img src={livingRoomImage} alt="Warm living room with comfortable furniture" /><span>SAJAWAT NIKETAN <i /> MADE FOR THE WAY YOU LIVE</span></div>
      <div className="auth-login-side">
        {done ? <div className="auth-login-success"><div><Check /></div><h1>{success}</h1><p>Your demo session is ready. No credentials have been sent to a server.</p></div> : <form className="auth-login-card" onSubmit={handleSubmit}>
          <h1>{register ? 'Sign Up' : 'Login'}</h1>
          {!register && <p className="auth-login-intro">Access your account</p>}
          {register && <label className="auth-login-field"><UserRound aria-hidden="true" /><input type="text" name="name" placeholder="Your Name" aria-label="Your Name" autoComplete="name" required /></label>}
          <label className="auth-login-field"><Mail aria-hidden="true" /><input type={register ? 'email' : 'text'} name="email" placeholder={register ? 'Email Address' : 'Email or Mobile Number'} aria-label={register ? 'Email Address' : 'Email or Mobile Number'} autoComplete="username" required /></label>
          {register && <label className="auth-login-field"><Phone aria-hidden="true" /><input type="tel" name="phone" placeholder="Mobile Number" aria-label="Mobile Number" autoComplete="tel" inputMode="tel" pattern="[+0-9()\\s-]{10,18}" title="Enter a valid mobile number" minLength={10} maxLength={18} required /></label>}
          <label className="auth-login-field"><LockKeyhole aria-hidden="true" /><input type={showPassword ? 'text' : 'password'} name="password" placeholder="Password" aria-label="Password" autoComplete={register ? 'new-password' : 'current-password'} minLength={8} required /><button className="auth-password-toggle" type="button" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((visible) => !visible)}>{showPassword ? <EyeOff /> : <Eye />}</button></label>
          {register && <label className="auth-login-field"><LockKeyhole aria-hidden="true" /><input type="password" name="confirmPassword" placeholder="Confirm Password" aria-label="Confirm Password" autoComplete="new-password" minLength={8} required /></label>}
          {!register && <div className="auth-login-forgot"><a href="mailto:vardhansingh38@gmail.com?subject=Login%20assistance">Forgot Password?</a></div>}
          {serverError && <p role="alert" className="auth-google-notice">{serverError}</p>}
          <button className="auth-login-submit" type="submit" disabled={busy}>{busy ? 'Please wait…' : register ? submitLabel : 'Login'}</button>
          {!register && <><div className="auth-login-divider"><span />or continue with<span /></div>
            <button className="auth-google-button" type="button" onClick={handleGoogleLogin}><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.55-.2-2.27H12v4.51h6.44a5.5 5.5 0 0 1-2.39 3.61v2.94h3.87c2.26-2.08 3.57-5.15 3.57-8.79Z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.08 7.95-2.94l-3.87-2.94c-1.08.72-2.46 1.15-4.08 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.03A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.27 14.31a7.2 7.2 0 0 1 0-4.62V6.66H1.27a12 12 0 0 0 0 10.68l4-3.03Z"/><path fill="#EA4335" d="M12 4.73c1.77 0 3.36.61 4.61 1.82l3.45-3.45C17.95 1.16 15.24 0 12 0A12 12 0 0 0 1.27 6.66l4 3.03C6.22 6.84 8.87 4.73 12 4.73Z"/></svg>Continue with Google</button>
            {googleNotice && <p className="auth-google-notice" role="status">{googleNotice}</p>}</>}
          <p className="auth-login-switch">{register ? 'Already have an account?' : 'Don’t have an account?'} <Link to={linkTo} state={location.state}>{register ? 'Login' : 'Sign Up'}</Link></p>
        </form>}
      </div>
    </section>
  }
  return <section className="auth-page"><div className="auth-copy"><span className="small-label">{eyebrow}</span><h1>{title}</h1><p>{copy}</p><div className="auth-note"><ShieldCheck /><span>This demo uses local frontend state only. Your information is not sent or stored as an account.</span></div></div><div className="auth-form-wrap">{done ? <div className="form-success"><div><Check /></div><h2>{success}</h2><p>No credentials have been sent to a server.</p></div> : <form className="auth-form" onSubmit={handleSubmit}><h2>{register ? 'Your details' : 'Your account'}</h2>{register && <FormField label="Your name" placeholder="Name" required name="name" autoComplete="name" />}<FormField label="Email address" placeholder="you@example.com" type="email" required name="email" autoComplete="email" /><FormField label="Password" placeholder="At least 8 characters" type="password" minLength={8} required name="password" autoComplete={register ? 'new-password' : 'current-password'} />{register && <FormField label="Confirm password" placeholder="Enter your password again" type="password" minLength={8} required name="confirmPassword" autoComplete="new-password" />}<button className="button button-dark">{submitLabel} <ArrowRight size={15} /></button><p className="auth-switch">{linkText} <Link to={linkTo}>{linkLabel}</Link></p><span className="demo-caption">Demo only · no backend account is created</span></form>}</div></section>
}
