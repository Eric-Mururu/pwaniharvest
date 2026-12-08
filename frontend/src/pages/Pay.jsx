import { useState, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import './Login.css'

function Pay() {
  const { orderId } = useParams()
  const { token, user } = useAuth()
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('idle')
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    if (!token) return
    api(`/payments/status/${orderId}/`, { token })
      .then((data) => {
        if (data.payment_status === 'held' || data.payment_status === 'released') {
          setStatus('held')
        } else if (data.payment_status === 'pending') {
          setStatus('waiting')
        }
      })
      .catch(() => {
        // if this check fails we simply show the normal form
      })
      .finally(() => setChecking(false))
  }, [orderId, token])

  useEffect(() => {
    if (status !== 'waiting') return

    let tries = 0
    const timer = setInterval(async () => {
      tries += 1
      try {
        const data = await api(`/payments/status/${orderId}/`, { token })
        if (data.payment_status === 'held') {
          setStatus('held')
        } else if (data.payment_status === 'failed') {
          setStatus('failed')
        } else if (tries >= 20) {
          setStatus('timeout')
        }
      } catch {
        // one failed check is fine, we try again in 3 seconds
      }
    }, 3000)

    return () => clearInterval(timer)
  }, [status, orderId, token])

  async function handlePay(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)

    try {
      const data = await api('/payments/initiate/', {
        method: 'POST',
        token,
        body: { order_id: Number(orderId), phone_number: phone },
      })
      setMessage(data.detail)
      setStatus('waiting')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'buyer') {
    return <main className="container"><p>Only buyers can pay for orders.</p></main>
  }
  if (checking) {
    return <main className="container"><p>Loading...</p></main>
  }

  if (status === 'held') {
    return (
      <main className="container">
        <div className="login-card login-done">
          <h1>Payment received</h1>
          <p>
            Your money is held safely. It is only released to the seller after
            you confirm that your produce arrived.
          </p>
          <Link to="/orders" className="btn">Back to my orders</Link>
        </div>
      </main>
    )
  }

  return (
    <main className="container">
      <h1>Pay with M-Pesa</h1>

      <form className="login-card" onSubmit={handlePay}>
        <p>Order #{orderId}</p>

        {error && <p className="form-error">{error}</p>}

        {status === 'idle' && (
          <>
            <label htmlFor="phone">M-Pesa phone number</label>
            <input
              id="phone"
              type="tel"
              placeholder="07XXXXXXXX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
            />

            <button type="submit" className="btn" disabled={loading}>
              {loading ? 'Sending request...' : 'Pay now'}
            </button>
          </>
        )}

        {status === 'waiting' && (
          <p className="form-success">{message} Waiting for confirmation...</p>
        )}

        {status === 'failed' && (
          <>
            <p className="form-error">
              The payment was not completed. You can try again.
            </p>
            <button type="button" className="btn" onClick={() => setStatus('idle')}>
              Try again
            </button>
          </>
        )}

        {status === 'timeout' && (
          <p>
            We have not received a confirmation yet. Check your orders page in
            a moment.
          </p>
        )}

        <p className="form-switch">
          <Link to="/orders">← Back to my orders</Link>
        </p>
      </form>
    </main>
  )
}

export default Pay