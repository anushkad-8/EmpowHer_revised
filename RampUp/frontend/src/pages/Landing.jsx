import JourneyMapCards from "../components/journey/JourneyMapCards";
import { useAuth } from "../context/AuthContext";
import { DEMO_EMPLOYEE_NAME } from "../constants/config";

export default function Landing({ currentPhase, onPhaseClick, children, hideJourney }) {
  const { user, isEmployee, logout } = useAuth();
  const name = user?.name || "there";
  const isDemoEmployee = user?.name === DEMO_EMPLOYEE_NAME;

  return (
    <div className="min-h-screen bg-[#fafafa]">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold text-gray-900">Return-to-Work Ramp-Up</h1>
            <p className="text-sm text-gray-500">{user?.name} · {user?.role === "employee" ? "Employee" : user?.role === "team_member" ? "Team Member" : "Manager"}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="text-sm text-gray-600 hover:text-gray-900 px-3 py-1.5 rounded-lg hover:bg-gray-100"
          >
            Sign out
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="mb-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
            Welcome back{isDemoEmployee ? `, ${name}` : ""}
          </h2>
          <p className="text-gray-600 max-w-2xl">
            {isEmployee
              ? "Your guided journey to ease back in, at your own pace. No pressure, no deadlines—just support."
              : "View and support your colleague's ramp-up journey. Updates you share help them stay in the loop."}
          </p>
        </div>

        {!hideJourney && (
          <div className="mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Your journey</h3>
            <JourneyMapCards currentPhase={currentPhase} onPhaseClick={onPhaseClick} />
          </div>
        )}

        {children}
      </main>
    </div>
  );
}
