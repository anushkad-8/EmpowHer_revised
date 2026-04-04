import { lazy, Suspense } from 'react';
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router-dom";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import AppLayout from "@/components/layout/AppLayout";
import Landing from "./pages/Landing";

const Dashboard = lazy(() => import("./pages/Dashboard"));
const ReturnToWork = lazy(() => import("./pages/ReturnToWork"));
const Childcare = lazy(() => import("./pages/Childcare"));
const ChildcareSearch = lazy(() => import("./pages/ChildcareSearch"));
const Scheduling = lazy(() => import("./pages/Scheduling"));
const SchedulingTasks = lazy(() => import("./pages/SchedulingTasks"));
const SchedulingCalendar = lazy(() => import("./pages/SchedulingCalendar"));
const SchedulingAnalytics = lazy(() => import("./pages/SchedulingAnalytics"));
const SchedulingSettings = lazy(() => import("./pages/SchedulingSettings"));
const OutcomeEquity = lazy(() => import("./pages/OutcomeEquity"));
const NotFound = lazy(() => import("./pages/NotFound"));

const queryClient = new QueryClient();

const Loader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
  </div>
);

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => (
  <AppLayout>
    <Suspense fallback={<Loader />}>{children}</Suspense>
  </AppLayout>
);

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Landing />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/return-to-work" element={<ProtectedRoute><ReturnToWork /></ProtectedRoute>} />
            <Route path="/childcare" element={<ProtectedRoute><Childcare /></ProtectedRoute>} />
            <Route path="/childcare/search" element={<ProtectedRoute><ChildcareSearch /></ProtectedRoute>} />
            <Route path="/scheduling" element={<ProtectedRoute><Scheduling /></ProtectedRoute>} />
            <Route path="/scheduling/tasks" element={<ProtectedRoute><SchedulingTasks /></ProtectedRoute>} />
            <Route path="/scheduling/calendar" element={<ProtectedRoute><SchedulingCalendar /></ProtectedRoute>} />
            <Route path="/scheduling/analytics" element={<ProtectedRoute><SchedulingAnalytics /></ProtectedRoute>} />
            <Route path="/scheduling/settings" element={<ProtectedRoute><SchedulingSettings /></ProtectedRoute>} />
            <Route path="/outcome-equity" element={<ProtectedRoute><OutcomeEquity /></ProtectedRoute>} />
            <Route path="*" element={<Suspense fallback={<Loader />}><NotFound /></Suspense>} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;

