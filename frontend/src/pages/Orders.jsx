import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import PageBanner from '../components/PageBanner'
import './Orders.css'

const TABS = [
  { key: 'ongoing', label: 'Ongoing', statuses: ['pending', 'confirmed', 'delivered'] },
  { key: 'completed', label: 'Completed', statuses: ['fulfilled'] },
  { key: 'cancelled', label: 'Cancelled', statuses: ['cancelled'] },
]

function Orders() {
  const { token, user } = useAuth()
  const [orders, setOrders] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [busyId, setBusyId] = useState(null)
  const [actionError, setActionError] = useState('')
  const [notice, setNotice] = useState('')
  const [disputeId, setDisputeId] = useState(null)
  const [reason, setReason] = useState('')
  const [tab, setTab] = useState('ongoing')

  useEffect(() => {
    if (!token) return
    api('/orders/', { token })
      .then((data) => setOrders(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token, reload])

  async function act(orderId, action) {
    setActionError('')
    setNotice('')
    setBusyId(orderId)
    try {
      await api(`/orders/${orderId}/${action}/`, { method: 'POST', token })
      setReload((n) => n + 1)
    } catch (err) {
      setActionError(err.message)
    } finally {
      setBusyId(null)
    }
  }

  async function sendDispute(orderId) {
    setActionError('')
    setNotice('')
    try {
      await api(`/orders/${orderId}/dispute/`, {
        method: 'POST',
        token,
        body: { reason },
      })
      setNotice(
        'Your problem was sent to the admin. Your money stays held until they decide.'
      )
      setDisputeId(null)
      setReason('')
    } catch (err) {
      setActionError(err.message)
    }
  }

  if (!token) return <Navigate to="/login" replace />
  if (loading) return <main className="container"><p>Loading...</p></main>
  if (error) return <main className="container"><p>{error}</p></main>

  const isProducer = user?.role === 'producer'
  const isBuyer = user?.role === 'buyer'
  const currentTab = TABS.find((t) => t.key === tab)
  const shown = orders.filter((o) => currentTab.statuses.includes(o.status))

  return (
    <>
      <PageBanner
        title={isProducer ? 'Orders for my produce' : 'My orders'}
        crumb="Orders"
      />

      <main className="container">
        <div className="orders-tabs">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              className={tab === t.key ? 'orders-tab active' : 'orders-tab'}
              onClick={() => setTab(t.key)}
            >
              {t.label} ({orders.filter((o) => t.statuses.includes(o.status)).length})
            </button>
          ))}
        </div>

        {actionError && <p className="form-error">{actionError}</p>}
        {notice && <p className="form-success">{notice}</p>}
        {shown.length === 0 && <p>No {currentTab.label.toLowerCase()} orders.</p>}

        <div className="orders-list">
          {shown.map((order) => (
            <div key={order.id} className="order-card">
              <div className="order-top">
                {order.listing_photo ? (
                  <img
                    className="order-photo"
                    src={order.listing_photo}
                    alt={order.listing_name}
                    width="96"
                    height="96"
                    loading="lazy"
                    decoding="async"
                  />
                ) : (
                  <div className="order-photo order-photo-empty">No photo</div>
                )}

                <div className="order-info">
                  <div className="order-title-row">
                    <p className="order-title">{order.listing_name}</p>
                    <span className={`badge badge-${order.status}`}>{order.status}</span>
                  </div>
                  <p className="order-meta">
                    {Number(order.quantity_kg)} kg × KES {Number(order.unit_price).toLocaleString()}
                  </p>
                  <p className="order-meta">
                    {isProducer ? `Buyer: ${order.buyer_name}` : `Seller: ${order.producer_name}`}
                  </p>
                  <p className="order-meta">Pickup: {order.pickup_location}</p>
                  <p className="order-total">KES {Number(order.total_amount).toLocaleString()}</p>
                </div>
              </div>

              <div className="order-foot">
                <p className="order-id">#{order.id}</p>

                <div className="order-actions">
                  {isProducer && order.status === 'pending' && (
                    <>
                      <button
                        className="btn"
                        disabled={busyId === order.id}
                        onClick={() => act(order.id, 'accept')}
                      >
                        Accept
                      </button>
                      <button
                        className="btn btn-outline"
                        disabled={busyId === order.id}
                        onClick={() => act(order.id, 'reject')}
                      >
                        Reject
                      </button>
                    </>
                  )}

                  {isProducer && order.status === 'confirmed' && (
                    <button
                      className="btn"
                      disabled={busyId === order.id}
                      onClick={() => act(order.id, 'deliver')}
                    >
                      Mark as delivered
                    </button>
                  )}

                  {isBuyer && order.status === 'pending' && (
                    <button
                      className="btn btn-outline"
                      disabled={busyId === order.id}
                      onClick={() => act(order.id, 'cancel')}
                    >
                      Cancel order
                    </button>
                  )}

                  {isBuyer && order.status === 'confirmed' && (
                    <Link to={`/pay/${order.id}`} className="btn">
                      Pay with M-Pesa
                    </Link>
                  )}

                  {isBuyer && order.status === 'delivered' && (
                    <>
                      <button
                        className="btn"
                        disabled={busyId === order.id}
                        onClick={() => act(order.id, 'confirm_receipt')}
                      >
                        I received it
                      </button>
                      <button
                        className="btn btn-outline"
                        onClick={() =>
                          setDisputeId(disputeId === order.id ? null : order.id)
                        }
                      >
                        Report a problem
                      </button>
                    </>
                  )}
                </div>
              </div>

              {isBuyer && order.status === 'delivered' && disputeId === order.id && (
                <div className="dispute-box">
                  <label htmlFor={`reason-${order.id}`}>What went wrong?</label>
                  <textarea
                    id={`reason-${order.id}`}
                    rows="3"
                    value={reason}
                    onChange={(e) => setReason(e.target.value)}
                  />
                  <button className="btn" onClick={() => sendDispute(order.id)}>
                    Send to admin
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </main>
    </>
  )
}

export default Orders