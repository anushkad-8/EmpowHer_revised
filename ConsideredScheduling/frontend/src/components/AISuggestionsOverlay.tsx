/**
 * AI Suggestions Overlay Component
 * Displays AI optimization suggestions with accept/reject options
 */

import { X, Check, Edit2, XCircle, AlertCircle } from 'lucide-react';
import { AISuggestion } from '../../../shared/types';
import { useState } from 'react';

interface AISuggestionsOverlayProps {
  suggestion: AISuggestion;
  onApply: () => void;
  onReject: () => void;
  onEdit: () => void;
  loading?: boolean;
}

export default function AISuggestionsOverlay({
  suggestion,
  onApply,
  onReject,
  onEdit,
  loading = false,
}: AISuggestionsOverlayProps) {
  const [applying, setApplying] = useState(false);

  const handleApply = async () => {
    setApplying(true);
    try {
      await onApply();
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-3xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-start">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">
              AI Optimization Suggestion
            </h2>
            <p className="text-sm text-gray-600 mt-1">
              Privacy-preserving schedule optimization
            </p>
          </div>
          <button
            onClick={onReject}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        <div className="p-6 space-y-6">
          {/* Reasoning Section */}
          <div>
            <div className="bg-gradient-to-r from-primary-50 to-blue-50 border border-primary-200 rounded-lg p-4">
              <div className="flex gap-3">
                <AlertCircle className="text-primary-600 flex-shrink-0 mt-0.5" size={20} />
                <div>
                  <h3 className="font-semibold text-primary-900 mb-1">
                    Optimization Reasoning
                  </h3>
                  <p className="text-primary-800 text-sm leading-relaxed">
                    {suggestion.reasoning}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Changes Summary */}
          <div>
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
              <span>Proposed Schedule Changes</span>
              <span className="bg-primary-100 text-primary-800 text-xs font-semibold px-2 py-1 rounded">
                {suggestion.changes.length}
              </span>
            </h3>

            <div className="space-y-2 max-h-96 overflow-y-auto">
              {suggestion.changes.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p>No schedule changes suggested at this time.</p>
                </div>
              ) : (
                suggestion.changes.map((change, idx) => (
                  <div
                    key={idx}
                    className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-sm transition-shadow"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                            {change.action === 'defer'
                              ? '⏸️ Defer'
                              : '✏️ ' + change.action.charAt(0).toUpperCase() + change.action.slice(1)}
                          </span>
                          {change.taskId && (
                            <span className="text-xs text-gray-500 bg-gray-50 px-2 py-1 rounded">
                              ID: {change.taskId.substring(0, 8)}...
                            </span>
                          )}
                        </div>

                        <p className="text-gray-700 text-sm leading-relaxed">
                          {change.reason}
                        </p>

                        {change.oldTime && change.newTime && (
                          <div className="mt-3 p-3 bg-gray-50 rounded text-sm">
                            <div className="flex items-center gap-2 text-gray-600">
                              <span>
                                {new Date(change.oldTime).toLocaleString(
                                  'en-US',
                                  {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )}
                              </span>
                              <span className="text-primary-600 font-semibold">
                                →
                              </span>
                              <span className="font-semibold text-gray-900">
                                {new Date(change.newTime).toLocaleString(
                                  'en-US',
                                  {
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                  }
                                )}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Confidence Score */}
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold text-gray-700">
                Optimization Confidence
              </span>
              <span className="text-sm font-bold text-primary-600">
                {(suggestion.confidence * 100).toFixed(0)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-gradient-to-r from-primary-500 to-primary-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${suggestion.confidence * 100}%` }}
              />
            </div>
            <p className="text-xs text-gray-600 mt-2">
              {suggestion.confidence > 0.8
                ? 'High confidence in this optimization'
                : suggestion.confidence > 0.6
                ? 'Moderate confidence - you may want to review'
                : 'Low confidence - consider your preferences'}
            </p>
          </div>

          {/* Privacy Notice */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 text-xs text-blue-800">
            <p>
              🔒 <strong>Privacy:</strong> This optimization uses only your energy preferences and constraints. No personal details are shared with team members.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t border-gray-200">
            <button
              onClick={handleApply}
              disabled={applying || loading}
              className="flex-1 bg-primary-600 hover:bg-primary-700 disabled:bg-gray-400 text-white font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              {applying ? (
                <>
                  <div className="animate-spin">⏳</div>
                  Applying...
                </>
              ) : (
                <>
                  <Check size={20} />
                  Accept & Apply
                </>
              )}
            </button>

            <button
              onClick={onEdit}
              disabled={applying || loading}
              className="flex-1 bg-gray-200 hover:bg-gray-300 disabled:bg-gray-100 text-gray-800 font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
            >
              <Edit2 size={20} />
              Review & Edit
            </button>

            <button
              onClick={onReject}
              disabled={applying || loading}
              className="flex-1 bg-red-50 hover:bg-red-100 disabled:bg-gray-100 text-red-700 font-semibold py-3 px-4 rounded-lg transition-colors flex items-center justify-center gap-2 border border-red-200"
            >
              <XCircle size={20} />
              Reject
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
