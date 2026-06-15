import { create } from 'zustand'
import { supabase, isSupabaseConfigured } from '../lib/supabase'

/**
 * Auth Store — Zustand (no persistence — session comes from Supabase)
 *
 * When Supabase is not configured the store simply stays in its
 * initial "logged-out" state and all auth actions gracefully no-op.
 */
const useAuthStore = create((set, get) => ({
  // ── State ──────────────────────────────────────────────────
  user: null,
  profile: null,
  isLoading: true,

  // ── Computed ───────────────────────────────────────────────
  get isAdmin() {
    const { profile } = get()
    return profile?.role === 'admin'
  },

  // ── Actions ────────────────────────────────────────────────

  /**
   * Called once on app mount.
   * Restores the Supabase session (if any) and subscribes to auth changes.
   */
  initialize: async () => {
    if (!isSupabaseConfigured) {
      set({ isLoading: false })
      return
    }

    try {
      // Get current session
      const {
        data: { session },
      } = await supabase.auth.getSession()

      if (session?.user) {
        set({ user: session.user })
        await get().fetchProfile(session.user.id)
      }
    } catch (error) {
      console.error('Auth initialization error:', error)
    } finally {
      set({ isLoading: false })
    }

    // Subscribe to future auth state changes
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        set({ user: session.user })
        await get().fetchProfile(session.user.id)
      } else if (event === 'SIGNED_OUT') {
        set({ user: null, profile: null })
      } else if (event === 'TOKEN_REFRESHED' && session?.user) {
        set({ user: session.user })
      }
    })

    // Store unsubscribe so it can be cleaned up if needed
    set({ _authSubscription: subscription })
  },

  /**
   * Fetch the user profile (including role) from the `profiles` table.
   */
  fetchProfile: async (userId) => {
    if (!isSupabaseConfigured || !supabase) return

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        console.error('Error fetching profile:', error)
        return
      }

      set({ profile: data })
    } catch (error) {
      console.error('Profile fetch error:', error)
    }
  },

  /**
   * Sign in with email & password.
   * @returns {{ success: boolean, error?: string }}
   */
  signIn: async (email, password) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Authentication is not configured. Please set up Supabase environment variables.',
      }
    }

    set({ isLoading: true })

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        set({ isLoading: false })
        return { success: false, error: error.message }
      }

      set({ user: data.user })
      await get().fetchProfile(data.user.id)
      set({ isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { success: false, error: 'An unexpected error occurred.' }
    }
  },

  /**
   * Sign up with email, password, and full name.
   * @returns {{ success: boolean, error?: string }}
   */
  signUp: async (email, password, fullName) => {
    if (!isSupabaseConfigured || !supabase) {
      return {
        success: false,
        error: 'Authentication is not configured. Please set up Supabase environment variables.',
      }
    }

    set({ isLoading: true })

    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            full_name: fullName,
          },
        },
      })

      if (error) {
        set({ isLoading: false })
        return { success: false, error: error.message }
      }

      // Supabase may require email confirmation
      if (data.user && !data.user.confirmed_at) {
        set({ isLoading: false })
        return {
          success: true,
          message: 'Please check your email to confirm your account.',
        }
      }

      set({ user: data.user, isLoading: false })
      return { success: true }
    } catch (error) {
      set({ isLoading: false })
      return { success: false, error: 'An unexpected error occurred.' }
    }
  },

  /**
   * Sign the current user out.
   */
  signOut: async () => {
    if (!isSupabaseConfigured || !supabase) {
      set({ user: null, profile: null })
      return
    }

    try {
      await supabase.auth.signOut()
    } catch (error) {
      console.error('Sign-out error:', error)
    }
    set({ user: null, profile: null })
  },
}))

export default useAuthStore
