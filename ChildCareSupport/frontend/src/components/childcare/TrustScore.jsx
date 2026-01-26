import { Shield, CheckCircle, AlertCircle } from 'lucide-react';

const TrustScore = ({ score, compact = false }) => {
  const getScoreColor = (score) => {
    if (score >= 85) return 'text-green-600 bg-green-100';
    if (score >= 70) return 'text-blue-600 bg-blue-100';
    if (score >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getScoreLabel = (score) => {
    if (score >= 85) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Fair';
    return 'Poor';
  };

  const getScoreIcon = (score) => {
    if (score >= 70) return CheckCircle;
    return AlertCircle;
  };

  const ScoreIcon = getScoreIcon(score);

  if (compact) {
    return (
      <div className="flex items-center space-x-2">
        <Shield className="h-5 w-5 text-primary-600" />
        <div className="flex-1">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-gray-700">Trust Score</span>
            <span className={`text-sm font-bold ${getScoreColor(score)}`}>
              {score}/100
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all ${getScoreColor(score)}`}
              style={{ width: `${score}%` }}
            ></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center space-x-2">
          <Shield className="h-6 w-6 text-primary-600" />
          <span>Trust Score</span>
        </h3>
        <div className={`flex items-center space-x-2 px-3 py-1 rounded-full ${getScoreColor(score)}`}>
          <ScoreIcon className="h-5 w-5" />
          <span className="font-bold">{getScoreLabel(score)}</span>
        </div>
      </div>

      <div className="mb-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-2xl font-bold text-gray-900">{score}</span>
          <span className="text-sm text-gray-600">out of 100</span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all ${getScoreColor(score)}`}
            style={{ width: `${score}%` }}
          ></div>
        </div>
      </div>

      <p className="text-sm text-gray-600">
        This score is calculated based on verification status, experience, reviews, and certifications.
      </p>
    </div>
  );
};

export default TrustScore;