import { Link } from 'react-router-dom'
import './Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="logo">
            Pwani<span>Harvest</span>
          </Link>
          <p>
            Kilifi's farmers and fishers, selling directly to you. Your M-Pesa
            payment is held safely until you confirm your produce arrived.
          </p>
        </div>

        <div>
          <h4>Shop</h4>
          <Link to="/listings">Listings</Link>
          <Link to="/how-it-works">How it works</Link>
        </div>

        <div>
          <h4>Account</h4>
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="container">
          © {new Date().getFullYear()} PwaniHarvest. Kilifi County, Kenya.
        </div>
      </div>
    </footer>
  )
}

export default Footer