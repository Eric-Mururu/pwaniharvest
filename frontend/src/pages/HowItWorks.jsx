import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import PageBanner from '../components/PageBanner'
import '../components/SectionSteps.css'
import './HowItWorks.css'

const BUYER_STEPS = [
  { title: 'Browse produce', text: 'Filter by category and open a listing to see the photo, price, quantity and pickup place.' },
  { title: 'Place an order', text: 'Choose how many kilograms you need. The seller receives your request.' },
  { title: 'Pay with M-Pesa', text: 'When the seller accepts, you get an M-Pesa prompt on your phone. Enter your PIN.' },
  { title: 'Collect your produce', text: 'Pick it up at the agreed place. The seller marks the order as delivered.' },
  { title: 'Confirm receipt', text: 'Press "I received it". Only then is the money released to the seller.' },
]

const PRODUCER_STEPS = [
  { title: 'Register', text: 'Create a producer account with your phone number, ID number and location.' },
  { title: 'Get approved', text: 'An administrator checks your details and approves your account.' },
  { title: 'List your produce', text: 'Add a photo, price, quantity and pickup place. Edit or hide it any time.' },
  { title: 'Accept orders', text: 'Accept the orders you can fill. The buyer is then asked to pay.' },
  { title: 'Deliver and get paid', text: 'Mark the order as delivered. When the buyer confirms, the money is released to you.' },
]

const SAFETY = [
  { title: 'Buyer pays', text: 'Payment is made through an M-Pesa prompt on the buyer’s phone.' },
  { title: 'Money is held', text: 'The money is kept safely by the system. The seller cannot take it yet.' },
  { title: 'Buyer confirms', text: 'The buyer confirms that the produce arrived. After 48 hours of silence, it is confirmed automatically.' },
  { title: 'Seller is paid', text: 'The money is released to the seller.' },
]

function StepList({ steps }) {
  return (
    <ol className="how-list">
      {steps.map((step, index) => (
        <li key={step.title}>
          <span className="how-num">{index + 1}</span>
          <div>
            <p className="how-step-title">{step.title}</p>
            <p className="how-step-text">{step.text}</p>
          </div>
        </li>
      ))}
    </ol>
  )
}

function HowItWorks() {
  return (
    <>
      <PageBanner title="How PwaniHarvest works" crumb="How it works" />

      <main className="container how-main">
        <div className="how-cols">
          <section className="how-card">
            <h2>For buyers</h2>
            <StepList steps={BUYER_STEPS} />
          </section>

          <section className="how-card">
            <h2>For farmers and fishers</h2>
            <StepList steps={PRODUCER_STEPS} />
          </section>
        </div>
      </main>

      <section className="how-safety">
        <div className="container">
          <h2 className="section-title">How your money is protected</h2>
          <div className="steps">
            {SAFETY.map((step, index) => (
              <div key={step.title} className="step">
                <div className="step-number">{index + 1}</div>
                <h3 className="step-title">{step.title}</h3>
                <p className="step-text">{step.text}</p>
              </div>
            ))}
          </div>

        <div className="how-note">
            <span className="how-note-icon">
            <ShieldCheck size={28} />
            </span>
            <div>
              <h3 className="how-note-title">Something wrong with your order?</h3>
              <p className="how-note-text">
                Press <strong>Report a problem</strong>. The money stays held, and
                an administrator decides whether to release it to the seller or
                refund you.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="how-cta">
        <div className="container">
          <h2>Ready to start?</h2>
          <div className="how-cta-buttons">
            <Link to="/listings" className="btn">Browse produce</Link>
            <Link to="/register" className="btn btn-outline">Sell your produce</Link>
          </div>
        </div>
      </section>
    </>
  )
}

export default HowItWorks