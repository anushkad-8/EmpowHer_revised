import { PHASES, PHASE_SCREENS } from "../../constants/phases";
import EmpathyBanner from "../rampup/EmpathyBanner";
import ReadinessCheck from "../rampup/ReadinessCheck";
import RampDownPlan from "../rampup/RampDownPlan";
import TeamOverview from "../rampup/TeamOverview";
import ProjectBriefing from "../rampup/ProjectBriefing";
import WeekPlan from "../rampup/WeekPlan";
import AdaptiveWeekPlan from "../rampup/AdaptiveWeekPlan";
import StarterTasks from "../rampup/StarterTasks";
import AdaptiveStarterTasks from "../rampup/AdaptiveStarterTasks";
import SkillRefresh from "../rampup/SkillRefresh";
import ConfidenceMilestones from "../rampup/ConfidenceMilestones";
import ReadinessAlignment from "../rampup/ReadinessAlignment";
import HandoverTimeline from "../rampup/HandoverTimeline";
import KnowledgeTransferChecklist from "../rampup/KnowledgeTransferChecklist";
import DocumentationSuggestions from "../rampup/DocumentationSuggestions";
import ContinuityNotes from "../rampup/ContinuityNotes";
import LeaveDurationCalendar from "../rampup/LeaveDurationCalendar";
import WhileYouWereAway from "../rampup/WhileYouWereAway";
import OnLeaveUpdates from "../rampup/OnLeaveUpdates";
import PreparednessDecisionPoint from "../rampup/PreparednessDecisionPoint";

export default function PhaseScreen({
  phase,
  screenIndex,
  planData,
  onFeelingChange,
  feeling,
  onNext,
  onBack,
  userId,
  employeeUserId,
  employeeName,
  canPostUpdates,
  viewOnlyInsights,
  isEmployee,
  aiExplanations = [],
  leaveDuration,
  onLeaveDurationChange,
  preparednessChoice,
  onPreparednessComplete,
}) {
  const screens = PHASE_SCREENS[phase] || [];
  const currentScreen = screens[screenIndex];

  // Render screen based on phase and screen name
  const renderScreen = () => {
    switch (currentScreen) {
      // PRE_LEAVE screens
      case "welcome":
        return (
          <div className="space-y-6">
            <div className="bg-primary-50 rounded-xl p-8 text-center">
              <h2 className="text-3xl font-semibold text-gray-900 mb-4">
                Preparing for Your Leave
              </h2>
              <p className="text-lg text-gray-700 max-w-2xl mx-auto">
                Let's create a smooth transition plan together. This is about continuity, not pressure.
              </p>
            </div>
          </div>
        );

      case "leave-duration":
        return (
          <LeaveDurationCalendar
            value={leaveDuration}
            onChange={onLeaveDurationChange}
          />
        );

      case "handover-timeline":
        return planData?.preLeavePlan?.handoverTimeline ? (
          <HandoverTimeline timeline={planData.preLeavePlan.handoverTimeline} />
        ) : null;

      case "knowledge-transfer":
        return planData?.preLeavePlan?.knowledgeTransfer ? (
          <KnowledgeTransferChecklist checklist={planData.preLeavePlan.knowledgeTransfer} />
        ) : null;

      case "documentation":
        return planData?.preLeavePlan?.documentationSuggestions ? (
          <DocumentationSuggestions suggestions={planData.preLeavePlan.documentationSuggestions} />
        ) : null;

      case "continuity-notes":
        return planData?.preLeavePlan?.continuityNotes ? (
          <ContinuityNotes notes={planData.preLeavePlan.continuityNotes} />
        ) : null;

      // RETURN screens
      case "welcome-back":
        return <EmpathyBanner />;

      case "feeling-check":
        return (
          <ReadinessCheck
            feeling={feeling}
            onFeelingChange={onFeelingChange}
            userId={employeeUserId || userId}
          />
        );

      case "team-overview":
        return planData?.postReturnPlan?.teamOverview ? (
          <TeamOverview teamData={planData.postReturnPlan.teamOverview} />
        ) : null;

      case "while-you-were-away":
        return (
          <WhileYouWereAway
            userId={employeeUserId || userId}
            employeeName={employeeName}
          />
        );

      case "project-briefing":
        return planData?.postReturnPlan?.projectBriefing ? (
          <ProjectBriefing briefingData={planData.postReturnPlan.projectBriefing} />
        ) : null;

      case "preparedness-decision":
        if (!isEmployee) {
          return (
            <div className="rounded-2xl bg-[#f8f7ff] border border-[#e6e4ff] p-8 text-center">
              <p className="text-gray-700">Only the returning employee can access this section.</p>
            </div>
          );
        }
        return (
          <PreparednessDecisionPoint
            value={preparednessChoice}
            onChange={() => {}}
            userId={employeeUserId || userId}
            onComplete={onPreparednessComplete}
            disabled={!!preparednessChoice}
          />
        );

      case "readiness-alignment":
        return (
          <ReadinessAlignment
            readinessData={planData?.readinessData}
            userId={employeeUserId || userId}
          />
        );

      // RAMP_UP screens
      case "ramp-up-plan":
        return planData?.postReturnPlan?.weeks ? (
          <AdaptiveWeekPlan 
            weeks={planData.postReturnPlan.weeks} 
            userId={employeeUserId || userId}
            explanations={aiExplanations.filter(e => e.context === "weeks" || e.context === "plan_adaptation")}
          />
        ) : null;

      case "starter-tasks":
        return planData?.postReturnPlan?.starterTasks ? (
          <AdaptiveStarterTasks 
            tasks={planData.postReturnPlan.starterTasks} 
            userId={employeeUserId || userId}
            explanations={aiExplanations.filter(e => e.context === "starter_tasks")}
          />
        ) : null;

      case "skill-refresh":
        return planData?.postReturnPlan?.skillRefresh ? (
          <SkillRefresh skills={planData.postReturnPlan.skillRefresh} />
        ) : null;

      case "milestones":
        return planData?.postReturnPlan?.confidenceMilestones ? (
          <ConfidenceMilestones milestones={planData.postReturnPlan.confidenceMilestones} />
        ) : null;

      // ON_LEAVE screens
      case "leave-status":
        return (
          <div className="rounded-2xl bg-[#f8f7ff] border border-[#e6e4ff] p-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              You're on Leave
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              Take your time. We'll be here when you're ready to return.
            </p>
          </div>
        );

      case "on-leave-updates":
        return (
          <OnLeaveUpdates
            userId={employeeUserId || userId}
            authorName={employeeName}
            readOnly={viewOnlyInsights}
          />
        );

      // STABILIZED screen
      case "stabilized-view":
        return (
          <div className="bg-primary-50 rounded-xl p-8 text-center">
            <h2 className="text-2xl font-semibold text-gray-900 mb-4">
              You've Found Your Rhythm
            </h2>
            <p className="text-lg text-gray-700 max-w-2xl mx-auto">
              You're doing great. We're here if you need any support.
            </p>
          </div>
        );

      default:
        return (
          <div className="text-center py-12">
            <p className="text-gray-600">Screen not found: {currentScreen}</p>
          </div>
        );
    }
  };

  return (
    <div className="min-h-[60vh]">
      {renderScreen()}
    </div>
  );
}
