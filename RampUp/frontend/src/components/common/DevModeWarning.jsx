import { useState, useEffect } from "react";
import { getAiStatus } from "../../services/aiService";

export default function DevModeWarning() {
  const [status, setStatus] = useState(null);

  useEffect(() => {
    getAiStatus().then(setStatus);
  }, []);

  if (!status || status.aiAvailable) return null;

  return (
    <div
      className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 mb-6"
      role="alert"
    >
      <p className="text-sm font-medium text-amber-900">
        Dev mode: AI API key is not configured.
      </p>
      <p className="text-sm text-amber-800 mt-1">
        Summarization and plan generation use deterministic fallbacks. Set OPENAI_API_KEY or GEMINI_API_KEY to enable AI.
      </p>
    </div>
  );
}
