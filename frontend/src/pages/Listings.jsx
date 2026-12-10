import { useState, useEffect } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Apple, Carrot, Fish, Package, Search, Sprout, Wheat } from 'lucide-react'
import { api } from '../api'
import ListingCard from '../components/ListingCard'
import PageBanner from '../components/PageBanner'
import './Listings.css'

const CATEGORIES = [
  { value: '', label: 'All produce', icon: Sprout },
  { value: 'fish', label: 'Fish and seafood', icon: Fish },
  { value: 'fruit', label: 'Fruit', icon: Apple },
  { value: 'vegetable', label: 'Vegetables', icon: Carrot },
  { value: 'grain', label: 'Grains and legumes', icon: Wheat },
  { value: 'other', label: 'Other', icon: Package },
]

const SORTS = [
  { value: 'newest', label: 'Newest' },
  { value: 'price-low', label: 'Lowest price' },
  { value: 'price-high', label: 'Highest price' },
]

function Listings() {
  const [searchParams, setSearchParams] = useSearchParams()
  const category = searchParams.get('category') || ''

  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [sortOrder, setSortOrder] = useState('newest')

  useEffect(() => {
    const controller = new AbortController()
    setLoading(true)
    setError('')
    const query = category ? `?category=${category}` : ''
    api(`/listings/${query}`, { signal: controller.signal })
      .then((data) => setListings(data))
      .catch((err) => {
        if (err.name !== 'AbortError') setError(err.message)
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [category])

  function chooseCategory(value) {
    const nextParams = new URLSearchParams(searchParams)
    if (value) {
      nextParams.set('category', value)
    } else {
      nextParams.delete('category')
    }
    setSearchParams(nextParams)
  }

  function clearFilters() {
    setSearchTerm('')
    setSortOrder('newest')
    chooseCategory('')
  }

  const query = searchTerm.trim().toLowerCase()
  const visibleListings = listings
    .filter((item) => {
      const searchableText = [
        item.product_name,
        item.sub_county,
        item.producer_name,
        item.category,
      ].join(' ').toLowerCase()
      return searchableText.includes(query)
    })

  if (sortOrder === 'price-low') {
    visibleListings.sort((a, b) => Number(a.price_per_kg) - Number(b.price_per_kg))
  } else if (sortOrder === 'price-high') {
    visibleListings.sort((a, b) => Number(b.price_per_kg) - Number(a.price_per_kg))
  }

  return (
    <>
      <PageBanner title="Browse produce" crumb="Listings" />

      <main className="container listings-main">
        <section className="listings-toolbar" aria-label="Search and filter produce">
          <div className="listings-search-row">
            <label className="listings-search">
              <Search size={19} aria-hidden="true" />
              <span className="visually-hidden">Search produce, location, or seller</span>
              <input
                type="search"
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                placeholder="Search produce or location"
              />
              {searchTerm && (
                <button
                  type="button"
                  className="listings-search-clear"
                  aria-label="Clear search"
                  onClick={() => setSearchTerm('')}
                >
                  ×
                </button>
              )}
            </label>

            <div className="listings-sort" role="group" aria-label="Sort produce">
              <span className="listings-sort-label">Sort by</span>
              <div className="listings-sort-options">
                {SORTS.map(({ value, label }) => (
                  <button
                    key={value}
                    type="button"
                    className={sortOrder === value ? 'listings-sort-btn active' : 'listings-sort-btn'}
                    aria-pressed={sortOrder === value}
                    onClick={() => setSortOrder(value)}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="listings-category-wrap">
            <span className="listings-filter-label">Browse categories</span>
            <div className="listings-chips" role="group" aria-label="Filter by category">
              {CATEGORIES.map(({ value, label, icon: Icon }) => (
                <button
                  key={value}
                  type="button"
                  className={category === value ? 'listings-chip active' : 'listings-chip'}
                  aria-pressed={category === value}
                  onClick={() => chooseCategory(value)}
                >
                  <Icon size={16} aria-hidden="true" />
                  {label}
                </button>
              ))}
            </div>
          </div>
        </section>

        <div className="listings-results-heading">
          <div>
            <h2>
              {category
                ? CATEGORIES.find((item) => item.value === category)?.label || 'Filtered produce'
                : 'All produce'}
            </h2>
            {!loading && !error && (
              <p>
                Showing {visibleListings.length} of {listings.length}{' '}
                {listings.length === 1 ? 'listing' : 'listings'}
              </p>
            )}
          </div>
          {(searchTerm || category || sortOrder !== 'newest') && (
            <button type="button" className="listings-reset" onClick={clearFilters}>
              Clear filters
            </button>
          )}
        </div>

        {loading && (
          <div className="listing-grid listings-skeleton-grid" aria-label="Loading listings">
            {Array.from({ length: 6 }, (_, index) => (
              <div className="listings-skeleton-card" key={index} aria-hidden="true">
                <div className="listings-skeleton-photo" />
                <div className="listings-skeleton-line listings-skeleton-short" />
                <div className="listings-skeleton-line listings-skeleton-title" />
                <div className="listings-skeleton-line listings-skeleton-price" />
              </div>
            ))}
          </div>
        )}

        {error && <p className="form-error listings-error" role="alert">{error}</p>}

        {!loading && !error && visibleListings.length === 0 && (
          <div className="listings-empty">
            <span className="listings-empty-icon">
              <Search size={25} aria-hidden="true" />
            </span>
            <h3>{listings.length === 0 ? 'Nothing listed here just yet' : 'No matches found'}</h3>
            <p>
              {listings.length === 0
                ? 'Try another category to see what local producers have available.'
                : 'Try a different search or clear your filters to see more produce.'}
            </p>
            <button type="button" className="btn" onClick={clearFilters}>
              Show all produce
            </button>
          </div>
        )}

        {!loading && !error && visibleListings.length > 0 && (
          <div className="listing-grid listings-results-grid">
            {visibleListings.map((item) => (
              <ListingCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </main>
    </>
  )
}

export default Listings