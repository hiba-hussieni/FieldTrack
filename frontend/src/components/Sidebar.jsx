import {
  LayoutDashboard,
  FolderKanban,
  ListChecks,
  Users,
  LogOut,
  Tractor,
} from 'lucide-react'

const navigation = [
  {
    id: 'dashboard',
    label: 'Overview',
    icon: LayoutDashboard,
  },
  {
    id: 'projects',
    label: 'Projects',
    icon: FolderKanban,
  },
  {
    id: 'tasks',
    label: 'Tasks',
    icon: ListChecks,
  },
  {
    id: 'clients',
    label: 'Clients',
    icon: Users,
  },
]

function Sidebar({
  activePage,
  setActivePage,
  onLogout,
}) {
  return (
    <aside className="workspace-sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">
          <Tractor size={24} />
        </div>

        <div>
          <h2>FieldTrack.</h2>
          <span>Contractor workspace</span>
        </div>
      </div>

      <div className="sidebar-label">
        WORKSPACE
      </div>

      <nav className="sidebar-navigation">
        {navigation.map((item) => {
          const Icon = item.icon

          return (
            <button
              key={item.id}
              type="button"
              className={`sidebar-link ${
                activePage === item.id
                  ? 'active'
                  : ''
              }`}
              onClick={() =>
                setActivePage(item.id)
              }
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      <div className="sidebar-bottom">
        <button
          type="button"
          className="sidebar-link logout-link"
          onClick={onLogout}
        >
          <LogOut size={20} />
          <span>Sign out</span>
        </button>

        <p>FieldTrack © 2026</p>
      </div>
    </aside>
  )
}

export default Sidebar