import { useState } from "react";
import HandoverTimeline from "./HandoverTimeline";
import KnowledgeTransferChecklist from "./KnowledgeTransferChecklist";
import DocumentationSuggestions from "./DocumentationSuggestions";
import ContinuityNotes from "./ContinuityNotes";

export default function RampDownPlan({ planData }) {
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <div className="mb-12">
      <div className="bg-primary-50 rounded-xl p-6 mb-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-3">
          Pre-Leave Ramp-Down Plan
        </h2>
        <p className="text-gray-700 leading-relaxed mb-2">
          This section helps you transition your responsibilities smoothly before your leave.
          Everything here is optional and can be adjusted to fit what feels right for you.
        </p>
        <p className="text-sm text-gray-600">
          There are no deadlines. No pressure. Just gentle guidance for continuity.
        </p>
      </div>

      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full text-left mb-4 p-4 bg-white rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
      >
        <div className="flex justify-between items-center">
          <span className="font-medium text-gray-800">
            {isExpanded ? "Hide" : "Show"} ramp-down planning
          </span>
          <span className="text-gray-500">{isExpanded ? "−" : "+"}</span>
        </div>
      </button>

      {isExpanded && (
        <div className="space-y-6">
          <HandoverTimeline timeline={planData.handoverTimeline} />
          <KnowledgeTransferChecklist checklist={planData.knowledgeTransfer} />
          <DocumentationSuggestions suggestions={planData.documentationSuggestions} />
          <ContinuityNotes notes={planData.continuityNotes} />
        </div>
      )}
    </div>
  );
}
