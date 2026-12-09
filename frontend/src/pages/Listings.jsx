import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { api } from '../api'
import ListingCard from '../components/ListingCard'
import PageBanner from '../components/PageBanner'
import './Listings.css'

const CATEGORIES = [
  { value: '', label: 'All' },
  { value: 'fish', label: 'Fish and seafood' },
  { value: 'fruit', label: 'Fruit' },
  { value: 'vegetable', label: 'Vegetables' },
  { value: 'grain', label: 'Grains' },
  { value: 'other', label: 'Other' },
]

function Listings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || ''

  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    const query = category ? `?category=${category}` : ''
    api(`/listings/${query}`)
      .then((data) => setListings(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [category])

  function chooseCategory(value) {
    setSearchParams(value ? { category: value } : {})
  }

  return (
    <>
      <PageBanner title="Fresh produce" crumb="Listings" />

      <main className="container listings-main">
        <div className="chips">
          {CATEGORIES.map((c) => (
            <button
              key={c.value}
              type="button"
              className={category === c.value ? 'chip active' : 'chip'}
              onClick={() => chooseCategory(c.value)}
            >
              {c.label}
            </button>
          ))}
        </div>

        {loading && <p>Loading...</p>}
        {error && <p className="form-error">{error}</p>}
        {!loading && !error && listings.length === 0 && (
          <p>No produce in this category yet.</p>
        )}

        <div className="listing-grid">
          {listings.map((item) => (
            <ListingCard key={item.id} item={item} />
          ))}
        </div>
      </main>
    </>
  )
}

export default Listings