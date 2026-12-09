import { Link } from 'react-router-dom'
import './PageBanner.css'

function PageBanner({ title, crumb }) {
  return (
    <section className="page-banner">
      <div className="container">
        <p className="page-crumbs">
          <Link to="/">Home</Link> / <span>{crumb || title}</span>
        </p>
        <h1 className="page-title">{title}</h1>
      </div>
    </section>
  )
}

export default PageBanner