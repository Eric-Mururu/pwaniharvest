const API_URL = 'http://127.0.0.1:8000/api'

const FIELD_LABELS = {
  username: 'Username',
  email: 'Email',
  password: 'Password',
  role: 'Role',
  phone_number: 'Phone number',
  id_number: 'ID number',
  location: 'Location',
}

function readError(data) {
  const fallback = 'Something went wrong. Please try again.'
  if (!data) return fallback
  if (data.detail) return data.detail

  const [field, messages] = Object.entries(data)[0] || []
  if (!messages) return fallback
  const text = Array.isArray(messages) ? messages[0] : messages
  return text.replace(/this field/i, FIELD_LABELS[field] || 'This field')
}

export async function api(path, { method = 'GET', body, token } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (token) {
    headers.Authorization = `Token ${token}`
  }

  const response = await fetch(`${API_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  const data = await response.json().catch(() => null)

  if (!response.ok) {
    throw new Error(readError(data))
  }

  return data
}