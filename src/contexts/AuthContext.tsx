import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import supabase from '@/lib/supabaseClient';
import { Session, User } from '@supabase/supabase-js';
import { useSupabase } from '@/hooks/useSupabase';

export type UserRole = 'VOLUNTEER' | 'NGO' | 'ADMIN';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  bio?: string;
  profile_image?: string;
  created_at?: string;
  updated_at?: string;
}

interface AuthContextType {
  user: User | null;
  userProfile: UserProfile | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any | null }>;
  signUp: (email: string, password: string, fullName: string, role: UserRole) => Promise<{ error: any | null }>;
  signOut: () => Promise<void>;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const navigate = useNavigate();
  const { fetchOne, insert } = useSupabase<UserProfile>();

  useEffect(() => {
    // Check for active session on initial load
    const getInitialSession = async () => {
      setLoading(true);

      try {
        // Get current session
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          throw error;
        }

        if (session) {
          setSession(session);
          setUser(session.user);
          await fetchUserProfile(session.user.id);
        }
      } catch (error) {
        console.error('Error getting initial session:', error);
      } finally {
        setLoading(false);
      }
    };

    getInitialSession();

    // Set up auth state listener
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);

        if (event === 'SIGNED_IN' && session) {
          await fetchUserProfile(session.user.id);
        } // ...inside useEffect's onAuthStateChange callback...
        else if (event === 'SIGNED_OUT') {
          setUserProfile(null);
          setIsAuthenticated(false);
          if (window.location.pathname !== '/auth') {
            navigate('/auth');
          }
        }
        // ...existing code...
      }
    );

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, [navigate]);

  // Fetch user profile data from the users table
  const fetchUserProfile = async (userId: string) => {
    try {
      const { data, error } = await fetchOne('users', userId);

      if (error) {
        throw error;
      }

      if (data) {
        setUserProfile(data);
        setIsAuthenticated(true);
      }
    } catch (error) {
      console.error('Error fetching user profile:', error);
      setUserProfile(null);
      setIsAuthenticated(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        return { error };
      }

      return { error: null };
    } catch (error) {
      return { error };
    }
  };

 const signUp = async (email: string, password: string, fullName: string, role: UserRole) => {
  try {
    // Pass user metadata during sign-up. The trigger will use this.
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          // Note: The role is now set by your database trigger to 'VOLUNTEER'
          // by default. This is more secure than letting the client set it.
        }
      }
    });

    if (error) {
      return { error };
    }

    // The manual insert has been removed.
    // The database trigger 'on_auth_user_created' now handles profile creation.

    return { error: null };
  } catch (error) {
    return { error };
  }
};

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    userProfile,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    isAuthenticated
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
}