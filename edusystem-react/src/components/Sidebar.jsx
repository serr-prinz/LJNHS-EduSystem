export const NAV_STUDENT_HIDDEN = ['students', 'teachers', 'classes', 'reports-forms']

const NAV_ITEMS = [
  { id: 'dashboard', icon: '▦', label: 'Dashboard' },
  { id: 'students', icon: '◉', label: 'Students' },
  { id: 'teachers', icon: '✎', label: 'Teachers' },
  { id: 'classes', icon: '≡', label: 'Classes' },
  { id: 'term-grade-result', icon: '∑', label: 'Term Grade Result' },
  { id: 'reports-forms', icon: '▤', label: 'Reports & Forms' },
  { id: 'school-materials', icon: '▱', label: 'School Materials' },
  { id: 'profile', icon: '☺', label: 'Profile' },
  { id: 'settings', icon: '⚙', label: 'Settings' },
]

export function Sidebar({ active, isStudent, open, userName, roleLabel, onNavigate, onSignOut }) {
  const items = isStudent
    ? NAV_ITEMS.filter((item) => !NAV_STUDENT_HIDDEN.includes(item.id))
    : NAV_ITEMS

  return (
    <aside className={'sidebar' + (open ? ' open' : '')}>
      <div className="sidebar-brand">
        <img src="/ljnhs_logo.png" alt="LJNHS logo" className="sidebar-logo" />
        <div>
          <h3>LJNHS EduSystem</h3>
          <span>School Website</span>
        </div>
      </div>

      <nav className="nav" aria-label="Main navigation">
        {items.map((item) => (
          <a
            key={item.id}
            href="#"
            className={active === item.id ? 'active' : ''}
            aria-current={active === item.id ? 'page' : undefined}
            onClick={(e) => {
              e.preventDefault()
              onNavigate(item.id)
            }}
          >
            <span className="nav-icon" aria-hidden="true">{item.icon}</span>
            {item.label}
          </a>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <button type="button" className="sign-out-btn" onClick={onSignOut}>
          Sign Out
        </button>
        <div className="sidebar-user">{userName} · {roleLabel}</div>
        <div className="side-footer">
          Copyright 2026. Wel Cliff A. Novero. All rights reserved.
        </div>
      </div>
    </aside>
  )
}

export default Sidebar
