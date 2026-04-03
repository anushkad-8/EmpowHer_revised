import { useState, useEffect } from "react";
import { PHASES } from "../../constants/phases";

const MESSAGES = {
  [PHASES.PRE_LEAVE]: [
    "Welcome. Let's take this one step at a time.",
    "Preparing for your leave is about continuity, not pressure. You can change or skip anything.",
  ],
  [PHASES.ON_LEAVE]: [
    "You're on leave. We'll be here when you're ready.",
    "There's no rush. Take the time you need.",
  ],
  [PHASES.RETURN]: [
    "Welcome back. Let's take this one step at a time.",
    "You don't need to be ready yet. This space is here whenever you are.",
    "There are no right or wrong answers. Just what feels right for you.",
  ],
  [PHASES.RAMP_UP]: [
    "You're easing back in. That's enough.",
    "Let's find your rhythm again—not catch up fast.",
    "You can pause, revisit, or adjust anything anytime.",
  ],
  [PHASES.STABILIZED]: [
    "You've found your rhythm. We're here if you need support.",
  ],
};

const DEFAULT_MESSAGES = [
  "You're not alone in this. We're here to support you.",
  "You can change or skip any step. Nothing is set in stone.",
];

function getMessage(phase, index) {
  const list = MESSAGES[phase] || DEFAULT_MESSAGES;
  return list[Math.min(index, list.length - 1)] || DEFAULT_MESSAGES[0];
}

export default function EmpatheticGuide({ phase, currentScreen, onDismiss }) {
  const [visible, setVisible] = useState(false);
  const [messageIndex, setMessageIndex] = useState(0);
  const [key, setKey] = useState(() => `${phase}-${currentScreen}-0`);

  useEffect(() => {
    const k = `${phase}-${currentScreen}`;
    setKey(k);
    setMessageIndex(0);
    setVisible(true);
  }, [phase, currentScreen]);

  const message = getMessage(phase, messageIndex);
  const hasNext = (MESSAGES[phase] || DEFAULT_MESSAGES).length > messageIndex + 1;

  const handleGotIt = () => {
    if (hasNext) {
      setMessageIndex((i) => i + 1);
    } else {
      setVisible(false);
      onDismiss?.();
    }
  };

  if (!visible) return null;

  return (
    <div
      className="rounded-2xl border border-[#e6e4ff] bg-[#f8f7ff] p-5 mb-6 animate-fade-in"
      role="region"
      aria-label="Supportive message"
    >
      <div className="flex items-start gap-4">
        <div className="flex-shrink-0 w-10 h-10 rounded-full bg-[#e6e4ff] flex items-center justify-center">
          <span className="text-[#5d52ff] text-lg" aria-hidden>·</span>
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-gray-800 leading-relaxed mb-4">{message}</p>
          <button
            type="button"
            onClick={handleGotIt}
            className="px-4 py-2 rounded-xl bg-[#5d52ff] text-white text-sm font-medium hover:bg-[#4a3dff] transition-colors"
          >
            {hasNext ? "Continue" : "Got it"}
          </button>
        </div>
      </div>
    </div>
  );
}
