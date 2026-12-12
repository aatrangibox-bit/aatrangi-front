"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { api, type AuthUser } from "./api";

type Session = {
  user: AuthUser | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (name: string, email: string, password: string) => Promise<AuthUser>;
  logout: () => void;
  applyUser: (user: AuthUser) => void;
};

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("aatrangi_token");
    if (!token) {
      setReady(true);
      return;
    }
    api
      .me()
      .then((r) => setUser(r.user))
      .catch(() => localStorage.removeItem("aatrangi_token"))
      .finally(() => setReady(true));
  }, []);

  const value = useMemo<Session>(
    () => ({
      user,
      ready,
      login: async (email, password) => {
        const r = await api.login({ email, password });
        localStorage.setItem("aatrangi_token", r.token);
        setUser(r.user);
        return r.user;
      },
      register: async (name, email, password) => {
        const r = await api.register({ name, email, password });
        localStorage.setItem("aatrangi_token", r.token);
        setUser(r.user);
        return r.user;
      },
      logout: () => {
        localStorage.removeItem("aatrangi_token");
        setUser(null);
      },
      applyUser: (next) => setUser(next)
    }),
    [user, ready]
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSession must be used in SessionProvider");
  return ctx;
}
