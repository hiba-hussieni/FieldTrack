import {
  FolderKanban,
  Activity,
  ListChecks,
  CheckCircle2,
  ArrowUpRight,
  MapPin,
  CalendarDays,
} from 'lucide-react'

function Dashboard({
  username,
  projects = [],
  tasks = [],
  clients = [],
  setActivePage,
}) {
  const activeProjects = projects.filter(
    (project) => project.status === 'in_progress'
  )

  const completedTasks = tasks.filter(
    (task) => task.status === 'completed'
  )

  const stats = [
    {
      label: 'Total projects',
      value: projects.length,
      icon: FolderKanban,
      note: 'All registered projects',
    },
    {
      label: 'Active projects',
      value: activeProjects.length,
      icon: Activity,
      note: 'Currently in progress',
    },
    {
      label: 'Total tasks',
      value: tasks.length,
      icon: ListChecks,
      note: 'Across all projects',
    },
    {
      label: 'Completed tasks',
      value: completedTasks.length,
      icon: CheckCircle2,
      note: 'Successfully completed',
    },
  ]

  const completionRate = tasks.length
    ? Math.round(
        (completedTasks.length / tasks.length) * 100
      )
    : 0

  const formatStatus = (status) =>
    status.replaceAll('_', ' ')

  return (
    <div className="dashboard-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">
            OPERATIONS OVERVIEW
          </span>

          <h1>Welcome back, {username}.</h1>

          <p>
            Here's what's happening across your
            field operations.
          </p>
        </div>

        <div className="today-date">
          <CalendarDays size={18} />

          {new Date().toLocaleDateString('en-US', {
            month: 'long',
            day: 'numeric',
            year: 'numeric',
          })}
        </div>
      </div>

      <div className="stats-grid">
        {stats.map((stat) => {
          const Icon = stat.icon

          return (
            <article
              className="stat-card"
              key={stat.label}
            >
              <div className="stat-top">
                <span>{stat.label}</span>

                <div className="stat-icon">
                  <Icon size={21} />
                </div>
              </div>

              <h2>
                {String(stat.value).padStart(2, '0')}
              </h2>

              <p>{stat.note}</p>
            </article>
          )
        })}
      </div>

      <div className="dashboard-grid">
        <section className="dashboard-card">
          <div className="section-heading">
            <div>
              <h2>Project overview</h2>
              <p>Track your ongoing operations.</p>
            </div>

            <button
              className="text-button"
              onClick={() => setActivePage('projects')}
            >
              View projects
              <ArrowUpRight size={16} />
            </button>
          </div>

          <div className="project-list">
            {projects.length === 0 && (
              <p className="empty-state">
                No projects available.
              </p>
            )}

            {projects.slice(0, 4).map((project) => (
              <article
                className="project-preview"
                key={project.id}
              >
                <div className="project-preview-top">
                  <div>
                    <h3>{project.name}</h3>
                    <p>{project.client_name}</p>
                  </div>

                  <span
                    className={`status-badge ${project.status}`}
                  >
                    {formatStatus(project.status)}
                  </span>
                </div>

                <div className="project-location">
                  <MapPin size={15} />
                  {project.location}
                </div>

                <div className="progress-label">
                  <span>Project progress</span>
                  <strong>{project.progress}%</strong>
                </div>

                <div className="progress-track">
                  <div
                    className="progress-fill"
                    style={{
                      width: `${project.progress}%`,
                    }}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="dashboard-card performance-card">
          <div className="section-heading">
            <div>
              <h2>Task performance</h2>
              <p>Overall completion rate.</p>
            </div>
          </div>

          <div
            className="completion-ring"
            style={{
              background: `conic-gradient(
                #58765b ${completionRate}%,
                #e9ede7 0
              )`,
            }}
          >
            <div className="completion-inner">
              <strong>{completionRate}%</strong>
              <span>Completed</span>
            </div>
          </div>

          <div className="performance-details">
            <div>
              <span>Completed</span>
              <strong>{completedTasks.length}</strong>
            </div>

            <div>
              <span>Remaining</span>
              <strong>
                {tasks.length - completedTasks.length}
              </strong>
            </div>

            <div>
              <span>Total clients</span>
              <strong>{clients.length}</strong>
            </div>
          </div>
        </section>
      </div>

      <section className="dashboard-card">
        <div className="section-heading">
          <div>
            <h2>Recent tasks</h2>
            <p>Stay on top of upcoming work.</p>
          </div>

          <button
            className="text-button"
            onClick={() => setActivePage('tasks')}
          >
            View all tasks
            <ArrowUpRight size={16} />
          </button>
        </div>

        <div className="table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Task name</th>
                <th>Project</th>
                <th>Status</th>
                <th>Priority</th>
                <th>Due date</th>
              </tr>
            </thead>

            <tbody>
              {tasks.slice(0, 5).map((task) => (
                <tr key={task.id}>
                  <td>
                    <strong>{task.title}</strong>
                  </td>

                  <td>{task.project_name}</td>

                  <td>
                    <span
                      className={`status-badge ${task.status}`}
                    >
                      {formatStatus(task.status)}
                    </span>
                  </td>

                  <td>
                    <span
                      className={`priority-badge ${task.priority}`}
                    >
                      {task.priority}
                    </span>
                  </td>

                  <td>{task.due_date || '—'}</td>
                </tr>
              ))}

              {tasks.length === 0 && (
                <tr>
                  <td colSpan={5}>
                    No tasks available.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}

export default Dashboard