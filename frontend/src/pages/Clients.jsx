import { useState } from 'react'
import {
  Users,
  Plus,
  Search,
  Mail,
  Phone,
  Building2,
  Pencil,
  Trash2,
  X,
  FolderKanban,
} from 'lucide-react'

import { apiRequest } from '../api'

const initialForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
}

function Clients({
  clients = [],
  projects = [],
  token,
  refreshData,
}) {
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingClient, setEditingClient] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')

  const filteredClients = clients.filter((client) => {
    const query = search.toLowerCase()

    return [
      client.name,
      client.email,
      client.phone,
      client.company,
    ].some((value) =>
      String(value || '').toLowerCase().includes(query)
    )
  })

  const getClientProjects = (clientId) =>
    projects.filter(
      (project) =>
        String(project.client) === String(clientId)
    )

  const openAddModal = () => {
    setEditingClient(null)
    setForm(initialForm)
    setError('')
    setShowModal(true)
  }

  const openEditModal = (client) => {
    setEditingClient(client)

    setForm({
      name: client.name || '',
      email: client.email || '',
      phone: client.phone || '',
      company: client.company || '',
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
    setSaving(true)
    setError('')
    setPageError('')

    try {
      const endpoint = editingClient
        ? `/clients/${editingClient.id}/`
        : '/clients/'

      await apiRequest(endpoint, token, {
        method: editingClient ? 'PATCH' : 'POST',

        body: JSON.stringify({
          ...form,
          name: form.name.trim(),
          email: form.email.trim(),
          phone: form.phone.trim(),
          company: form.company.trim(),
        }),
      })

      setShowModal(false)
      await refreshData()
    } catch (err) {
      setError(err.message)
      setPageError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (client) => {
    setPageError('')

    const clientProjects = getClientProjects(client.id)

    if (clientProjects.length > 0) {
      setPageError(
        'This client has associated projects. Remove or reassign those projects before deleting the client.'
      )
      return
    }

    const confirmed = window.confirm(
      `Delete "${client.name}"?`
    )

    if (!confirmed) return

    try {
      await apiRequest(
        `/clients/${client.id}/`,
        token,
        {
          method: 'DELETE',
        }
      )

      await refreshData()
    } catch (err) {
      setPageError(err.message)
    }
  }

  const getInitials = (name) =>
    String(name || '')
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((word) => word.charAt(0))
      .join('')
      .toUpperCase()

  return (
    <div className="clients-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            CLIENT RELATIONSHIPS
          </span>

          <h1>Clients</h1>

          <p>
            Manage your clients and their associated projects.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={openAddModal}
        >
          <Plus size={19} />
          New client
        </button>
      </div>

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search clients..."
            aria-label="Search clients"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      {pageError && (
        <div className="error-message" role="alert">
          {pageError}
        </div>
      )}

      <div className="results-label">
        {filteredClients.length} clients found
      </div>

      <div className="clients-grid">
        {filteredClients.map((client) => {
          const clientProjects = getClientProjects(client.id)

          const activeProjects = clientProjects.filter(
            (project) => project.status === 'in_progress'
          )

          return (
            <article
              className="client-card"
              key={client.id}
            >
              <div className="client-card-header">
                <div className="client-avatar">
                  {getInitials(client.name)}
                </div>

                <div className="client-actions">
                  <button
                    className="icon-button"
                    aria-label={`Edit ${client.name}`}
                    onClick={() => openEditModal(client)}
                  >
                    <Pencil size={17} />
                  </button>

                  <button
                    className="icon-button danger"
                    aria-label={`Delete ${client.name}`}
                    onClick={() => handleDelete(client)}
                  >
                    <Trash2 size={17} />
                  </button>
                </div>
              </div>

              <h2>{client.name}</h2>

              <div className="client-company">
                <Building2 size={16} />

                {client.company || 'Independent client'}
              </div>

              <div className="client-contact">
                <div>
                  <Mail size={17} />

                  {client.email ? (
                    <a href={`mailto:${client.email}`}>
                      {client.email}
                    </a>
                  ) : (
                    <span>No email provided</span>
                  )}
                </div>

                <div>
                  <Phone size={17} />

                  {client.phone ? (
                    <a href={`tel:${client.phone}`}>
                      {client.phone}
                    </a>
                  ) : (
                    <span>No phone provided</span>
                  )}
                </div>
              </div>

              <div className="client-stats">
                <div>
                  <span>Total projects</span>
                  <strong>{clientProjects.length}</strong>
                </div>

                <div>
                  <span>Active projects</span>
                  <strong>{activeProjects.length}</strong>
                </div>
              </div>

              <div className="client-projects">
                <h3>
                  <FolderKanban size={17} />
                  Associated projects
                </h3>

                {clientProjects.length === 0 && (
                  <p>No projects assigned yet.</p>
                )}

                {clientProjects.map((project) => (
                  <div
                    className="client-project-item"
                    key={project.id}
                  >
                    <span>{project.name}</span>

                    <strong>
                      {project.progress ?? 0}%
                    </strong>
                  </div>
                ))}
              </div>
            </article>
          )
        })}
      </div>

      {filteredClients.length === 0 && (
        <div className="empty-state-card">
          <Users size={40} />

          <h3>No clients found</h3>

          <p>
            Add a new client or change your search.
          </p>

          <button
            className="primary-button"
            onClick={openAddModal}
          >
            <Plus size={18} />
            New client
          </button>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="client-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="client-modal-title">
                  {editingClient
                    ? 'Edit client'
                    : 'Add a new client'}
                </h2>

                <p>
                  Enter the client information below.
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
                <label htmlFor="client-name">
                  Full name
                </label>

                <input
                  id="client-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Enter client name"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="client-company">
                  Company
                </label>

                <input
                  id="client-company"
                  name="company"
                  value={form.company}
                  onChange={handleChange}
                  placeholder="Company name"
                />
              </div>

              <div className="form-group">
                <label htmlFor="client-email">
                  Email address
                </label>

                <input
                  id="client-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="client@example.com"
                />
              </div>

              <div className="form-group">
                <label htmlFor="client-phone">
                  Phone number
                </label>

                <input
                  id="client-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Enter phone number"
                />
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
                  disabled={saving}
                >
                  {saving
                    ? 'Saving...'
                    : editingClient
                      ? 'Save changes'
                      : 'Create client'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Clients