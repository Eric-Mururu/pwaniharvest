import { Link } from 'react-router-dom'
import { Fish, Apple, Carrot, Wheat } from 'lucide-react'
import './CategoryTiles.css'
import './SectionSteps.css'

const TILES = [
  { value: 'fish', label: 'Fish and seafood', icon: Fish, tone: 'blue' },
  { value: 'fruit', label: 'Fruit', icon: Apple, tone: 'orange' },
  { value: 'vegetable', label: 'Vegetables', icon: Carrot, tone: 'green' },
  { value: 'grain', label: 'Grains and legumes', icon: Wheat, tone: 'sand' },
]

function CategoryTiles() {
  return (
    <section className="categories">
      <div className="container">
        <h2 className="section-title">Shop by category</h2>
        <div className="tiles">
          {TILES.map(({ value, label, icon: Icon, tone }) => (
            <Link
              key={value}
              to={`/listings?category=${value}`}
              className={`tile tile-${tone}`}
            >
              <span className="tile-icon">
                <Icon size={32} />
              </span>
              <span className="tile-label">{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

export default CategoryTiles