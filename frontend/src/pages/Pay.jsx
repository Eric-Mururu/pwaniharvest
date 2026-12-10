import { useState, useEffect } from 'react'
import { useParams, Link, Navigate } from 'react-router-dom'
import { CircleCheck, ShieldCheck, Smartphone } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import PageBanner from '../components/PageBanner'
import './Pay.css'

function Pay() {
  const { orderId } = useParams()
  const { token, user } = useAuth()
  const [phone, setPhone] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState('idle')
  const [checking, setChecking] = useState(true)
  const [order, setOrder] = useState(null)

  useEffect(() => {
    if (!token) return
    api('/orders/', { token })
      .then((data) => {
        setOrder(data.find((o) => String(o.id) === orderId) || null)
      })
      .catch(() => {
        // the summary is only decoration, the page works without it
      })
  }, [orderId, token])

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

  let blocked = ''
  if (order && status === 'idle' && order.status !== 'confirmed') {
    blocked =
      order.status === 'pending'
        ? 'The seller has not accepted this order yet. You can pay as soon as they accept it.'
        : `This order cannot be paid right now (it is ${order.status}).`
  }

  const summary = order && (
    <div className="pay-summary">
      {order.listing_photo ? (
        <img
          className="pay-photo"
          src={order.listing_photo}
          alt={order.listing_name}
          width="96"
          height="96"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="pay-photo pay-photo-empty">No photo</div>
      )}
      <div className="pay-summary-info">
        <p className="pay-order-id">Order #{order.id}</p>
        <p className="pay-name">{order.listing_name}</p>
        <p className="pay-meta">
          {Number(order.quantity_kg)} kg × KES {Number(order.unit_price).toLocaleString()}
        </p>
      </div>
      <p className="pay-total">KES {Number(order.total_amount).toLocaleString()}</p>
    </div>
  )

  if (status === 'held') {
    return (
      <>
        <PageBanner title="Pay with M-Pesa" crumb="Payment" />
        <main className="container pay-main">
          <div className="pay-card pay-center">
            <span className="pay-icon pay-icon-success">
              <CircleCheck size={40} />
            </span>
            <h2 className="pay-title">Payment received</h2>
            <p className="pay-text">
              Your money is held safely. It is only released to the seller after
              you confirm that your produce arrived.
            </p>
            <Link to="/orders" className="btn">Back to my orders</Link>
          </div>
        </main>
      </>
    )
  }

  return (
    <>
      <PageBanner title="Pay with M-Pesa" crumb="Payment" />

      <main className="container pay-main">
        <div className="pay-card">
          {summary}

          {blocked && (
            <div className="pay-center">
              <p className="pay-text">{blocked}</p>
              <Link to="/orders" className="btn">Back to my orders</Link>
            </div>
          )}

          {status === 'idle' && !blocked && (
            <form onSubmit={handlePay}>
              <label htmlFor="phone">M-Pesa phone number</label>
              <input
                id="phone"
                type="tel"
                inputMode="tel"
                placeholder="07XXXXXXXX"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />

              {error && <p className="form-error pay-error">{error}</p>}

              <button type="submit" className="btn pay-btn" disabled={loading}>
                {loading
                  ? 'Sending request...'
                  : order
                    ? `Pay KES ${Number(order.total_amount).toLocaleString()}`
                    : 'Pay now'}
              </button>

              <p className="pay-note">
                <Smartphone size={18} />
                You will get an M-Pesa prompt on your phone. Enter your PIN to
                finish.
              </p>
            </form>
          )}

          {status === 'waiting' && (
            <div className="pay-center">
              <div className="pay-spinner" aria-hidden="true" />
              <h2 className="pay-title">Check your phone</h2>
              <p className="pay-text">
                {message || 'An M-Pesa request was sent to your phone.'} Enter your
                PIN to approve. This page updates by itself.
              </p>
            </div>
          )}

          {status === 'failed' && (
            <div className="pay-center">
              <p className="form-error">
                The payment was not completed. You can try again.
              </p>
              <button type="button" className="btn" onClick={() => setStatus('idle')}>
                Try again
              </button>
            </div>
          )}

          {status === 'timeout' && (
            <div className="pay-center">
              <p className="pay-text">
                We have not received a confirmation yet. If you cancelled the
                request or it expired, you can try again.
              </p>
              <button type="button" className="btn" onClick={() => setStatus('idle')}>
                Try again
              </button>
            </div>
          )}

          <p className="pay-note pay-note-safe">
            <ShieldCheck size={18} />
            Your money is held safely until you confirm that your produce arrived.
          </p>

          <Link to="/orders" className="pay-back">← Back to my orders</Link>
        </div>
      </main>
    </>
  )
}

export default Pay
