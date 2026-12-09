import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { api } from '../api'
import ListingCard from '../components/ListingCard'
import './Home.css'
import TrustStrip from '../components/TrustStrip'
import CategoryTiles from '../components/CategoryTiles'

const SLIDE_SECONDS = 4

const STEPS = [
  {
    title: 'Browse and order',
    text: 'Pick fresh produce from Kilifi farmers and fishers and place your order.',
  },
  {
    title: 'Producer accepts',
    text: 'The producer confirms they have the stock and accepts your order.',
  },
  {
    title: 'Pay with M-Pesa',
    text: 'Pay by M-Pesa. Your money is held safely and not sent to the seller yet.',
  },
  {
    title: 'Receive and confirm',
    text: 'When your produce arrives, you confirm it and the seller is paid.',
  },
]

function stepSize(track) {
  const card = track.querySelector('.card')
  return card ? card.offsetWidth + 16 : 280
}

function Home() {
  const [featured, setFeatured] = useState([])
  const [paused, setPaused] = useState(false)
  const trackRef = useRef(null)

  useEffect(() => {
    api('/listings/')
      .then((data) => setFeatured(data.slice(0, 8)))
      .catch(() => {
        // if the list cannot load, the page simply shows no featured section
      })
  }, [])

  useEffect(() => {
    if (featured.length === 0 || paused) return

    const timer = setInterval(() => {
      const track = trackRef.current
      if (!track) return
      const atEnd = track.scrollLeft + track.clientWidth >= track.scrollWidth - 5
      if (atEnd) {
        track.scrollTo({ left: 0, behavior: 'smooth' })
      } else {
        track.scrollBy({ left: stepSize(track), behavior: 'smooth' })
      }
    }, SLIDE_SECONDS * 1000)

    return () => clearInterval(timer)
  }, [featured, paused])

  function slide(direction) {
    const track = trackRef.current
    track.scrollBy({ left: direction * stepSize(track), behavior: 'smooth' })
  }

  return (
    <main>
      <section className="hero">
        <div className="container">
          <p className="hero-tag">Kilifi's farmers and fishers</p>
          <h1 className="hero-title">Fresh from Kilifi, straight to you</h1>
          <p className="hero-text">
            Buy directly from farmers and fishers. Pay safely with M-Pesa: your
            money is held until you confirm that your produce arrived.
          </p>
          <div className="hero-actions">
            <Link to="/listings" className="btn">Browse produce</Link>
            <Link to="/register" className="btn btn-outline">Sell produce</Link>
          </div>
        </div>
      </section>
      
      <TrustStrip />
      <CategoryTiles />
      {featured.length > 0 && (
        <section className="featured">
          <div className="container">
            <h2 className="section-title">Fresh this week</h2>

            <div
              className="carousel-wrap"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onTouchStart={() => setPaused(true)}
              onTouchEnd={() => setPaused(false)}
            >
              <button
                type="button"
                className="carousel-btn carousel-prev"
                aria-label="Previous produce"
                onClick={() => slide(-1)}
              >
                ‹
              </button>

              <div className="carousel" ref={trackRef}>
                {featured.map((item) => (
                  <ListingCard key={item.id} item={item} />
                ))}
              </div>

              <button
                type="button"
                className="carousel-btn carousel-next"
                aria-label="Next produce"
                onClick={() => slide(1)}
              >
                ›
              </button>
            </div>

            <p className="featured-more">
              <Link to="/listings" className="btn">View all produce</Link>
            </p>
          </div>
        </section>
      )}

      <section className="how">
        <div className="container">
          <h2 className="section-title">How it works</h2>
          <div className="steps">
            {STEPS.map((step, index) => (
              <div key={step.title} className="step">
                <div className="step-number">{index + 1}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-text">{step.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </main>
  )
}

export default Home