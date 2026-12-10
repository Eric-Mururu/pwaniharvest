import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { Eye, EyeOff, MapPin, Package, Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import PageBanner from '../components/PageBanner'
import './MyListings.css'

const CATEGORY_LABELS = {
  fish: 'Fish and seafood',
  fruit: 'Fruit',
  vegetable: 'Vegetables',
  grain: 'Grains and legumes',
  other: 'Other',
}

function MyListings() {
  const { token, user } = useAuth()
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [reload, setReload] = useState(0)
  const [actionError, setActionError] = useState('')

  useEffect(() => {
    if (!token || user?.role !== 'producer') return
    api('/listings/mine/', { token })
      .then((data) => setListings(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [token, user, reload])

  async function toggleAvailable(item) {
    setActionError('')
    try {
      await api(`/listings/${item.id}/`, {
        method: 'PATCH',
        token,
        body: { is_available: !item.is_available },
      })
      setReload((n) => n + 1)
    } catch (err) {
      setActionError(err.message)
    }
  }

  async function removeListing(item) {
    if (!window.confirm(`Delete "${item.product_name}"?`)) return
    setActionError('')
    try {
      await api(`/listings/${item.id}/`, { method: 'DELETE', token })
      setReload((n) => n + 1)
    } catch (err) {
      setActionError(err.message)
    }
  }

  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'producer') {
    return <main className="container"><p>Only producers have listings.</p></main>
  }

  const availableCount = listings.filter((item) => item.is_available).length
  const hiddenCount = listings.length - availableCount

  return (
    <>
      <PageBanner title="My listings" crumb="My listings" />

      <main className="container my-listings-main">
        <div className="my-listings-heading">
          <div>
            <p className="my-listings-eyebrow">Your farm, your storefront</p>
            <h2>Manage your produce</h2>
            <p className="my-listings-description">
              Keep your stock up to date and ready for local buyers.
            </p>
          </div>
          <Link to="/my-listings/new" className="btn my-listings-add">
            <Plus size={18} aria-hidden="true" />
            Add new produce
          </Link>
        </div>

        <section className="my-listings-stats" aria-label="Listing summary">
          <div className="my-listings-stat">
            <span className="my-listings-stat-icon">
              <Package size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="my-listings-stat-value">{listings.length}</p>
              <p className="my-listings-stat-label">Total listings</p>
            </div>
          </div>
          <div className="my-listings-stat">
            <span className="my-listings-stat-icon my-listings-stat-icon-active">
              <Eye size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="my-listings-stat-value">{availableCount}</p>
              <p className="my-listings-stat-label">Available to buyers</p>
            </div>
          </div>
          <div className="my-listings-stat">
            <span className="my-listings-stat-icon my-listings-stat-icon-hidden">
              <EyeOff size={20} aria-hidden="true" />
            </span>
            <div>
              <p className="my-listings-stat-value">{hiddenCount}</p>
              <p className="my-listings-stat-label">Currently hidden</p>
            </div>
          </div>
        </section>

        <div className="my-listings-section-heading">
          <div>
            <h2>Your inventory</h2>
            <p>Update prices, stock, and listing visibility.</p>
          </div>
          <span className="my-listings-count">
            {listings.length} {listings.length === 1 ? 'listing' : 'listings'}
          </span>
        </div>

        {actionError && <p className="form-error my-listings-error" role="alert">{actionError}</p>}
        {loading && <p className="my-listings-message">Loading your listings...</p>}
        {error && <p className="form-error my-listings-error" role="alert">{error}</p>}

        {!loading && !error && listings.length === 0 && (
          <div className="my-listings-empty">
            <span className="my-listings-empty-icon">
              <Package size={28} aria-hidden="true" />
            </span>
            <h3>Your storefront is ready</h3>
            <p>Add your first produce listing to start reaching buyers in your area.</p>
            <Link to="/my-listings/new" className="btn">
              <Plus size={18} aria-hidden="true" />
              Add your first listing
            </Link>
          </div>
        )}

        {!loading && !error && listings.length > 0 && (
          <div className="my-listings-grid">
            {listings.map((item) => (
              <article key={item.id} className="my-listing-card">
                <div className="my-listing-image-wrap">
                  {item.photo ? (
                    <img
                      className="my-listing-image"
                      src={item.photo}
                      alt={item.product_name}
                      width="400"
                      height="300"
                      loading="lazy"
                      decoding="async"
                    />
                  ) : (
                    <div className="my-listing-image my-listing-image-empty">
                      <Package size={32} aria-hidden="true" />
                      <span>No photo yet</span>
                    </div>
                  )}
                  <span
                    className={`my-listing-status ${item.is_available ? 'is-available' : 'is-hidden'}`}
                  >
                    {item.is_available ? 'Available' : 'Hidden'}
                  </span>
                </div>

                <div className="my-listing-content">
                  <div className="my-listing-category-row">
                    <span className="my-listing-category">
                      {CATEGORY_LABELS[item.category] || item.category}
                    </span>
                    <span className="my-listing-id">#{item.id}</span>
                  </div>
                  <h3 className="my-listing-name">{item.product_name}</h3>
                  <p className="my-listing-location">
                    <MapPin size={15} aria-hidden="true" />
                    {item.sub_county}
                  </p>

                  <div className="my-listing-details">
                    <div>
                      <span className="my-listing-detail-label">Price per kg</span>
                      <strong>KES {Number(item.price_per_kg).toLocaleString()}</strong>
                    </div>
                    <div>
                      <span className="my-listing-detail-label">In stock</span>
                      <strong>{Number(item.quantity_kg).toLocaleString()} kg</strong>
                    </div>
                  </div>

                  <div className="my-listing-actions">
                    <Link
                      to={`/my-listings/${item.id}/edit`}
                      className="btn btn-outline my-listing-action"
                    >
                      <Pencil size={15} aria-hidden="true" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      className="btn btn-outline my-listing-action"
                      onClick={() => toggleAvailable(item)}
                    >
                      {item.is_available ? (
                        <><EyeOff size={15} aria-hidden="true" /> Hide</>
                      ) : (
                        <><Eye size={15} aria-hidden="true" /> Make live</>
                      )}
                    </button>
                    <button
                      type="button"
                      className="my-listing-delete"
                      aria-label={`Delete ${item.product_name}`}
                      title="Delete listing"
                      onClick={() => removeListing(item)}
                    >
                      <Trash2 size={17} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  )
}

export default MyListings