import { useState } from 'react'
import {
  Plus,
  Search,
  MapPin,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  FolderKanban,
} from 'lucide-react'

import { apiRequest } from '../api'

const initialForm = {
  name: '',
  client: '',
  description: '',
  location: '',
  status: 'in_progress',
  start_date: '',
  deadline: '',
}

function Projects({
  projects = [],
  clients = [],
  token,
  refreshData,
}) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingProject, setEditingProject] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const filteredProjects = projects.filter((project) => {
    const query = search.toLowerCase()

    const matchesSearch = [
      project.name,
      project.client_name,
      project.location,
    ].some((value) =>
      String(value || '').toLowerCase().includes(query)
    )

    const matchesFilter =
      filter === 'all' || project.status === filter

    return matchesSearch && matchesFilter
  })

  const openAddModal = () => {
    setEditingProject(null)
    setForm(initialForm)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (project) => {
    setEditingProject(project)

    setForm({
      name: project.name,
      client: project.client,
      description: project.description || '',
      location: project.location || '',
      status: project.status,
      start_date: project.start_date || '',
      deadline: project.deadline || '',
    })

    setError('')
    setShowModal(true)
  }

  const closeModal = () => {
    if (!saving) {
      setShowModal(false)
      setError('')
    }
  }

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (
      form.start_date &&
      form.deadline &&
      form.deadline < form.start_date
    ) {
      setError('Deadline cannot be before the start date.')
      return
    }

    setSaving(true)

    try {
      const endpoint = editingProject
        ? `/projects/${editingProject.id}/`
        : '/projects/'

      await apiRequest(endpoint, token, {
        method: editingProject ? 'PATCH' : 'POST',

        body: JSON.stringify({
          ...form,
          client: Number(form.client),
          start_date: form.start_date || null,
          deadline: form.deadline || null,
        }),
      })

      setShowModal(false)
      await refreshData()
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (project) => {
    const confirmed = window.confirm(
      `Delete "${project.name}"? Related tasks may also be deleted.`
    )

    if (!confirmed) return

    try {
      await apiRequest(
        `/projects/${project.id}/`,
        token,
        { method: 'DELETE' }
      )

      await refreshData()
    } catch (err) {
      window.alert(err.message)
    }
  }

  const statusOptions = [
    ...new Set([
      'in_progress',
      'completed',
      ...projects.map((project) => project.status),
    ]),
  ]

  const formatStatus = (status) =>
    status.replaceAll('_', ' ')

  return (
    <div className="projects-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            FIELD OPERATIONS
          </span>

          <h1>Projects</h1>

          <p>
            Manage and monitor all your field projects.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddModal}
        >
          <Plus size={19} />
          New project
        </button>
      </div>

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">All statuses</option>

          {statusOptions.map((status) => (
            <option key={status} value={status}>
              {formatStatus(status)}
            </option>
          ))}
        </select>
      </div>

      <div className="results-label">
        {filteredProjects.length} projects found
      </div>

      <div className="projects-grid">
        {filteredProjects.map((project) => (
          <article
            className="project-card"
            key={project.id}
          >
            <div className="project-card-top">
              <div className="project-card-icon">
                <FolderKanban size={24} />
              </div>

              <span
                className={`status-badge ${project.status}`}
              >
                {formatStatus(project.status)}
              </span>
            </div>

            <h2>{project.name}</h2>

            <p className="project-client">
              {project.client_name}
            </p>

            <p className="project-description">
              {project.description || 'No description provided.'}
            </p>

            <div className="project-meta">
              <MapPin size={17} />
              <span>{project.location || 'Not specified'}</span>
            </div>

            <div className="project-meta">
              <CalendarDays size={17} />

              <span>
                Deadline: {project.deadline || 'Not specified'}
              </span>
            </div>

            <div className="project-progress">
              <div className="progress-label">
                <span>Project progress</span>

                <strong>
                  {project.progress ?? 0}%
                </strong>
              </div>

              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{
                    width: `${project.progress ?? 0}%`,
                  }}
                />
              </div>
            </div>

            <div className="project-card-footer">
              <button
                className="secondary-button"
                onClick={() => openEditModal(project)}
              >
                <Pencil size={16} />
                Edit project
              </button>

              <button
                className="delete-button"
                title="Delete project"
                aria-label={`Delete ${project.name}`}
                onClick={() => handleDelete(project)}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </article>
        ))}
      </div>

      {filteredProjects.length === 0 && (
        <div className="empty-state-card">
          <FolderKanban size={40} />

          <h3>No projects found</h3>

          <p>
            Create a project or change your search filters.
          </p>

          <button
            className="primary-button"
            onClick={openAddModal}
          >
            <Plus size={18} />
            New project
          </button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="project-modal-title">
                  {editingProject
                    ? 'Edit project'
                    : 'Create a new project'}
                </h2>

                <p>
                  Enter the project information below.
                </p>
              </div>

              <button
                className="icon-button"
                aria-label="Close dialog"
                onClick={closeModal}
                disabled={saving}
              >
                <X size={22} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="project-name">
                  Project name
                </label>

                <input
                  id="project-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter project name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="project-client">
                  Client
                </label>

                <select
                  id="project-client"
                  name="client"
                  value={form.client}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select a client
                  </option>

                  {clients.map((client) => (
                    <option
                      key={client.id}
                      value={client.id}
                    >
                      {client.name}
                    </option>
                  ))}
                </select>

                {clients.length === 0 && (
                  <small>
                    Create a client before adding a project.
                  </small>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="project-description">
                  Description
                </label>

                <textarea
                  id="project-description"
                  name="description"
                  rows={4}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the project..."
                />
              </div>

              <div className="form-group">
                <label htmlFor="project-location">
                  Location
                </label>

                <input
                  id="project-location"
                  name="location"
                  value={form.location}
                  onChange={handleChange}
                  placeholder="Project location"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="project-status">
                  Status
                </label>

                <select
                  id="project-status"
                  name="status"
                  value={form.status}
                  onChange={handleChange}
                >
                  {statusOptions.map((status) => (
                    <option key={status} value={status}>
                      {formatStatus(status)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="project-start">
                    Start date
                  </label>

                  <input
                    id="project-start"
                    type="date"
                    name="start_date"
                    value={form.start_date}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="project-deadline">
                    Deadline
                  </label>

                  <input
                    id="project-deadline"
                    type="date"
                    name="deadline"
                    value={form.deadline}
                    min={form.start_date || undefined}
                    onChange={handleChange}
                    required
                  />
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

              <div className="modal-footer">
                <button
                  type="button"
                  className="secondary-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-button"
                  disabled={saving || clients.length === 0}
                >
                  {saving
                    ? 'Saving...'
                    : editingProject
                      ? 'Save changes'
                      : 'Create project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Projects