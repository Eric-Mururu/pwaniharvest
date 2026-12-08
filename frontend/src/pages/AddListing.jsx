import { useState } from 'react'
import { useNavigate, Link, Navigate } from 'react-router-dom'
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

function AddListing() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [fields, setFields] = useState({
    product_name: '',
    category: 'fish',
    description: '',
    quantity_kg: '',
    price_per_kg: '',
    sub_county: 'Kilifi North',
    pickup_location: '',
  })
  const [photo, setPhoto] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function handleChange(e) {
    setFields({ ...fields, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const form = new FormData()
    Object.entries(fields).forEach(([name, value]) => form.append(name, value))
    if (photo) {
      form.append('photo', photo)
    }

    try {
      await api('/listings/', { method: 'POST', token, body: form })
      navigate('/my-listings')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'producer') {
    return <main className="container"><p>Only producers can add produce.</p></main>
  }

  return (
    <main className="container">
      <h1>Add produce</h1>

      <form className="login-card" onSubmit={handleSubmit}>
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
          rows="3"
          value={fields.description}
          onChange={handleChange}
        />

        <label htmlFor="quantity_kg">Quantity available (kg)</label>
        <input
          id="quantity_kg"
          name="quantity_kg"
          type="number"
          min="0.01"
          step="0.01"
          value={fields.quantity_kg}
          onChange={handleChange}
        />

        <label htmlFor="price_per_kg">Price per kg (KES)</label>
        <input
          id="price_per_kg"
          name="price_per_kg"
          type="number"
          min="0.01"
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

        <label htmlFor="photo">Photo (optional, up to 2 MB)</label>
        <input
          id="photo"
          type="file"
          accept="image/*"
          onChange={(e) => setPhoto(e.target.files[0])}
        />

        <button type="submit" className="btn" disabled={loading}>
          {loading ? 'Saving...' : 'Add produce'}
        </button>

        <p className="form-switch">
          <Link to="/my-listings">← Back to my listings</Link>
        </p>
      </form>
    </main>
  )
}

export default AddListing