import { useState, useEffect } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import './Login.css'

const SUB_COUNTIES = [
  'Kilifi North',
  'Kilifi South',
  'Kaloleni',
  'Rabai',
  'Ganze',
  'Malindi',
  'Magarini',
]

function EditListing() {
  const { id } = useParams()
  const { token, user } = useAuth()
  const navigate = useNavigate()

  const [fields, setFields] = useState(null)
  const [currentPhoto, setCurrentPhoto] = useState(null)
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!token) return
    api(`/listings/${id}/`, { token })
      .then((data) => {
        setFields({
          product_name: data.product_name,
          category: data.category,
          description: data.description,
          quantity_kg: data.quantity_kg,
          price_per_kg: data.price_per_kg,
          sub_county: data.sub_county,
          pickup_location: data.pickup_location,
        })
        setCurrentPhoto(data.photo)
      })
      .catch((err) => setError(err.message))
  }, [token, id])

  function handleChange(e) {
    setFields({ ...fields, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const data = new FormData()
    Object.entries(fields).forEach(([name, value]) => data.append(name, value))
    if (photo) {
      data.append('photo', photo)
    }

    try {
      await api(`/listings/${id}/`, { method: 'PATCH', body: data, token })
      navigate('/my-listings')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'producer') {
    return <main className="container"><p>Only producers can edit produce.</p></main>
  }
  if (!fields) {
    return (
      <main className="container">
        <p>{error || 'Loading...'}</p>
      </main>
    )
  }

  return (
    <main className="container">
      <form className="login-card" onSubmit={handleSubmit}>
        <h1>Edit produce</h1>

        {error && <p className="form-error">{error}</p>}

        <label htmlFor="product_name">Product name</label>
        <input
          id="product_name"
          name="product_name"
          type="text"
          value={fields.product_name}
          onChange={handleChange}
        />

        <label htmlFor="category">Category</label>
        <select
          id="category"
          name="category"
          value={fields.category}
          onChange={handleChange}
        >
          <option value="fish">Fish and seafood</option>
          <option value="fruit">Fruit</option>
          <option value="vegetable">Vegetables</option>
          <option value="grain">Grains and legumes</option>
          <option value="other">Other</option>
        </select>

        <label htmlFor="description">Description</label>
        <textarea
          id="description"
          name="description"
          rows="4"
          value={fields.description}
          onChange={handleChange}
        />

        <label htmlFor="quantity_kg">Quantity available (kg)</label>
        <input
          id="quantity_kg"
          name="quantity_kg"
          type="number"
          min="0"
          step="0.01"
          value={fields.quantity_kg}
          onChange={handleChange}
        />

        <label htmlFor="price_per_kg">Price per kg (KES)</label>
        <input
          id="price_per_kg"
          name="price_per_kg"
          type="number"
          min="0"
          step="0.01"
          value={fields.price_per_kg}
          onChange={handleChange}
        />

        <label htmlFor="sub_county">Sub-county</label>
        <select
          id="sub_county"
          name="sub_county"
          value={fields.sub_county}
          onChange={handleChange}
        >
          {SUB_COUNTIES.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>

        <label htmlFor="pickup_location">Pickup location</label>
        <input
          id="pickup_location"
          name="pickup_location"
          type="text"
          value={fields.pickup_location}
          onChange={handleChange}
        />

        <label htmlFor="photo">Photo (leave empty to keep the current one)</label>
        {currentPhoto && (
          <img
            src={currentPhoto}
            alt="Current"
            style={{ width: 96, height: 96, objectFit: 'cover', borderRadius: 8, marginBottom: 8 }}
          />
        )}
        <input
          id="photo"
          type="file"
          accept="image/*"
          onChange={(e) => setPhoto(e.target.files[0])}
        />

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Saving...' : 'Save changes'}
        </button>

        <p className="form-switch">
          <Link to="/my-listings">Cancel</Link>
        </p>
      </form>
    </main>
  )
}

export default EditListing