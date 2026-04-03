import { useState, useEffect } from "react";
import { PREPAREDNESS_OPTIONS } from "../../constants/preparedness";

export default function PreparednessDecisionPoint({
  value,
  onChange,
  userId,
  onComplete,
  disabled,
}) {
  const [selected, setSelected] = useState(value || null);
  const [confirming, setConfirming] = useState(false);

  useEffect(() => {
    if (value) setSelected(value);
  }, [value]);

  const handleSelect = (opt) => {
    if (disabled) return;
    setSelected(opt.value);
  };

  const handleContinue = async () => {
    if (!selected) return;
    setConfirming(true);
    try {
      onChange?.(selected);
      await onComplete?.(selected);
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="space-y-8 max-w-2xl">
      <div className="rounded-2xl bg-[#f8f7ff] border border-[#e6e4ff] p-8">
        <h2 className="text-2xl font-semibold text-gray-900 mb-2">
          How ready do you feel to actively contribute right now?
        </h2>
        <p className="text-gray-700 leading-relaxed mb-6">
          There are no right or wrong answers. This helps us shape your ramp-up plan.
        </p>

        <div className="space-y-4">
          {PREPAREDNESS_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt)}
              disabled={disabled}
              className={`w-full text-left rounded-xl border-2 p-5 transition-all ${
                selected === opt.value
                  ? "border-[#5d52ff] bg-[#e6e4ff]"
                  : "border-gray-200 bg-white hover:border-gray-300 hover:bg-gray-50"
              } ${disabled ? "opacity-60 cursor-not-allowed" : ""}`}
            >
              <div className="font-medium text-gray-900 mb-1">{opt.label}</div>
              <div className="text-sm text-gray-600">{opt.description}</div>
            </button>
          ))}
        </div>

        {selected && (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleContinue}
              disabled={confirming || disabled}
              className="px-6 py-3 rounded-xl bg-[#5d52ff] text-white font-medium hover:bg-[#4a3dff] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {confirming ? "Saving…" : "Continue"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
