import { useState } from 'react'
import {
  Plus,
  Search,
  CalendarDays,
  Pencil,
  Trash2,
  X,
  ClipboardList,
  CheckCircle2,
  Clock,
  Circle,
} from 'lucide-react'

import { apiRequest } from '../api'

const initialForm = {
  project: '',
  title: '',
  description: '',
  status: 'todo',
  priority: 'medium',
  due_date: '',
}

const statuses = [
  { value: 'todo', label: 'To Do', icon: Circle },
  { value: 'in_progress', label: 'In Progress', icon: Clock },
  { value: 'completed', label: 'Completed', icon: CheckCircle2 },
]

function Tasks({
  tasks = [],
  projects = [],
  token,
  refreshData,
}) {
  const [search, setSearch] = useState('')
  const [projectFilter, setProjectFilter] = useState('all')
  const [priorityFilter, setPriorityFilter] = useState('all')
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [form, setForm] = useState(initialForm)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [pageError, setPageError] = useState('')

  const filteredTasks = tasks.filter((task) => {
    const query = search.toLowerCase()

    const matchesSearch = [
      task.title,
      task.description,
      task.project_name,
    ].some((value) =>
      String(value || '').toLowerCase().includes(query)
    )

    const matchesProject =
      projectFilter === 'all' ||
      String(task.project) === projectFilter

    const matchesPriority =
      priorityFilter === 'all' ||
      task.priority === priorityFilter

    return (
      matchesSearch &&
      matchesProject &&
      matchesPriority
    )
  })

  const openAddModal = (status = 'todo') => {
    setEditingTask(null)

    setForm({
      ...initialForm,
      status,
    })

    setError('')
    setShowModal(true)
  }

  const openEditModal = (task) => {
    setEditingTask(task)

    setForm({
      project: task.project,
      title: task.title,
      description: task.description || '',
      status: task.status,
      priority: task.priority,
      due_date: task.due_date || '',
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
      const endpoint = editingTask
        ? `/tasks/${editingTask.id}/`
        : '/tasks/'

      await apiRequest(endpoint, token, {
        method: editingTask ? 'PATCH' : 'POST',

        body: JSON.stringify({
          ...form,
          project: Number(form.project),
          due_date: form.due_date || null,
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

  const handleStatusChange = async (task, status) => {
    setPageError('')

    try {
      await apiRequest(`/tasks/${task.id}/`, token, {
        method: 'PATCH',

        body: JSON.stringify({
          status,
        }),
      })

      await refreshData()
    } catch (err) {
      setPageError(err.message)
    }
  }

  const handleDelete = async (task) => {
    const confirmed = window.confirm(
      `Delete "${task.title}"?`
    )

    if (!confirmed) return

    setPageError('')

    try {
      await apiRequest(`/tasks/${task.id}/`, token, {
        method: 'DELETE',
      })

      await refreshData()
    } catch (err) {
      setPageError(err.message)
    }
  }

  const formatDate = (date) => {
    if (!date) return 'No deadline'

    return new Date(`${date}T00:00:00`).toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    )
  }

  const isOverdue = (task) => {
    if (!task.due_date || task.status === 'completed') {
      return false
    }

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    return new Date(`${task.due_date}T00:00:00`) < today
  }

  return (
    <div className="tasks-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            WORK COORDINATION
          </span>

          <h1>Tasks</h1>

          <p>
            Organize your work and keep every project on track.
          </p>
        </div>

        <button
          className="primary-button"
          onClick={() => openAddModal()}
        >
          <Plus size={19} />
          New task
        </button>
      </div>

      <div className="page-toolbar">
        <div className="search-box">
          <Search size={19} />

          <input
            type="search"
            placeholder="Search tasks..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={projectFilter}
          onChange={(e) => setProjectFilter(e.target.value)}
        >
          <option value="all">All projects</option>

          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>

        <select
          className="filter-select"
          value={priorityFilter}
          onChange={(e) => setPriorityFilter(e.target.value)}
        >
          <option value="all">All priorities</option>
          <option value="low">Low priority</option>
          <option value="medium">Medium priority</option>
          <option value="high">High priority</option>
        </select>
      </div>

      {pageError && (
        <div className="error-message" role="alert">
          {pageError}
        </div>
      )}

      <div className="results-label">
        {filteredTasks.length} tasks found
      </div>

      <div className="kanban-board">
        {statuses.map((status) => {
          const StatusIcon = status.icon

          const columnTasks = filteredTasks.filter(
            (task) => task.status === status.value
          )

          return (
            <section
              className={`kanban-column ${status.value}`}
              key={status.value}
            >
              <div className="kanban-column-header">
                <div className="kanban-column-title">
                  <StatusIcon size={19} />

                  <h2>{status.label}</h2>

                  <span className="task-count">
                    {columnTasks.length}
                  </span>
                </div>

                <button
                  className="icon-button"
                  aria-label={`Add ${status.label} task`}
                  onClick={() => openAddModal(status.value)}
                >
                  <Plus size={20} />
                </button>
              </div>

              <div className="kanban-tasks">
                {columnTasks.map((task) => (
                  <article
                    className="task-card"
                    key={task.id}
                  >
                    <div className="task-card-top">
                      <span
                        className={`priority-badge ${task.priority}`}
                      >
                        {task.priority} priority
                      </span>

                      <div className="task-actions">
                        <button
                          className="icon-button"
                          aria-label={`Edit ${task.title}`}
                          onClick={() => openEditModal(task)}
                        >
                          <Pencil size={15} />
                        </button>

                        <button
                          className="icon-button danger"
                          aria-label={`Delete ${task.title}`}
                          onClick={() => handleDelete(task)}
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </div>

                    <h3>{task.title}</h3>

                    <span className="task-project">
                      {task.project_name}
                    </span>

                    <p className="task-description">
                      {task.description || 'No description.'}
                    </p>

                    <div
                      className={`task-deadline ${
                        isOverdue(task) ? 'overdue' : ''
                      }`}
                    >
                      <CalendarDays size={16} />

                      <span>
                        {formatDate(task.due_date)}
                      </span>

                      {isOverdue(task) && (
                        <strong>Overdue</strong>
                      )}
                    </div>

                    <div className="task-card-footer">
                      <label htmlFor={`status-${task.id}`}>
                        Status
                      </label>

                      <select
                        id={`status-${task.id}`}
                        className="task-status-select"
                        value={task.status}
                        onChange={(e) =>
                          handleStatusChange(
                            task,
                            e.target.value
                          )
                        }
                      >
                        {statuses.map((option) => (
                          <option
                            key={option.value}
                            value={option.value}
                          >
                            {option.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </article>
                ))}

                {columnTasks.length === 0 && (
                  <div className="empty-column">
                    <ClipboardList size={27} />
                    <p>No tasks yet</p>
                  </div>
                )}
              </div>

              <button
                className="add-task-button"
                onClick={() => openAddModal(status.value)}
              >
                <Plus size={17} />
                Add task
              </button>
            </section>
          )
        })}
      </div>

      {showModal && (
        <div className="modal-overlay">
          <div
            className="modal-card"
            role="dialog"
            aria-modal="true"
            aria-labelledby="task-modal-title"
          >
            <div className="modal-header">
              <div>
                <h2 id="task-modal-title">
                  {editingTask
                    ? 'Edit task'
                    : 'Create a new task'}
                </h2>

                <p>Manage your task information.</p>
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
                <label htmlFor="task-title">
                  Task title
                </label>

                <input
                  id="task-title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder="Enter task title"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="task-project">
                  Project
                </label>

                <select
                  id="task-project"
                  name="project"
                  value={form.project}
                  onChange={handleChange}
                  required
                >
                  <option value="">
                    Select a project
                  </option>

                  {projects.map((project) => (
                    <option
                      key={project.id}
                      value={project.id}
                    >
                      {project.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="task-description">
                  Description
                </label>

                <textarea
                  id="task-description"
                  name="description"
                  rows={4}
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Describe the task..."
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label htmlFor="task-status">
                    Status
                  </label>

                  <select
                    id="task-status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                  >
                    {statuses.map((status) => (
                      <option
                        key={status.value}
                        value={status.value}
                      >
                        {status.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="task-priority">
                    Priority
                  </label>

                  <select
                    id="task-priority"
                    name="priority"
                    value={form.priority}
                    onChange={handleChange}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="task-date">
                  Due date
                </label>

                <input
                  id="task-date"
                  type="date"
                  name="due_date"
                  value={form.due_date}
                  onChange={handleChange}
                  required
                />
              </div>

              {error && (
                <div className="error-message" role="alert">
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
                  disabled={saving || projects.length === 0}
                >
                  {saving
                    ? 'Saving...'
                    : editingTask
                      ? 'Save changes'
                      : 'Create task'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks