import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { usePhase } from "../hooks/usePhase";
import { useRampUpPlan } from "../hooks/useRampUpPlan";
import Landing from "./Landing";
import PhaseScreen from "../components/journey/PhaseScreen";
import ScreenNavigator from "../components/journey/ScreenNavigator";
import EmpatheticGuide from "../components/journey/EmpatheticGuide";
import DevModeWarning from "../components/common/DevModeWarning";
import OnLeaveUpdates from "../components/rampup/OnLeaveUpdates";
import { PHASE_SCREENS, PHASES } from "../constants/phases";
import { DEMO_EMPLOYEE_ID, DEMO_EMPLOYEE_NAME } from "../constants/config";
import { generateRampUpPlan, generateRampDownPlan } from "../services/aiService";
import { getAdaptiveExplanations } from "../services/interactionApi";
import { setPreparedness } from "../services/rampUpApi";

export default function RampUpJourney() {
  const { user, isEmployee, isTeamMember, canPostUpdates, viewOnlyInsights } = useAuth();
  const employeeUserId = isEmployee ? user?.id : DEMO_EMPLOYEE_ID;
  const employeeName = isEmployee ? user?.name : DEMO_EMPLOYEE_NAME;
  const useApi = true;

  const {
    phase,
    currentScreen,
    loading: phaseLoading,
    error: phaseError,
    transitionPhase,
    navigateScreen,
  } = usePhase(employeeUserId, useApi);

  const {
    plan,
    loading: planLoading,
    error: planError,
    feeling,
    setFeeling,
    savePlan,
    refetch: refetchPlan,
  } = useRampUpPlan(employeeUserId, useApi);

  const [generatingPlan, setGeneratingPlan] = useState(false);
  const [saving, setSaving] = useState(false);
  const [aiExplanations, setAiExplanations] = useState([]);
  const [leaveDuration, setLeaveDuration] = useState({ start: null, end: null });

  const preparednessChoice = plan?.readinessData?.preparednessChoice || null;

  const handlePreparednessComplete = async (choice) => {
    try {
      await setPreparedness(employeeUserId, choice);
      await refetchPlan();
    } catch (e) {
      console.error("Error setting preparedness:", e);
    }
  };

  const screens = PHASE_SCREENS[phase] || [];
  const totalScreens = screens.length;

  useEffect(() => {
    (async () => {
      try {
        const ex = await getAdaptiveExplanations(employeeUserId);
        setAiExplanations(Array.isArray(ex) ? ex : []);
      } catch (_) {
        setAiExplanations([]);
      }
    })();
  }, [employeeUserId, plan]);

  useEffect(() => {
    if (planLoading || generatingPlan) return;
    (async () => {
      try {
        setGeneratingPlan(true);
        if (phase === PHASES.PRE_LEAVE && !plan?.preLeavePlan) {
          await generateRampDownPlan(employeeUserId, { role: "Developer", projects: [] });
        }
        // Ramp-up plan is generated only via preparedness-decision flow (setPreparedness).
      } catch (e) {
        console.error("Error generating plan:", e);
      } finally {
        setGeneratingPlan(false);
      }
    })();
  }, [phase, plan?.preLeavePlan, planLoading, generatingPlan, employeeUserId]);

  const currentScreenId = phase && screens[currentScreen] ? `${phase}:${screens[currentScreen]}` : null;
  const isPreparednessScreen = currentScreenId === "RETURN:preparedness-decision";
  const canAdvancePastPreparedness = preparednessChoice != null;
  const canGoForwardLocked = isPreparednessScreen && !canAdvancePastPreparedness;
  const hasRampUpPlan = !!(plan?.postReturnPlan?.weeks?.length);
  const isLastScreenOfReturn = phase === PHASES.RETURN && currentScreen >= totalScreens - 1;
  const blockRampUpTransition = isLastScreenOfReturn && !hasRampUpPlan;

  const handleNavigate = (newScreenIndex) => {
    if (newScreenIndex >= 0 && newScreenIndex < totalScreens) {
      if (canGoForwardLocked && newScreenIndex > currentScreen) return;
      navigateScreen(newScreenIndex);
    } else if (newScreenIndex >= totalScreens) {
      if (canGoForwardLocked) return;
      const order = [PHASES.PRE_LEAVE, PHASES.ON_LEAVE, PHASES.RETURN, PHASES.RAMP_UP, PHASES.STABILIZED];
      const i = order.indexOf(phase);
      const nextPhase = order[i + 1];
      if (nextPhase === PHASES.RAMP_UP && blockRampUpTransition) return;
      if (i < order.length - 1) transitionPhase(nextPhase);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await savePlan();
    } catch (e) {
      console.error("Error saving:", e);
    } finally {
      setSaving(false);
    }
  };

  if (phaseLoading || planLoading) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <p className="text-gray-500">Loading your journey…</p>
      </div>
    );
  }

  if ((phaseError || planError) && !plan) {
    return (
      <div className="min-h-screen bg-[#fafafa] flex items-center justify-center">
        <div className="text-center max-w-md">
          <p className="text-red-600 mb-2">Something went wrong</p>
          <p className="text-sm text-gray-600">{phaseError || planError}</p>
        </div>
      </div>
    );
  }

  if (isTeamMember) {
    return (
      <Landing currentPhase={PHASES.ON_LEAVE} onPhaseClick={() => {}} hideJourney>
        <DevModeWarning />
        <div className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden p-6 md:p-8">
          <OnLeaveUpdates
            userId={employeeUserId}
            authorName={employeeName}
            readOnly={false}
          />
        </div>
      </Landing>
    );
  }

  const handlePhaseClick = (nextPhase) => {
    if (nextPhase === PHASES.RAMP_UP && !hasRampUpPlan) return;
    transitionPhase(nextPhase);
  };

  return (
    <Landing currentPhase={phase} onPhaseClick={handlePhaseClick}>
      <div className="rounded-2xl bg-white border border-gray-200 shadow-sm overflow-hidden">
        <div className="p-6 md:p-8 min-h-[480px]">
          <DevModeWarning />
          {isEmployee && !generatingPlan && (
            <EmpatheticGuide
              phase={phase}
              currentScreen={currentScreen}
            />
          )}
          {generatingPlan ? (
            <div className="flex items-center justify-center min-h-[320px]">
              <p className="text-gray-500">Generating your personalized plan…</p>
            </div>
          ) : (
            <PhaseScreen
              phase={phase}
              screenIndex={currentScreen}
              planData={plan}
              feeling={feeling}
              onFeelingChange={setFeeling}
              onNext={() => handleNavigate(currentScreen + 1)}
              onBack={() => handleNavigate(currentScreen - 1)}
              userId={user?.id}
              employeeUserId={employeeUserId}
              employeeName={employeeName}
              canPostUpdates={canPostUpdates}
              viewOnlyInsights={viewOnlyInsights}
              isEmployee={isEmployee}
              aiExplanations={aiExplanations}
              leaveDuration={leaveDuration}
              onLeaveDurationChange={setLeaveDuration}
              preparednessChoice={preparednessChoice}
              onPreparednessComplete={handlePreparednessComplete}
            />
          )}
        </div>

        {totalScreens > 1 && (
          <ScreenNavigator
            phase={phase}
            currentScreen={currentScreen}
            onNavigate={handleNavigate}
            totalScreens={totalScreens}
            canGoBack={currentScreen > 0}
            canGoForward={currentScreen < totalScreens - 1 && !canGoForwardLocked && !blockRampUpTransition}
          />
        )}
      </div>

      {!viewOnlyInsights && (
        <div className="mt-6 flex justify-end">
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl bg-indigo-600 text-white font-medium hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {saving ? "Saving…" : "Save progress"}
          </button>
        </div>
      )}
    </Landing>
  );
}
