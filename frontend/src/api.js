const API_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export async function apiRequest(
  endpoint,
  token,
  options = {}
) {
  const response = await fetch(
    `${API_URL}${endpoint}`,
    {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token
          ? { Authorization: `Token ${token}` }
          : {}),
        ...options.headers,
      },
    }
  )

  if (response.status === 401) {
    throw new Error('Your session has expired. Please sign in again.')
  }

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`)
  }

  if (response.status === 204) {
    return null
  }

  return response.json()
}

export const getProjects = (token) =>
  apiRequest('/projects/', token)

export const getTasks = (token) =>
  apiRequest('/tasks/', token)

export const getClients = (token) =>
  apiRequest('/clients/', token)
