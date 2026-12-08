import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

function ListingDetail() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const [item, setItem] = useState(null)
  const [error, setError] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [orderError, setOrderError] = useState('')
  const [ordering, setOrdering] = useState(false)
  const [ordered, setOrdered] = useState(false)

  useEffect(() => {
    api(`/listings/${id}/`)
      .then((data) => setItem(data))
      .catch((err) => setError(err.message))
  }, [id])

  async function handleOrder(e) {
    e.preventDefault()
    setOrderError('')
    setOrdering(true)

    try {
      await api('/orders/', {
        method: 'POST',
        token,
        body: { listing: item.id, quantity_kg: quantity },
      })
      setOrdered(true)
    } catch (err) {
      setOrderError(err.message)
    } finally {
      setOrdering(false)
    }
  }

  if (error) return <main className="container"><p>{error}</p></main>
  if (!item) return <main className="container"><p>Loading...</p></main>

  const estimate = Number(quantity || 0) * Number(item.price_per_kg)

  return (
    <main className="container">
      <Link to="/listings">← Back to listings</Link>
      <h1>{item.product_name}</h1>

      {item.photo && (
        <img src={item.photo} alt={item.product_name} className="detail-photo" />
      )}

      <p>KES {Number(item.price_per_kg).toLocaleString()} per kg</p>
      <p>{Number(item.quantity_kg).toLocaleString()} kg available</p>
      <p>{item.description}</p>
      <p>Pickup: {item.pickup_location}, {item.sub_county}</p>
      <p>Sold by {item.producer_name}</p>

      {!token && (
        <p><Link to="/login">Log in</Link> as a buyer to place an order.</p>
      )}

      {token && user?.role !== 'buyer' && (
        <p>Only buyers can place orders.</p>
      )}

      {user?.role === 'buyer' && ordered && (
        <p>Order placed! The producer will review it and accept it.</p>
      )}

      {user?.role === 'buyer' && !ordered && (
        <form onSubmit={handleOrder}>
          {orderError && <p className="form-error">{orderError}</p>}

          <label htmlFor="quantity">Quantity (kg)</label>
          <input
            id="quantity"
            type="number"
            min="0.01"
            step="0.01"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />

          <p>Estimated total: KES {estimate.toLocaleString()}</p>

          <button type="submit" className="btn" disabled={ordering}>
            {ordering ? 'Placing order...' : 'Place order'}
          </button>
        </form>
      )}
    </main>
  )
}

export default ListingDetail