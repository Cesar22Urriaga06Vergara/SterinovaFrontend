"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { api } from "@/lib/api/client";
import type { StoredUser } from "@/lib/utils/stored-user";

type Scope = { id: number; name: string; kind: string };
type Session = {
  user: StoredUser;
  permissions: string[];
  capabilities: { permission: string; scope_ids: number[]; own_scope_ids: number[] }[];
  current_scope: Scope | null;
  available_scopes: Scope[];
};
const SessionContext = createContext<(Session & {
  ready: boolean;
  loading: boolean;
  can: (permission: string) => boolean;
  canManageGlobal: (permission: string) => boolean;
  selectScope: (id: number) => void;
}) | null>(null);

const EMPTY_SESSION: Session = {
  user: {},
  permissions: [],
  capabilities: [],
  current_scope: null,
  available_scopes: [],
};

export function SessionProvider({ children, loadingFallback }: { children: React.ReactNode; loadingFallback?: React.ReactNode }) {
  const pathname = usePathname();
  const [session, setSession] = useState<Session | null>(null);
  const [error, setError] = useState(false);
  const selected = useRef<number | undefined>(undefined);
  const generation = useRef(0);
  const refresh = useCallback(async (scopeId = selected.current) => {
    const version = ++generation.current;
    try {
      const { data } = await api.get<Session>("/auth/me", {
        headers: scopeId ? { "x-scope-id": String(scopeId) } : {},
      });
      if (version !== generation.current) return;
      const normalizedSession: Session = {
        user: data.user ?? {},
        permissions: Array.isArray(data.permissions) ? data.permissions : [],
        capabilities: Array.isArray(data.capabilities) ? data.capabilities : [],
        current_scope: data.current_scope ?? null,
        available_scopes: Array.isArray(data.available_scopes) ? data.available_scopes : [],
      };
      setError(false);
      selected.current = normalizedSession.current_scope?.id;
      setSession(normalizedSession);
    } catch {
      if (version === generation.current) {
        selected.current = undefined;
        setSession(null);
        setError(true);
      }
    }
  }, []);
  useEffect(() => {
    let active = true;
    void Promise.resolve().then(() => { if (active) return refresh(); });
    const onFocus = () => void refresh();
    window.addEventListener("focus", onFocus);
    return () => { active = false; window.removeEventListener("focus", onFocus); };
  }, [pathname, refresh]);
  const activeSession = session ?? EMPTY_SESSION;
  const ready = Boolean(session) && !error;
  return (
    <SessionContext.Provider
      value={{
        ...activeSession,
        ready,
        loading: !ready,
        can: (permission) => activeSession.permissions.includes(permission),
        canManageGlobal: (permission) => {
          if (!activeSession.permissions.includes(permission)) return false;
          const globalScope = activeSession.available_scopes.find((scope) => scope.kind === "GLOBAL");
          if (!globalScope) return false;
          if (activeSession.current_scope && activeSession.current_scope.id !== globalScope.id) return false;
          return activeSession.capabilities.some((capability) =>
            capability.permission === permission && capability.scope_ids.includes(globalScope.id),
          );
        },
        selectScope: (id) => {
          setSession(null);
          void refresh(id);
        },
      }}
    >
      {error ? (
        <div role="alert" className="p-6">
          No se pudo validar la sesión.{" "}
          <button onClick={() => void refresh()}>Reintentar</button>
        </div>
      ) : !session ? (loadingFallback ?? <div role="status" className="p-6">Validando sesión...</div>) : null}
      <div
        hidden={!ready}
        aria-hidden={!ready}
        inert={!ready}
        className={!ready ? "hidden" : undefined}
      >
        {ready ? children : null}
      </div>
    </SessionContext.Provider>
  );
}

export function useSession() {
  const session = useContext(SessionContext);
  if (!session) throw new Error("La vista requiere una sesión validada");
  return session;
}

export function useQuoteHeaders(): Record<string, string> {
  const { current_scope } = useSession();
  const scopeId = current_scope?.kind === "GLOBAL" ? undefined : current_scope?.id;
  return useMemo(() => {
    const headers: Record<string, string> = {};
    if (scopeId) headers["x-scope-id"] = String(scopeId);
    return headers;
  }, [scopeId]);
}
