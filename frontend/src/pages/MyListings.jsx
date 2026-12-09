import { useState, useEffect } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'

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
  if (loading) return <main className="container"><p>Loading...</p></main>
  if (error) return <main className="container"><p>{error}</p></main>

  return (
    <main className="container">
      <h1>My listings</h1>

      <Link to="/my-listings/new" className="btn">Add new produce</Link>

      {actionError && <p className="form-error">{actionError}</p>}
      {listings.length === 0 && <p>You have not added any produce yet.</p>}

      {listings.map((item) => (
        <div key={item.id}>
          <p>
            #{item.id} {item.product_name}, KES {Number(item.price_per_kg).toLocaleString()} per kg,
            {' '}{Number(item.quantity_kg).toLocaleString()} kg,
            {' '}{item.is_available ? 'Available' : 'Hidden'}
          </p>
          <Link to={`/my-listings/${item.id}/edit`} className="btn btn-outline">
            Edit
          </Link>
          <button className="btn" onClick={() => toggleAvailable(item)}>
            {item.is_available ? 'Mark unavailable' : 'Mark available'}
          </button>
          <button className="btn" onClick={() => removeListing(item)}>
            Delete
          </button>
        </div>
      ))}
    </main>
  )
}

export default MyListings