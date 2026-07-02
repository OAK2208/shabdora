"use client";

import React, { createContext, useState, useEffect } from "react";
import { supabase } from "./supabase-client";
import { AuthUser, AuthContextType } from "./auth-types";
import { authService } from "./auth-service";
import { Session, User, AuthError } from "@supabase/supabase-js";

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const mapSupabaseUser = (sessionUser: User): AuthUser => {
  return {
    id: sessionUser.id,
    email: sessionUser.email ?? "",
    fullName: sessionUser.user_metadata?.full_name || "User",
    avatarUrl: sessionUser.user_metadata?.avatar_url,
    rawUser: sessionUser,
  };
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshSession = async () => {
    try {
      const { session: currentSession } = await authService.getSession();
      setSession(currentSession);
      setUser(currentSession?.user ? mapSupabaseUser(currentSession.user) : null);
    } catch (err) {
      console.error("Error refreshing session:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    async function getInitialSession() {
      try {
        const { session: currentSession } = await authService.getSession();
        if (active) {
          setSession(currentSession);
          setUser(currentSession?.user ? mapSupabaseUser(currentSession.user) : null);
        }
      } catch (err) {
        console.error("Error refreshing session:", err);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    getInitialSession();

    // Subscribe to auth state updates
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (event, currentSession) => {
        if (active) {
          setSession(currentSession);
          setUser(currentSession?.user ? mapSupabaseUser(currentSession.user) : null);
          setLoading(false);
        }
      }
    );

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await authService.signIn(email, password);
      if (error) throw error;
      if (data.session) {
        setSession(data.session);
        setUser(mapSupabaseUser(data.session.user));
      }
      return { error: null };
    } catch (err) {
      console.error("Login context error:", err);
      return { error: err as AuthError };
    }
  };

  const signup = async (email: string, password: string, fullName: string) => {
    try {
      const { data, error } = await authService.signUp(email, password, fullName);
      if (error) throw error;
      if (data?.session) {
        setSession(data.session);
        setUser(mapSupabaseUser(data.session.user));
      }
      return { error: null };
    } catch (err) {
      console.error("Signup context error:", err);
      return { error: err as AuthError };
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      const { error } = await authService.signOut();
      if (error) throw error;
      setUser(null);
      setSession(null);
      return { error: null };
    } catch (err) {
      console.error("Logout context error:", err);
      return { error: err as AuthError };
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    try {
      const { error } = await authService.resetPasswordForEmail(email);
      if (error) throw error;
      return { error: null };
    } catch (err) {
      console.error("Reset password context error:", err);
      return { error: err as AuthError };
    }
  };

  const updatePassword = async (password: string) => {
    try {
      const { error } = await authService.updatePassword(password);
      if (error) throw error;
      return { error: null };
    } catch (err) {
      console.error("Update password context error:", err);
      return { error: err as AuthError };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        loading,
        login,
        signup,
        logout,
        resetPassword,
        updatePassword,
        refreshSession,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
