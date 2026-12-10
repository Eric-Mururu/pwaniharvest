import { Link } from 'react-router-dom'
import { cloudinaryImage, cloudinarySrcSet } from '../cloudinaryImage'
import './ListingCard.css'

function ListingCard({ item }) {
  return (
    <Link to={`/listings/${item.id}`} className="card">
      {item.photo ? (
        <img
          className="card-photo"
          src={cloudinaryImage(item.photo, 600)}
          srcSet={cloudinarySrcSet(item.photo)}
          sizes="(max-width: 600px) 100vw, 450px"
          alt={item.product_name}
          width="400"
          height="300"
          loading="lazy"
          decoding="async"
        />
      ) : (
        <div className="card-photo card-photo-empty">No photo</div>
      )}

      <div className="card-body">
        <p className="card-place">{item.sub_county}</p>
        <h3 className="card-title">{item.product_name}</h3>
        <p className="card-price">
          KES {Number(item.price_per_kg).toLocaleString()} <span>per kg</span>
        </p>
        <p className="card-seller">By {item.producer_name}</p>
      </div>
    </Link>
  )
}

export default ListingCard