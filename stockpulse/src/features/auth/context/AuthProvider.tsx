
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { Session } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { AuthUser, UserRole } from '@/types/auth.types'

interface AuthContextValue {
  user: AuthUser | null
  loading: boolean
  signIn: (email: string, password: string) => Promise<void>
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

async function getProfile(userId: string): Promise<AuthUser> {
  const { data, error } = await supabase
    .from('profiles')
    .select('id, email, full_name, role')
    .eq('id', userId)
    .single()

  if (error || !data) {
    throw new Error('Your account profile could not be found.')
  }

  const role = data.role as UserRole

  if (role !== 'admin' && role !== 'attendant') {
    throw new Error('Your account has an invalid role.')
  }

  return {
    id: data.id,
    email: data.email,
    fullName: data.full_name,
    role,
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async (session: Session | null) => {
    if (!session?.user) {
      setUser(null)
      setLoading(false)
      return
    }

    try {
      const profile = await getProfile(session.user.id)
      setUser(profile)
    } catch (error) {
      console.error('Authentication profile error:', error)
      setUser(null)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let active = true

    const initialize = async () => {
      const { data, error } = await supabase.auth.getSession()

      if (error) {
        console.error('Session error:', error)
        if (active) setLoading(false)
        return
      }

      if (active) await loadUser(data.session)
    }

    void initialize()

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      if (active) {
        void loadUser(session)
      }
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [loadUser])

  const signIn = async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) throw error

    const profile = await getProfile(data.user.id)
    setUser(profile)
  }

  const signOut = async () => {
    const { error } = await supabase.auth.signOut()

    if (error) throw error

    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
