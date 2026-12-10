import { useState, useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import PageBanner from '../components/PageBanner'
import './ListingDetail.css'

const CATEGORY_LABELS = {
  fish: 'Fish and seafood',
  fruit: 'Fruit',
  vegetable: 'Vegetables',
  grain: 'Grains and legumes',
  other: 'Other',
}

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

  if (error) {
    return (
      <main className="container detail-main">
        <p className="form-error">{error}</p>
        <Link to="/listings" className="back-link">← Back to listings</Link>
      </main>
    )
  }
  if (!item) return <main className="container"><p>Loading...</p></main>

  const isBuyer = user?.role === 'buyer'
  const estimate = Number(quantity || 0) * Number(item.price_per_kg)

  return (
    <>
      <PageBanner title="Product details" crumb={item.product_name} />

      <main className="container detail-main">
        <Link to="/listings" className="back-link">← Back to listings</Link>

        <div className="detail-grid">
          <div className="detail-photo-wrap">
            {item.photo ? (
              <img
                className="detail-photo"
                src={item.photo}
                alt={item.product_name}
                width="640"
                height="480"
                decoding="async"
              />
            ) : (
              <div className="detail-photo-empty">No photo</div>
            )}
          </div>

          <div className="detail-info">
            <p className="detail-category">
              {CATEGORY_LABELS[item.category] || item.category}
            </p>
            <h2 className="detail-name">{item.product_name}</h2>
            <p className="detail-price">
              KES {Number(item.price_per_kg).toLocaleString()} <span>per kg</span>
            </p>
            <p className="detail-stock">
              {Number(item.quantity_kg).toLocaleString()} kg available
            </p>

            <ul className="detail-facts">
              <li><strong>Sold by</strong> {item.producer_name}</li>
              <li><strong>Area</strong> {item.sub_county}</li>
              <li><strong>Pickup</strong> {item.pickup_location}</li>
            </ul>

            <div className="order-box">
              {!item.is_available && <p>This produce is currently unavailable.</p>}

              {item.is_available && !token && (
                <>
                  <p>Log in as a buyer to place an order.</p>
                  <Link to="/login" className="btn">Login</Link>
                </>
              )}

              {item.is_available && token && !isBuyer && (
                <p>Only buyers can place orders.</p>
              )}

              {item.is_available && isBuyer && ordered && (
                <>
                  <p className="form-success">
                    Order placed. The seller will accept it, and then you can pay
                    with M-Pesa.
                  </p>
                  <Link to="/orders" className="btn">View my orders</Link>
                </>
              )}

              {item.is_available && isBuyer && !ordered && (
                <form onSubmit={handleOrder}>
                  <label htmlFor="quantity">Quantity (kg)</label>
                  <input
                    id="quantity"
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                  />

                  <div className="order-total">
                    <span>Total</span>
                    <span>KES {estimate.toLocaleString()}</span>
                  </div>

                  {orderError && <p className="form-error">{orderError}</p>}

                  <button type="submit" className="btn" disabled={ordering}>
                    {ordering ? 'Placing order...' : 'Place order'}
                  </button>

                  <p className="order-note">
                    <ShieldCheck size={18} />
                    Your M-Pesa payment is held safely until you confirm that your
                    produce arrived.
                  </p>
                </form>
              )}
            </div>
          </div>
        </div>

          {item.description && (
          <section className="detail-desc">
            <div className="detail-desc-head">
              <span className="detail-desc-tab">Description</span>
            </div>
            <p className="detail-desc-body">{item.description}</p>
          </section>
        )}
      </main>
    </>
  )
}

export default ListingDetail