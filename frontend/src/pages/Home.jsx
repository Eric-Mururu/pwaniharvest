import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Sprout } from 'lucide-react'
import { api } from '../api'
import ListingCard from '../components/ListingCard'
import '../components/SectionSteps.css'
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
      <section className="hero home-hero">
        <div className="container home-hero-grid">
          <div className="home-hero-copy">
            {/* <p className="hero-tag"><Sprout size={16} aria-hidden="true" /> Kilifi's farmers and fishers</p> */}
            <h1 className="hero-title">Fresh from our coast, <span>straight to you.</span></h1>
            <p className="hero-text">
              Discover fresh produce and seafood from local producers. Buy
              direct, support your community, and pay securely with M-Pesa.
            </p>
            <div className="hero-actions">
              <Link to="/listings" className="btn">
                Browse produce <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link to="/register" className="btn btn-outline">Sell your produce</Link>
            </div>
            <div className="home-hero-promise">
              <ShieldCheck size={17} aria-hidden="true" />
              <span>Your payment is held safely until your order arrives</span>
            </div>
          </div>

          <div className="home-hero-visual">
            <div className="home-hero-image-frame">
              <picture>
                <source
                  media="(max-width: 599px)"
                  srcSet="/hero-480.webp"
                  type="image/webp"
                />
                <source
                  media="(max-width: 899px)"
                  srcSet="/hero-800.webp"
                  type="image/webp"
                />
                <img
                  src="/hero-1200.webp"
                  alt="Local farmers loading fresh produce for market"
                  className="home-hero-image"
                  width="720"
                  height="420"
                  fetchPriority="high"
                  decoding="async"
                />
              </picture>
            </div>
            {/* <div className="home-hero-location">
              <span className="home-hero-location-icon">
                <MapPin size={18} aria-hidden="true" />
              </span>
              
            </div> */}
          </div>
        </div>
      </section>
      
      <TrustStrip />

      <section className="home-about">
        <div className="container home-about-grid">
        <div className="home-about-art">
            <picture>
              <source
                media="(max-width: 599px)"
                srcSet="/about-480.webp"
                type="image/webp"
              />
              <img
                className="home-about-photo"
                src="/about-900.webp"
                alt="Farmers and fishers of Kilifi"
                loading="lazy"
                decoding="async"
                width="640"
                height="480"
              />
            </picture>
            
          </div>
          <div className="home-about-copy">
            <p className="home-eyebrow">Good food. Fair trade. Local impact.</p>
            <h2>Bringing Kilifi's producers and buyers closer.</h2>
            <p>
              PwaniHarvest is a local marketplace where farmers and fishers can
              reach buyers directly. Find fresh food from your community, with
              secure payments and straightforward ordering.
            </p>
            <ul className="home-about-points">
              <li><Sprout size={18} aria-hidden="true" /> Support local farmers and fishers</li>
              <li><ShieldCheck size={18} aria-hidden="true" /> Shop with secure M-Pesa payments</li>
            </ul>
            <Link to="/listings" className="home-text-link">
              Explore the marketplace <ArrowRight size={17} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <section className="home-discover" aria-label="Explore local produce">
        <CategoryTiles />

        {featured.length > 0 && (
          <section className="featured">
            <div className="container home-featured-container">
              <div className="home-section-heading">
                <div>
                  <p className="home-eyebrow">Picked nearby</p>
                  <h2 className="home-section-title">Fresh from local producers</h2>
                </div>
                <Link to="/listings" className="home-text-link home-featured-link">
                  View all produce <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </div>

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

                <div className="carousel" ref={trackRef} aria-label="Featured local produce">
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

              <p className="featured-more home-featured-more">
                <Link to="/listings" className="btn">
                  View all produce <ArrowRight size={17} aria-hidden="true" />
                </Link>
              </p>
            </div>
          </section>
        )}
      </section>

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

      <section className="home-promo">
        <div className="container home-promo-inner">
          <div>
            <p className="home-promo-tag">Taste the difference of local</p>
            <h2>Make your next market day a little closer to home.</h2>
            <p>Browse what Kilifi's farmers and fishers have ready today.</p>
          </div>
          <Link to="/listings" className="btn home-promo-button">
            Find fresh produce <ArrowRight size={17} aria-hidden="true" />
          </Link>
        </div>
      </section>
    </main>
  )
}

export default Home