import { useState } from "react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login, DEMO_USERS, ROLES } = useAuth();
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState(null);

  const handleLogin = () => {
    if (!selected) {
      setError("Please choose a role to continue.");
      return;
    }
    setError(null);
    const u = login(selected);
    if (!u) setError("Login failed. Please try again.");
  };

  const roleLabel = (r) => {
    if (r === ROLES.EMPLOYEE) return "Employee (e.g. returning from leave)";
    if (r === ROLES.TEAM_MEMBER) return "Team Member (post updates)";
    if (r === ROLES.MANAGER) return "Manager (view-only insights)";
    return r;
  };

  return (
    <div className="min-h-screen bg-[#fafafa] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-sm border border-gray-200/80 p-8">
          <div className="text-center mb-8">
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              Return-to-Work Ramp-Up
            </h1>
            <p className="text-gray-600 text-sm">
              Lightweight demo login. Choose your role to continue.
            </p>
          </div>

          <div className="space-y-3 mb-6">
            {DEMO_USERS.map((u) => (
              <button
                key={u.id}
                type="button"
                onClick={() => setSelected(u.id)}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border-2 text-left transition-all ${
                  selected === u.id
                    ? "border-indigo-500 bg-indigo-50/50"
                    : "border-gray-200 hover:border-gray-300 bg-white"
                }`}
              >
                <div>
                  <div className="font-medium text-gray-900">{u.name}</div>
                  <div className="text-xs text-gray-500">{roleLabel(u.role)}</div>
                </div>
                {selected === u.id && (
                  <span className="text-indigo-600">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </span>
                )}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-sm text-red-600 mb-4" role="alert">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={handleLogin}
            disabled={!selected}
            className="w-full py-3 px-4 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            Continue
          </button>
        </div>
        <p className="text-center text-xs text-gray-500 mt-6">
          No passwords. Demo-only. Data stays in your browser / connected backend.
        </p>
      </div>
    </div>
  );
}
