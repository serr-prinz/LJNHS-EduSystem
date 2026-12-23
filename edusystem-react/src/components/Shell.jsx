import { useCallback, useEffect, useState } from 'react'
import { apiPost } from '@/lib/api'
import { roleOf, signOut } from '@/lib/session'
import { playGlassTap } from '@/lib/sound'
import { GlassToaster } from '@/components/liquid-glass/glass-toast'
import { Sidebar, NAV_STUDENT_HIDDEN } from '@/components/Sidebar'
import { DashboardView } from '@/components/DashboardView'
import { StudentsView } from '@/components/StudentsView'
import { TeachersView } from '@/components/TeachersView'
import { ClassesView } from '@/components/ClassesView'

export function Shell({ user, onSignOut }) {
  const [view, setView] = useState('dashboard')
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [directory, setDirectory] = useState(null)
  const roles = roleOf(user)
  const isStudent = roles.isStudent

  const loadDirectory = useCallback(async () => {
    try {
      const token = localStorage.getItem('edusystem_token') ?? undefined
      const dir = await apiPost({ action: 'directory', token })
      setDirectory(dir || null)
    } catch {
      setDirectory(null)
    }
  }, [])

  useEffect(() => {
    if (!isStudent) loadDirectory()
  }, [isStudent, loadDirectory])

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
          <DashboardView
            user={user}
            sections={directory?.dashboard?.sections ?? []}
            refreshDirectory={loadDirectory}
          />
        )}
        {view === 'students' && (
          <StudentsView students={directory?.students ?? []} />
        )}
        {view === 'teachers' && (
          <TeachersView teachers={directory?.teachers ?? []} />
        )}
        {view === 'classes' && (
          <ClassesView sections={directory?.dashboard?.sections ?? []} />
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
