import { useState, useEffect } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api'
import { useAuth } from '../AuthContext'
import './AdminDashboard.css'

function StatCard({ label, value, note, accent }) {
  return (
    <div className={accent ? 'stat-card stat-accent' : 'stat-card'}>
      <p className="stat-label">{label}</p>
      <p className="stat-value">{value}</p>
      {note && <p className="stat-note">{note}</p>}
    </div>
  )
}

function AdminDashboard() {
  const { token, user } = useAuth()
  const [stats, setStats] = useState(null)
  const [pending, setPending] = useState([])
  const [error, setError] = useState('')
  const [actionError, setActionError] = useState('')
  const [reload, setReload] = useState(0)

  useEffect(() => {
    if (!token || user?.role !== 'admin') return
    Promise.all([
      api('/admin/stats/', { token }),
      api('/admin/producers/pending/', { token }),
    ])
      .then(([statsData, pendingData]) => {
        setStats(statsData)
        setPending(pendingData)
      })
      .catch((err) => setError(err.message))
  }, [token, user, reload])

  async function approve(id) {
    setActionError('')
    try {
      await api(`/admin/producers/${id}/approve/`, { method: 'POST', token })
      setReload((n) => n + 1)
    } catch (err) {
      setActionError(err.message)
    }
  }

  if (!token) return <Navigate to="/login" replace />
  if (user?.role !== 'admin') {
    return <main className="container"><p>Only administrators can see this page.</p></main>
  }
  if (error) return <main className="container"><p>{error}</p></main>
  if (!stats) return <main className="container"><p>Loading...</p></main>

  const money = (amount) => `KES ${Number(amount).toLocaleString()}`

  return (
    <main className="container">
      <h1>Admin dashboard</h1>

      <div className="stat-grid">
        <StatCard label="Producers" value={stats.producers} />
        <StatCard
          label="Waiting for approval"
          value={stats.pending_producers}
          accent={stats.pending_producers > 0}
        />
        <StatCard label="Buyers" value={stats.buyers} />
        <StatCard label="Orders" value={stats.orders} />
        <StatCard
          label="Money held"
          value={money(stats.amount_held)}
          note={`${stats.payments_held} payments`}
          accent
        />
        <StatCard
          label="Money released"
          value={money(stats.amount_released)}
          note={`${stats.payments_released} payments`}
          accent
        />
      </div>

      <h2>Producers waiting for approval</h2>

      {actionError && <p className="form-error">{actionError}</p>}
      {pending.length === 0 && <p>No producers are waiting.</p>}

      {pending.map((p) => (
        <div key={p.id} className="pending-card">
          <div>
            <p className="pending-name">{p.username}</p>
            <p className="pending-detail">
              {p.phone_number} · ID {p.id_number} · {p.location}
            </p>
            <p className="pending-detail">
              Joined {new Date(p.date_joined).toLocaleDateString()}
            </p>
          </div>
          <button className="btn" onClick={() => approve(p.id)}>
            Approve
          </button>
        </div>
      ))}
    </main>
  )
}

export default AdminDashboard