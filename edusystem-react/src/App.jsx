import { useEffect, useState } from 'react'
import { restoreSession } from '@/lib/session'
import { applyPalette, applyTheme } from '@/lib/theme'
import { AuthScreen } from '@/components/AuthScreen'
import { Shell } from '@/components/Shell'

export default function App() {
  const [booted, setBooted] = useState(false)
  const [user, setUser] = useState(null)

  useEffect(() => {
    applyTheme(localStorage.getItem('edusystem_theme') || 'light')
    applyPalette(localStorage.getItem('edusystem_palette') || '1')
    const session = restoreSession()
    if (session) setUser(session.user)
    setBooted(true)
  }, [])

  if (!booted) return null

  if (!user) return <AuthScreen onAuthenticated={setUser} />

  return <Shell user={user} onSignOut={() => setUser(null)} />
}
