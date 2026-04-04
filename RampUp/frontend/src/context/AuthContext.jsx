import { createContext, useContext, useState, useEffect } from "react";

const AUTH_KEY = "rampup_auth";

const ROLES = {
  EMPLOYEE: "employee",
  TEAM_MEMBER: "team_member",
  MANAGER: "manager",
};

const DEMO_USERS = [
  { id: "anushka", name: "Anushka", role: ROLES.EMPLOYEE, email: "anushka@demo.com" },
  { id: "demo-user", name: "Demo User", role: ROLES.EMPLOYEE, email: "demo@demo.com" },
  { id: "team-jordan", name: "Jordan", role: ROLES.TEAM_MEMBER, email: "jordan@demo.com" },
  { id: "manager-alex", name: "Alex", role: ROLES.MANAGER, email: "alex@demo.com" },
];

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(AUTH_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        const found = DEMO_USERS.find((u) => u.id === parsed.id);
        if (found) setUser(found);
        else {
          const fallback = DEMO_USERS[1];
          setUser(fallback);
          localStorage.setItem(AUTH_KEY, JSON.stringify({ id: fallback.id, role: fallback.role }));
        }
      } else {
        const fallback = DEMO_USERS[1];
        setUser(fallback);
        localStorage.setItem(AUTH_KEY, JSON.stringify({ id: fallback.id, role: fallback.role }));
      }
    } catch (_) {}
    setReady(true);
  }, []);

  const login = (userId) => {
    const found = DEMO_USERS.find((u) => u.id === userId);
    if (found) {
      setUser(found);
      localStorage.setItem(AUTH_KEY, JSON.stringify({ id: found.id, role: found.role }));
      return found;
    }
    return null;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem(AUTH_KEY);
  };

  const isEmployee = user?.role === ROLES.EMPLOYEE;
  const isTeamMember = user?.role === ROLES.TEAM_MEMBER;
  const isManager = user?.role === ROLES.MANAGER;
  const canEdit = isEmployee;
  const canPostUpdates = isTeamMember || isManager;
  const viewOnlyInsights = isManager;

  return (
    <AuthContext.Provider
      value={{
        user,
        ready,
        login,
        logout,
        ROLES,
        DEMO_USERS,
        isEmployee,
        isTeamMember,
        isManager,
        canEdit,
        canPostUpdates,
        viewOnlyInsights,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}

export { ROLES, DEMO_USERS };
