import { useState } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import './Login.css'

function Register() {
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState('buyer')
  const [phone, setPhone] = useState('')
  const [idNumber, setIdNumber] = useState('')
  const [location, setLocation] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const body = { username, email, password, role }
    if (role === 'producer') {
      body.phone_number = phone
      body.id_number = idNumber
      body.location = location
    }

    try {
      await api('/auth/register/', { method: 'POST', body })
      setDone(true)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (done) {
    return (
      <main className="container">
        <div className="login-card login-done">
          <h1>Account created</h1>
          <p>
            {role === 'producer'
              ? 'Your account is waiting for admin approval before you can sell.'
              : 'You can now log in and start buying.'}
          </p>
          <Link to="/login" className="btn">Go to login</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="container">
      <h1>Create an account</h1>

      <form className="login-card" onSubmit={handleSubmit}>
        {error && <p className="form-error">{error}</p>}

        <p className="role-label">I am a</p>
        <div className="role-toggle">
          <button
            type="button"
            className={role === 'buyer' ? 'role-option active' : 'role-option'}
            aria-pressed={role === 'buyer'}
            onClick={() => setRole('buyer')}
          >
            Buyer
          </button>
          <button
            type="button"
            className={role === 'producer' ? 'role-option active' : 'role-option'}
            aria-pressed={role === 'producer'}
            onClick={() => setRole('producer')}
          >
            Producer
          </button>
        </div>

        <label htmlFor="username">Username</label>
        <input
          id="username"
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {role === 'producer' && (
          <>
            <label htmlFor="phone">Phone number</label>
            <input
              id="phone"
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <label htmlFor="idNumber">ID number</label>
            <input
              id="idNumber"
              type="text"
              value={idNumber}
              onChange={(e) => setIdNumber(e.target.value)}
            />

            <label htmlFor="location">Location</label>
            <input
              id="location"
              type="text"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
            />
          </>
        )}

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Creating account...' : 'Register'}
        </button>
        <p className="form-switch">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </form>
    </main>
  )
}

export default Register