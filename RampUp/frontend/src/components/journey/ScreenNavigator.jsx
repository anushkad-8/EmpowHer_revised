import { PHASE_SCREENS } from "../../constants/phases";

export default function ScreenNavigator({
  phase,
  currentScreen,
  onNavigate,
  totalScreens,
  canGoBack = true,
  canGoForward = true
}) {
  const screenNames = PHASE_SCREENS[phase] || [];
  const currentScreenName = screenNames[currentScreen] || "unknown";

  return (
    <div className="bg-white border-t border-gray-200 px-6 py-4 flex items-center justify-between">
      {/* Screen indicator */}
      <div className="flex items-center gap-4">
        <div className="text-sm text-gray-600">
          <span className="font-medium text-gray-900">
            {currentScreen + 1}
          </span>
          {" / "}
          <span>{totalScreens}</span>
        </div>
        <div className="text-xs text-gray-500 capitalize">
          {currentScreenName.replace(/-/g, " ")}
        </div>
      </div>

      {/* Navigation buttons */}
      <div className="flex items-center gap-3">
        <button
          onClick={() => onNavigate(currentScreen - 1)}
          disabled={!canGoBack || currentScreen === 0}
          className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          ← Back
        </button>
        <button
          onClick={() => onNavigate(currentScreen + 1)}
          disabled={!canGoForward || currentScreen >= totalScreens - 1}
          className="px-4 py-2 text-sm font-medium text-white bg-primary-600 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
        >
          Continue →
        </button>
      </div>
    </div>
  );
}
