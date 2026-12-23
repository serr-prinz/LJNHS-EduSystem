import { useState } from 'react'
import { roleOf, signOut } from '@/lib/session'
import { playGlassTap } from '@/lib/sound'
import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import { Sidebar, NAV_STUDENT_HIDDEN } from '@/components/Sidebar'

export function Shell({ user, onSignOut }) {
  const [view, setView] = useState('dashboard')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const roles = roleOf(user)
  const isStudent = roles.isStudent

  function showView(id) {
    if (isStudent && NAV_STUDENT_HIDDEN.includes(id)) {
      playGlassTap()
      setView('dashboard')
      setDrawerOpen(false)
      return
    }
    playGlassTap()
    setView(id)
    setDrawerOpen(false)
  }

  function handleSignOut() {
    playGlassTap()
    signOut()
    onSignOut()
  }

  const userName = user.name || user.username || 'User'

  return (
    <div className="shell">
      <GlassToaster />
      <button
        type="button"
        className="menu-toggle"
        aria-label="Toggle navigation"
        aria-expanded={drawerOpen}
        onClick={() => setDrawerOpen((v) => !v)}
      >
        ☰
      </button>
      <div
        className={'scrim' + (drawerOpen ? ' open' : '')}
        onClick={() => setDrawerOpen(false)}
      />
      <Sidebar
        active={view}
        isStudent={isStudent}
        open={drawerOpen}
        userName={userName}
        roleLabel={roles.roleLabel}
        onNavigate={showView}
        onSignOut={handleSignOut}
      />
      <main className="main">
        {view === 'dashboard' && (
          <section className="view">
            <h2>Dashboard</h2>
            <p className="muted">Metrics and school updates will appear here.</p>
          </section>
        )}
        {view === 'students' && (
          <section className="view">
            <h2>Students</h2>
            <p className="muted">Student directory coming next.</p>
          </section>
        )}
        {view === 'teachers' && (
          <section className="view">
            <h2>Teachers</h2>
            <p className="muted">Teacher directory coming next.</p>
          </section>
        )}
        {view === 'classes' && (
          <section className="view">
            <h2>Classes</h2>
            <p className="muted">Class sections coming next.</p>
          </section>
        )}
        {view === 'term-grade-result' && (
          <section className="view">
            <h2>Term Grade Result</h2>
            <p className="muted">Grade portal link coming next.</p>
          </section>
        )}
        {view === 'reports-forms' && (
          <section className="view">
            <h2>Reports &amp; Forms</h2>
            <p className="muted">Report templates coming next.</p>
          </section>
        )}
        {view === 'school-materials' && (
          <section className="view">
            <h2>School Materials</h2>
            <p className="muted">Drive materials coming next.</p>
          </section>
        )}
        {view === 'profile' && (
          <section className="view">
            <h2>Profile</h2>
            <p className="muted">Profile editing coming next.</p>
          </section>
        )}
        {view === 'settings' && (
          <section className="view">
            <h2>Settings</h2>
            <p className="muted">Theme and sound settings coming next.</p>
          </section>
        )}
      </main>
    </div>
  )
}

export default Shell
