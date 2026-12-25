
import { useState, useEffect, useCallback } from 'react'
import { RefreshCw, CircleUserRound } from 'lucide-react'

import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import Projects from './pages/Projects'
import Tasks from './pages/Tasks'
import Clients from './pages/Clients'

import { getProjects, getTasks, getClients } from './api'

import './App.css'

const API_URL = import.meta.env.DEV
  ? 'http://127.0.0.1:8000/api'
  : 'https://fieldtrack-backend-jcg7.onrender.com/api'

const pageTitles = {
  dashboard: 'Overview',
  projects: 'Projects',
  tasks: 'Tasks',
  clients: 'Clients',
}

function App() {
  // Authentication state

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [token, setToken] = useState('')

  // Workspace state

  const [activePage, setActivePage] = useState('dashboard')

  const [projects, setProjects] = useState([])
  const [tasks, setTasks] = useState([])
  const [clients, setClients] = useState([])

  const [dataLoading, setDataLoading] = useState(false)
  const [dataError, setDataError] = useState('')

  // Logout

  const handleLogout = useCallback(() => {
    setToken('')
    setUsername('')
    setPassword('')
    setShowPassword(false)
    setError('')
    setDataError('')
    setDataLoading(false)

    setProjects([])
    setTasks([])
    setClients([])

    setActivePage('dashboard')
  }, [])

  // Fetch workspace data

  const refreshData = useCallback(async () => {
    if (!token) return

    setDataLoading(true)
    setDataError('')

    try {
      const [
        projectsData,
        tasksData,
        clientsData,
      ] = await Promise.all([
        getProjects(token),
        getTasks(token),
        getClients(token),
      ])

      setProjects(
        Array.isArray(projectsData)
          ? projectsData
          : projectsData.results || []
      )

      setTasks(
        Array.isArray(tasksData)
          ? tasksData
          : tasksData.results || []
      )

      setClients(
        Array.isArray(clientsData)
          ? clientsData
          : clientsData.results || []
      )
    } catch (err) {
      if (err.message.includes('session has expired')) {
        handleLogout()
        setError('Please sign in again.')
      } else if (
        err.name === 'TimeoutError' ||
        err.name === 'AbortError'
      ) {
        setDataError(
          'The server is taking too long to respond. Please try again.'
        )
      } else {
        setDataError(err.message)
      }
    } finally {
      setDataLoading(false)
    }
  }, [token, handleLogout])

  // Load data after login

  useEffect(() => {
    if (token) {
      refreshData()
    }
  }, [token, refreshData])

  // Reset scroll when navigating between pages

  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: 'instant',
    })
  }, [activePage, token])

  // Login

  const handleLogin = async (event) => {
    event.preventDefault()

    setError('')
    setLoading(true)

    try {
      const response = await fetch(`${API_URL}/login/`, {
        method: 'POST',

        signal: AbortSignal.timeout(90000),

        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },

        body: JSON.stringify({
          username: username.trim(),
          password,
        }),
      })

      if (!response.ok) {
        if (
          response.status === 400 ||
          response.status === 401
        ) {
          throw new Error(
            'Incorrect username or password.'
          )
        }

        throw new Error(
          `Login failed (${response.status}). Please try again.`
        )
      }

      const data = await response.json()

      if (!data.token) {
        throw new Error(
          'Authentication token was not received.'
        )
      }

      setActivePage('dashboard')
      setToken(data.token)
      setPassword('')
      setShowPassword(false)
    } catch (err) {
      if (
        err.name === 'TimeoutError' ||
        err.name === 'AbortError'
      ) {
        setError(
          'The server is taking longer than expected. Please try again.'
        )
      } else if (err instanceof TypeError) {
        setError(
          'Unable to connect to the server. Please try again.'
        )
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  // Workspace pages

  const renderPage = () => {
    switch (activePage) {
      case 'projects':
        return (
          <Projects
            projects={projects}
            clients={clients}
            token={token}
            refreshData={refreshData}
          />
        )

      case 'tasks':
        return (
          <Tasks
            tasks={tasks}
            projects={projects}
            token={token}
            refreshData={refreshData}
          />
        )

      case 'clients':
        return (
          <Clients
            clients={clients}
            projects={projects}
            token={token}
            refreshData={refreshData}
          />
        )

      default:
        return (
          <Dashboard
            username={username}
            projects={projects}
            tasks={tasks}
            clients={clients}
            setActivePage={setActivePage}
          />
        )
    }
  }

  // Authenticated workspace

  if (token) {
    return (
      <div className="workspace-layout">
        <Sidebar
          activePage={activePage}
          setActivePage={setActivePage}
          onLogout={handleLogout}
        />

        <main className="workspace-main">
          <header className="workspace-header">
            <div className="breadcrumb">
              <span>Workspace</span>

              <span className="breadcrumb-separator">
                /
              </span>

              <strong>
                {pageTitles[activePage]}
              </strong>
            </div>

            <div className="header-actions">
              <button
                type="button"
                className="refresh-button"
                onClick={refreshData}
                disabled={dataLoading}
                aria-label="Refresh workspace data"
                title="Refresh data"
              >
                <RefreshCw
                  size={18}
                  className={dataLoading ? 'spinning' : ''}
                />
              </button>

              <div className="header-divider" />

              <div className="header-user">
                <div className="user-avatar">
                  <CircleUserRound size={22} />
                </div>

                <div className="user-info">
                  <strong>{username}</strong>
                  <span>Workspace member</span>
                </div>
              </div>
            </div>
          </header>

          <div className="workspace-content">
            {dataError && (
              <div
                className="workspace-error"
                role="alert"
              >
                <div>
                  <strong>
                    Unable to load workspace data
                  </strong>

                  <p>{dataError}</p>
                </div>

                <button
                  className="secondary-button"
                  onClick={refreshData}
                  disabled={dataLoading}
                >
                  Try again
                </button>
              </div>
            )}

            {dataLoading ? (
              <div
                className="workspace-loading"
                role="status"
              >
                <RefreshCw
                  size={30}
                  className="spinning"
                />

                <h3>Loading your workspace...</h3>

                <p>
                  Retrieving data from the server.
                </p>
              </div>
            ) : (
              !dataError && renderPage()
            )}
          </div>
        </main>
      </div>
    )
  }

  // Login page

  return (
    <main className="login-page">
      <section className="brand-panel">
        <div className="brand">
          <div className="brand-logo">F</div>
          <span>FieldTrack.</span>
        </div>

        <div className="brand-content">
          <span className="brand-label">
            CONTRACTOR MANAGEMENT SYSTEM
          </span>

          <h1>
            From the field
            <br />
            to the finish.
          </h1>

          <p>
            Manage your projects, organize your tasks,
            and keep every operation moving forward.
          </p>

          <div className="brand-features">
            <div>
              <span>01</span>
              Project management
            </div>

            <div>
              <span>02</span>
              Task coordination
            </div>

            <div>
              <span>03</span>
              Client management
            </div>
          </div>
        </div>

        <div className="brand-footer">
          Built for work beyond the office.
        </div>
      </section>

      <section className="form-panel">
        <div className="login-container">
          <span className="eyebrow">
            YOUR WORKSPACE
          </span>

          <h2>Welcome back.</h2>

          <p className="login-description">
            Sign in to manage your field operations.
          </p>

          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="username">
                Username
              </label>

              <input
                id="username"
                type="text"
                placeholder="Enter your username"
                value={username}
                onChange={(e) =>
                  setUsername(e.target.value)
                }
                autoComplete="username"
                disabled={loading}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">
                Password
              </label>

              <div className="password-wrapper">
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) =>
                    setPassword(e.target.value)
                  }
                  autoComplete="current-password"
                  disabled={loading}
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? 'Hide' : 'Show'}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="error-message"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in →'}
            </button>
          </form>

          <div className="login-note">
            Authorized personnel only.
          </div>
        </div>

        <footer className="form-footer">
          © 2026 FieldTrack. All rights reserved.
        </footer>
      </section>
    </main>
  )
}

export default App
