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
import { ProfileView } from '@/components/ProfileView'
import { SettingsView } from '@/components/SettingsView'
import { TermGradeView } from '@/components/TermGradeView'
import { SchoolMaterialsView } from '@/components/SchoolMaterialsView'
import { ReportsFormsView } from '@/components/ReportsFormsView'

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
    // Backend getStudentDirectory permits students; the student dashboard needs it too.
    loadDirectory()
  }, [loadDirectory])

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
        {view === 'term-grade-result' && <TermGradeView />}
        {view === 'reports-forms' && <ReportsFormsView />}
        {view === 'school-materials' && <SchoolMaterialsView />}
        {view === 'profile' && <ProfileView user={user} />}
        {view === 'settings' && <SettingsView />}
      </main>
    </div>
  )
}

export default Shell
