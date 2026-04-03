import { AuthProvider, useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import RampUpJourney from "./pages/RampUpJourney";

function AppContent() {
  const { user, ready } = useAuth();

  if (!ready) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <p className="text-gray-500">Loading…</p>
      </div>
    );
  }

  if (!user) {
    return <Login />;
  }

  return <RampUpJourney />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
