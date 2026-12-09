import { Sprout, Smartphone, ShieldCheck, MapPin } from 'lucide-react'
import './TrustStrip.css'

const ITEMS = [
  { icon: Sprout, title: 'Direct from farmers', text: 'No middlemen, fair prices' },
  { icon: Smartphone, title: 'Pay with M-Pesa', text: 'Fast and familiar' },
  { icon: ShieldCheck, title: 'Money held safely', text: 'Released after you confirm' },
  { icon: MapPin, title: 'Kilifi County', text: 'Local produce, local pickup' },
]

function TrustStrip() {
  return (
    <section className="trust">
      <div className="container trust-grid">
        {ITEMS.map(({ icon: Icon, title, text }) => (
          <div key={title} className="trust-item">
            <span className="trust-icon">
              <Icon size={24} />
            </span>
            <div>
              <p className="trust-title">{title}</p>
              <p className="trust-text">{text}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default TrustStrip