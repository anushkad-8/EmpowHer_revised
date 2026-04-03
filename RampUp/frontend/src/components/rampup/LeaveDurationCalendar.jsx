import { useState } from "react";

export default function LeaveDurationCalendar({ value, onChange }) {
  const [start, setStart] = useState(value?.start || "");
  const [end, setEnd] = useState(value?.end || "");
  const [showPrompts, setShowPrompts] = useState(false);

  const emit = (s, e) => {
    setStart(s);
    setEnd(e);
    onChange?.({ start: s || null, end: e || null });
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl bg-[#f8f7ff] border border-[#e6e4ff] p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Leave duration
        </h3>
        <p className="text-sm text-gray-600 mb-4">
          Optional. This helps us tailor your pre-leave schedule and handover suggestions. You can change this anytime.
        </p>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Start (optional)</label>
            <input
              type="date"
              value={start}
              onChange={(e) => emit(e.target.value, end)}
              className="w-full rounded-xl border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">End (optional)</label>
            <input
              type="date"
              value={end}
              onChange={(e) => emit(start, e.target.value)}
              className="w-full rounded-xl border border-gray-300 px-4 py-2 text-sm focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
      </div>

      <button
        type="button"
        onClick={() => setShowPrompts((p) => !p)}
        className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
      >
        {showPrompts ? "Hide" : "Show"} gentle prompts for preparation
      </button>

      {showPrompts && (
        <div className="rounded-2xl bg-white border border-gray-200 p-6 space-y-4 animate-fade-in">
          <p className="text-sm text-gray-600">
            Consider these when you're ready. All optional.
          </p>
          <ul className="space-y-2 text-sm text-gray-700">
            <li>• <strong>Knowledge transfer:</strong> What would help your team continue without you?</li>
            <li>• <strong>Manager alignment:</strong> A quick conversation about handover and return timing.</li>
            <li>• <strong>Documentation:</strong> Brief notes on current work, if that feels useful.</li>
          </ul>
          <p className="text-xs text-gray-500 italic">
            You can change this anytime.
          </p>
        </div>
      )}
    </div>
  );
}
