import { useState, useEffect } from 'react'
import { api } from '../api'
import ListingCard from '../components/ListingCard'

function Listings() {
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    api('/listings/')
      .then((data) => setListings(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <main className="container"><p>Loading...</p></main>
  if (error) return <main className="container"><p>{error}</p></main>

  return (
    <main className="container">
      <h1>Fresh produce</h1>
      <div className="listing-grid">
        {listings.map((item) => (
          <ListingCard key={item.id} item={item} />
        ))}
      </div>
    </main>
  )
}

export default Listings