"use client"

import { createContext, useContext, useState, useEffect, useMemo, type ReactNode } from "react"
import { authService } from "@/services/auth-service"
import type { AuthState, LoginCredentials, RegisterData, User } from "@/types/auth"

// 1. Separation of Concerns: State vs. Actions
// State context holds data that components will subscribe to.
const AuthStateContext = createContext<AuthState | undefined>(undefined)

// Actions context holds functions that don't change often and won't cause re-renders on their own.
interface AuthActions {
  login: (credentials: LoginCredentials) => Promise<void>
  register: (data: RegisterData) => Promise<void>
  logout: () => Promise<void>
  continueAsGuest: () => void
  error: string | null
  clearError: () => void
  loading: boolean
}

const AuthActionsContext = createContext<AuthActions | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    isAuthenticated: false,
    isGuest: false,
    loading: true, // loading is now split, but initial check is part of state
  })
  const [error, setError] = useState<string | null>(null)
  const [actionLoading, setActionLoading] = useState(false)

  // On initial load, check for a stored user
  useEffect(() => {
    const storedUser = authService.getStoredUser()
    if (storedUser) {
      setState({
        user: storedUser,
        isAuthenticated: true,
        isGuest: false,
        loading: false,
      })
    } else {
      setState((prev) => ({ ...prev, loading: false, isGuest: true })) // Assume guest until login
    }
  }, [])

  // 2. Memoize Actions: Prevent re-renders in consumers of AuthActionsContext
  const actions = useMemo(
    () => ({
      loading: actionLoading,
      error,
      clearError: () => setError(null),
      login: async (credentials: LoginCredentials) => {
        try {
          setError(null)
          setActionLoading(true)
          const user = await authService.login(credentials)
          setState({ user, isAuthenticated: true, isGuest: false, loading: false })
        } catch (err) {
          setError(err instanceof Error ? err.message : "Erro ao fazer login")
          throw err
        } finally {
          setActionLoading(false)
        }
      },
      register: async (data: RegisterData) => {
        try {
          setError(null)
          setActionLoading(true)
          const user = await authService.register(data)
          setState({ user, isAuthenticated: true, isGuest: false, loading: false })
        } catch (err) {
          setError(err instanceof Error ? err.message : "Erro ao criar conta")
          throw err
        } finally {
          setActionLoading(false)
        }
      },
      logout: async () => {
        try {
          await authService.logout()
          setState({ user: null, isAuthenticated: false, isGuest: true, loading: false })
        } catch (err) {
          setError(err instanceof Error ? err.message : "Erro ao sair")
        }
      },
      continueAsGuest: () => {
        const guestUser = authService.createGuestUser()
        setState({ user: guestUser, isAuthenticated: false, isGuest: true, loading: false })
      },
    }),
    [actionLoading, error]
  )

  return (
    <AuthStateContext.Provider value={state}>
      <AuthActionsContext.Provider value={actions}>{children}</AuthActionsContext.Provider>
    </AuthStateContext.Provider>
  )
}

// 3. Granular Hooks: Components can subscribe to only what they need
export function useAuthState() {
  const context = useContext(AuthStateContext)
  if (context === undefined) {
    throw new Error("useAuthState must be used within an AuthProvider")
  }
  return context
}

export function useAuthActions() {
  const context = useContext(AuthActionsContext)
  if (context === undefined) {
    throw new Error("useAuthActions must be used within an AuthProvider")
  }
  return context
}

// 4. Legacy Hook (Optional but Recommended): For backward compatibility
// You can guide developers to migrate by adding warnings or just for internal use.
/**
 * @deprecated Use useAuthState and useAuthActions instead for better performance.
 */
export function useAuth() {
  const state = useAuthState()
  const actions = useAuthActions()
  return { ...state, ...actions }
}
