import './ListingCard.css'

function ListingCard({ item }) {
  return (
    <article className="card">
      {item.photo ? (
        <img className="card-photo" src={item.photo} alt={item.product_name} />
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
    </article>
  )
}

export default ListingCard