import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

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

  return (
    <main className="container">
      <h1>{isProducer ? 'Orders for my produce' : 'My orders'}</h1>

      {actionError && <p className="form-error">{actionError}</p>}
      {notice && <p className="form-success">{notice}</p>}
      {orders.length === 0 && <p>No orders yet.</p>}

      {orders.map((order) => (
        <div key={order.id}>
          <p>
            #{order.id} {order.listing_name}, {order.quantity_kg} kg,
            KES {Number(order.total_amount).toLocaleString()}, status: {order.status}
          </p>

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
                className="btn"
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
              className="btn"
              disabled={busyId === order.id}
              onClick={() => act(order.id, 'cancel')}
            >
              Cancel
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
                className="btn"
                onClick={() => setDisputeId(disputeId === order.id ? null : order.id)}
              >
                Report a problem
              </button>
            </>
          )}

          {isBuyer && order.status === 'delivered' && disputeId === order.id && (
            <div>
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
    </main>
  )
}

export default Orders