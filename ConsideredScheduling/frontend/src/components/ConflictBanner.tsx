/**
 * ConflictBanner Component
 * Displays task scheduling conflicts with severity levels and suggestions
 */

import { AlertCircle, AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

export interface Conflict {
  id: string;
  type: 'overlap' | 'near-miss' | 'constraint-violation' | 'energy-mismatch' | 'dependency-violation' | 'deadline-risk';
  severity: 'critical' | 'high' | 'medium' | 'low';
  taskId: string;
  taskTitle: string;
  description: string;
  suggestion?: string;
  affectedTasks?: string[]; // Other task IDs involved in conflict
  autoResolvable?: boolean;
}

interface ConflictBannerProps {
  conflicts: Conflict[];
  onResolve?: (conflictId: string) => void;
  onDismiss?: () => void;
  compact?: boolean;
}

export default function ConflictBanner({
  conflicts,
  onResolve,
  onDismiss,
  compact = false,
}: ConflictBannerProps) {
  if (!conflicts || conflicts.length === 0) {
    return null;
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-50 border-red-300 text-red-900';
      case 'high':
        return 'bg-orange-50 border-orange-300 text-orange-900';
      case 'medium':
        return 'bg-yellow-50 border-yellow-300 text-yellow-900';
      case 'low':
        return 'bg-blue-50 border-blue-300 text-blue-900';
      default:
        return 'bg-gray-50 border-gray-300 text-gray-900';
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <AlertCircle className="text-red-600" size={20} />;
      case 'high':
        return <AlertTriangle className="text-orange-600" size={20} />;
      case 'medium':
        return <AlertTriangle className="text-yellow-600" size={20} />;
      case 'low':
        return <Info className="text-blue-600" size={20} />;
      default:
        return <Info className="text-gray-600" size={20} />;
    }
  };

  const getTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      'overlap': '⏰ Time Overlap',
      'near-miss': '🔗 Too Close',
      'constraint-violation': '🚫 Blocked Time',
      'energy-mismatch': '⚡ Energy Mismatch',
      'dependency-violation': '📋 Dependency Issue',
      'deadline-risk': '⏳ Deadline Risk',
    };
    return labels[type] || type;
  };

  const criticalCount = conflicts.filter(c => c.severity === 'critical').length;
  const autoResolvableCount = conflicts.filter(c => c.autoResolvable).length;

  const sortedConflicts = [...conflicts].sort((a, b) => {
    const severityOrder: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };
    return severityOrder[a.severity] - severityOrder[b.severity];
  });

  if (compact) {
    return (
      <div className={`border-l-4 p-4 mb-4 rounded-r-lg ${getSeverityColor(sortedConflicts[0]?.severity || 'low')}`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            {getSeverityIcon(sortedConflicts[0]?.severity || 'low')}
            <div className="flex-1">
              <h3 className="font-semibold">
                {criticalCount} Critical Issue{criticalCount !== 1 ? 's' : ''} • {conflicts.length} Total Conflict{conflicts.length !== 1 ? 's' : ''}
              </h3>
              <p className="text-sm opacity-90 mt-1">{sortedConflicts[0]?.description}</p>
              {autoResolvableCount > 0 && (
                <p className="text-sm opacity-75 mt-2">
                  💡 {autoResolvableCount} can be auto-resolved
                </p>
              )}
            </div>
          </div>
          {onDismiss && (
            <button
              onClick={onDismiss}
              className="text-gray-500 hover:text-gray-700 text-xl"
            >
              ×
            </button>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3 mb-6">
      {/* Summary Bar */}
      {conflicts.length > 0 && (
        <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <AlertCircle className="text-red-600" size={24} />
              <div>
                <h3 className="font-bold text-red-900">
                  ⚠️ {conflicts.length} Scheduling Conflict{conflicts.length !== 1 ? 's' : ''} Detected
                </h3>
                <p className="text-sm text-red-800">
                  {criticalCount > 0 && `${criticalCount} critical • `}
                  {autoResolvableCount > 0 && `${autoResolvableCount} can be auto-resolved`}
                </p>
              </div>
            </div>
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="text-red-600 hover:text-red-800 text-2xl"
              >
                ×
              </button>
            )}
          </div>
        </div>
      )}

      {/* Individual Conflicts */}
      {sortedConflicts.map(conflict => (
        <div
          key={conflict.id}
          className={`border border-l-4 p-4 rounded-lg ${getSeverityColor(conflict.severity)}`}
        >
          <div className="flex items-start gap-3">
            {getSeverityIcon(conflict.severity)}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-semibold flex items-center gap-2">
                    {getTypeLabel(conflict.type)}
                    <span className="text-xs font-bold uppercase px-2 py-1 rounded bg-white bg-opacity-40">
                      {conflict.severity}
                    </span>
                  </h4>
                  <p className="text-sm font-medium mt-1">{conflict.taskTitle}</p>
                  <p className="text-sm opacity-90 mt-1">{conflict.description}</p>
                  {conflict.suggestion && (
                    <div className="mt-2 p-2 bg-white bg-opacity-40 rounded text-sm">
                      <strong>💡 Suggestion:</strong> {conflict.suggestion}
                    </div>
                  )}
                  {conflict.affectedTasks && conflict.affectedTasks.length > 0 && (
                    <p className="text-xs opacity-75 mt-2">
                      Affects: {conflict.affectedTasks.join(', ')}
                    </p>
                  )}
                </div>
                {conflict.autoResolvable && onResolve && (
                  <button
                    onClick={() => onResolve(conflict.id)}
                    className="ml-4 px-3 py-1 bg-white bg-opacity-70 hover:bg-opacity-100 text-sm font-medium rounded transition-all whitespace-nowrap"
                  >
                    Auto-Resolve
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      ))}

      {/* Success State */}
      {autoResolvableCount === conflicts.length && (
        <div className="bg-green-50 border border-green-300 rounded-lg p-4 flex items-center gap-3">
          <CheckCircle2 className="text-green-600" size={20} />
          <div>
            <h4 className="font-semibold text-green-900">All conflicts can be auto-resolved</h4>
            <p className="text-sm text-green-800">Click "Auto-Resolve" on each conflict to apply fixes automatically</p>
          </div>
        </div>
      )}
    </div>
  );
}
