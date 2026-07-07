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

const guestUser: AuthUser = {
  id: "guest-user-id",
  email: "guest@shabdora.com",
  fullName: "Guest User",
  rawUser: {
    id: "guest-user-id",
    email: "guest@shabdora.com",
    user_metadata: {
      full_name: "Guest User",
    },
    app_metadata: {},
    aud: "authenticated",
    created_at: new Date().toISOString(),
  } as any,
};

const guestSession: Session = {
  access_token: "dummy-token",
  token_type: "bearer",
  expires_in: 3600,
  refresh_token: "dummy-refresh-token",
  user: guestUser.rawUser,
};

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(guestUser);
  const [session, setSession] = useState<Session | null>(guestSession);
  const [loading, setLoading] = useState(false);

  const refreshSession = async () => {
    setSession(guestSession);
    setUser(guestUser);
    setLoading(false);
  };

  useEffect(() => {
    setSession(guestSession);
    setUser(guestUser);
    setLoading(false);
  }, []);

  const login = async (email: string, password: string) => {
    return { error: null };
  };

  const signup = async (email: string, password: string, fullName: string) => {
    return { error: null };
  };

  const logout = async () => {
    setLoading(true);
    try {
      localStorage.removeItem("shabdora_guest_workspaces");
      localStorage.removeItem("shabdora_last_workspace_id");
      setUser(null);
      setSession(null);
      // Wait briefly to simulate logout, then set back to guest user
      setTimeout(() => {
        setUser(guestUser);
        setSession(guestSession);
        setLoading(false);
      }, 500);
      return { error: null };
    } catch (err) {
      console.error("Logout context error:", err);
      return { error: err as AuthError };
    }
  };

  const resetPassword = async (email: string) => {
    return { error: null };
  };

  const updatePassword = async (password: string) => {
    return { error: null };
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
