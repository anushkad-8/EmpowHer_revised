import { useState } from "react";
import EmpathyBanner from "../components/rampup/EmpathyBanner";
import ReadinessCheck from "../components/rampup/ReadinessCheck";
import RampDownPlan from "../components/rampup/RampDownPlan";
import TeamOverview from "../components/rampup/TeamOverview";
import ProjectBriefing from "../components/rampup/ProjectBriefing";
import WeekPlan from "../components/rampup/WeekPlan";
import StarterTasks from "../components/rampup/StarterTasks";
import SkillRefresh from "../components/rampup/SkillRefresh";
import ConfidenceMilestones from "../components/rampup/ConfidenceMilestones";
import ReadinessAlignment from "../components/rampup/ReadinessAlignment";
import { useRampUpPlan } from "../hooks/useRampUpPlan";

export default function RampUpPlan() {
  // Use hook to manage plan state (mock data by default)
  const {
    plan,
    loading,
    error,
    feeling,
    setFeeling,
    savePlan
  } = useRampUpPlan("demo-user", false); // Set to true to use API

  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState(null);

  const handleSave = async () => {
    setSaving(true);
    setSaveMessage(null);
    
    const result = await savePlan();
    
    if (result.success) {
      setSaveMessage("Plan saved successfully! You can come back anytime to make changes.");
    } else {
      setSaveMessage("There was an issue saving. Don't worry - your changes are still here.");
    }
    
    setSaving(false);
    
    // Clear message after 5 seconds
    setTimeout(() => setSaveMessage(null), 5000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-600 mb-2">Loading your plan...</div>
          <div className="text-sm text-gray-500">This will just take a moment</div>
        </div>
      </div>
    );
  }

  if (error && !plan) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center max-w-md">
          <div className="text-red-600 mb-2">Something went wrong</div>
          <div className="text-sm text-gray-600">{error}</div>
        </div>
      </div>
    );
  }

  if (!plan) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Main Title */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI-Guided Career Ramp-Up & Return Plans
          </h1>
          <p className="text-gray-600">
            A supportive space to help you transition smoothly, at your own pace
          </p>
        </div>

        {/* Empathy-First Introduction */}
        <EmpathyBanner />

        {/* Optional: How are you feeling? */}
        <ReadinessCheck feeling={feeling} onFeelingChange={setFeeling} />

        {/* Pre-Leave Ramp-Down Plan (Optional) */}
        {plan.preLeavePlan && (
          <RampDownPlan planData={plan.preLeavePlan} />
        )}

        {/* Post-Return Ramp-Up Plan (Core) */}
        <div className="mb-12">
          <div className="bg-primary-50 rounded-xl p-6 mb-6">
            <h2 className="text-2xl font-semibold text-gray-800 mb-3">
              Post-Return Ramp-Up Plan
            </h2>
            <p className="text-gray-700 leading-relaxed mb-2">
              This section helps make your re-entry into work emotionally safe, structured, and confidence-building.
            </p>
            <p className="text-sm text-gray-600">
              Everything here is designed to support you. No pressure, no deadlines, no judgment.
            </p>
          </div>

          {/* Team Overview */}
          {plan.postReturnPlan?.teamOverview && (
            <TeamOverview teamData={plan.postReturnPlan.teamOverview} />
          )}

          {/* Project Briefing */}
          {plan.postReturnPlan?.projectBriefing && (
            <ProjectBriefing briefingData={plan.postReturnPlan.projectBriefing} />
          )}

          {/* Week-wise Ramp-Up Journey */}
          {plan.postReturnPlan?.weeks && (
            <WeekPlan weeks={plan.postReturnPlan.weeks} />
          )}

          {/* Low-Risk Starter Tasks */}
          {plan.postReturnPlan?.starterTasks && (
            <StarterTasks tasks={plan.postReturnPlan.starterTasks} />
          )}

          {/* Optional Skill Refresh */}
          {plan.postReturnPlan?.skillRefresh && (
            <SkillRefresh skills={plan.postReturnPlan.skillRefresh} />
          )}

          {/* Confidence-Building Milestones */}
          {plan.postReturnPlan?.confidenceMilestones && (
            <ConfidenceMilestones milestones={plan.postReturnPlan.confidenceMilestones} />
          )}
        </div>

        {/* Readiness & Expectation Alignment */}
        {plan.readinessData && (
          <ReadinessAlignment readinessData={plan.readinessData} />
        )}

        {/* Save/Confirmation Section */}
        <div className="bg-white rounded-lg p-6 border border-gray-200 mb-8">
          <h3 className="text-lg font-medium text-gray-800 mb-2">
            Ready to save your plan?
          </h3>
          <p className="text-sm text-gray-600 mb-4">
            You can save your plan anytime, or come back later to make changes. Nothing is set in stone.
          </p>
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {saving ? "Saving..." : "Save Plan (Optional)"}
          </button>
          {saveMessage && (
            <p className={`mt-3 text-sm ${saveMessage.includes("successfully") ? "text-green-600" : "text-gray-600"}`}>
              {saveMessage}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
