/**
 * Analytics Dashboard Page
 * Comprehensive productivity insights, energy utilization, and performance metrics
 */

import { useEffect, useState } from 'react';
import { TrendingUp, AlertCircle, Zap, Target, Clock } from 'lucide-react';
import Layout from '../components/Layout';
import { api } from '../services/api';

interface DashboardData {
  energyUtilization: {
    high: { used: number; available: number; percentage: number };
    medium: { used: number; available: number; percentage: number };
    low: { used: number; available: number; percentage: number };
    insights: string[];
  };
  deadlinePerformance: {
    totalTasks: number;
    completedOnTime: number;
    completedLate: number;
    pending: number;
    onTimePercentage: number;
    averageBufferDays: number;
    trend: 'improving' | 'declining' | 'stable';
    insights: string[];
  };
  taskDistribution: {
    byType: Record<string, { count: number; hours: number; percentage: number }>;
    byPriority: Record<string, { count: number; hours: number; percentage: number }>;
    totalHours: number;
    insights: string[];
  };
  productivityMetrics: {
    weeklyHours: number;
    focusHoursPerWeek: number;
    meetingHoursPerWeek: number;
    focusToMeetingRatio: number;
    optimalEnergyAlignment: number;
    insights: string[];
  };
  weeklyHeatmap: {
    data: number[][];
    peakHours: string[];
    lowHours: string[];
    insights: string[];
  };
  summary: {
    totalTasks: number;
    scheduledHours: number;
    onTimeRate: number;
    energyAlignment: number;
  };
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const HOURS = Array.from({ length: 24 }, (_, i) => `${i.toString().padStart(2, '0')}:00`);

export default function Analytics() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await api.get('/analytics/dashboard');
      setData(response.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load analytics');
      console.error('Analytics error:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto p-6">
          <div className="flex items-center justify-center h-96">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
              <p className="text-gray-600">Loading analytics...</p>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="max-w-7xl mx-auto p-6">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="flex items-center gap-3 text-red-900">
              <AlertCircle size={24} />
              <div>
                <h3 className="font-bold text-lg">Error Loading Analytics</h3>
                <p className="text-sm mt-1">{error}</p>
              </div>
            </div>
          </div>
        </div>
      </Layout>
    );
  }

  if (!data) return null;

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6 space-y-8">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-gray-900">📊 Analytics Dashboard</h1>
          <p className="text-gray-600 mt-1">Productivity insights and performance metrics</p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Tasks</p>
                <p className="text-3xl font-bold text-gray-900">{data.summary.totalTasks}</p>
              </div>
              <Target className="text-blue-600" size={32} />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Scheduled Hours</p>
                <p className="text-3xl font-bold text-gray-900">{data.summary.scheduledHours.toFixed(1)}</p>
              </div>
              <Clock className="text-purple-600" size={32} />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">On-Time Rate</p>
                <p className="text-3xl font-bold text-gray-900">{data.summary.onTimeRate.toFixed(0)}%</p>
              </div>
              <TrendingUp className="text-green-600" size={32} />
            </div>
          </div>

          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Energy Alignment</p>
                <p className="text-3xl font-bold text-gray-900">{data.summary.energyAlignment.toFixed(0)}%</p>
              </div>
              <Zap className="text-yellow-600" size={32} />
            </div>
          </div>
        </div>

        {/* Energy Utilization */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            ⚡ Energy Utilization
          </h2>
          <div className="grid grid-cols-3 gap-6">
            {/* High Energy */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">High Energy</h3>
                <span className="text-2xl font-bold text-red-600">
                  {data.energyUtilization.high.percentage.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-red-600 h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(data.energyUtilization.high.percentage, 100)}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                {data.energyUtilization.high.used.toFixed(1)}h / {data.energyUtilization.high.available.toFixed(1)}h available
              </p>
            </div>

            {/* Medium Energy */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">Medium Energy</h3>
                <span className="text-2xl font-bold text-yellow-600">
                  {data.energyUtilization.medium.percentage.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-yellow-600 h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(data.energyUtilization.medium.percentage, 100)}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                {data.energyUtilization.medium.used.toFixed(1)}h / {data.energyUtilization.medium.available.toFixed(1)}h available
              </p>
            </div>

            {/* Low Energy */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-semibold text-gray-900">Low Energy</h3>
                <span className="text-2xl font-bold text-green-600">
                  {data.energyUtilization.low.percentage.toFixed(0)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-green-600 h-full rounded-full transition-all"
                  style={{
                    width: `${Math.min(data.energyUtilization.low.percentage, 100)}%`,
                  }}
                ></div>
              </div>
              <p className="text-xs text-gray-600 mt-2">
                {data.energyUtilization.low.used.toFixed(1)}h / {data.energyUtilization.low.available.toFixed(1)}h available
              </p>
            </div>
          </div>

          {/* Energy Insights */}
          {data.energyUtilization.insights.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-gray-200 pt-4">
              {data.energyUtilization.insights.map((insight, idx) => (
                <p key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-yellow-600 mt-0.5">💡</span>
                  {insight}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Deadline Performance & Productivity Metrics */}
        <div className="grid grid-cols-2 gap-6">
          {/* Deadline Performance */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              ⏳ Deadline Performance
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">On-Time Rate</span>
                  <span className="text-2xl font-bold text-green-600">
                    {data.deadlinePerformance.onTimePercentage.toFixed(0)}%
                  </span>
                </div>
                <div className="text-xs text-gray-600">
                  {data.deadlinePerformance.completedOnTime} of {data.deadlinePerformance.totalTasks - data.deadlinePerformance.pending} completed tasks
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-2">Status Breakdown</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>✅ Completed On Time</span>
                    <span className="font-semibold">{data.deadlinePerformance.completedOnTime}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>❌ Completed Late</span>
                    <span className="font-semibold">{data.deadlinePerformance.completedLate}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>⏳ Pending</span>
                    <span className="font-semibold">{data.deadlinePerformance.pending}</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-700">Trend</p>
                <p className={`text-sm font-semibold mt-1 ${
                  data.deadlinePerformance.trend === 'improving'
                    ? 'text-green-600'
                    : data.deadlinePerformance.trend === 'declining'
                      ? 'text-red-600'
                      : 'text-gray-600'
                }`}>
                  {data.deadlinePerformance.trend === 'improving' && '📈 Improving'}
                  {data.deadlinePerformance.trend === 'declining' && '📉 Declining'}
                  {data.deadlinePerformance.trend === 'stable' && '➡️ Stable'}
                </p>
                <p className="text-xs text-gray-600 mt-1">
                  Avg buffer: {data.deadlinePerformance.averageBufferDays.toFixed(1)} days
                </p>
              </div>
            </div>

            {/* Deadline Insights */}
            {data.deadlinePerformance.insights.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-gray-200 pt-4">
                {data.deadlinePerformance.insights.map((insight, idx) => (
                  <p key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-blue-600 mt-0.5">💡</span>
                    {insight}
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Productivity Metrics */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
              📈 Productivity Metrics
            </h2>
            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-700">Weekly Hours</span>
                  <span className="text-2xl font-bold text-blue-600">{data.productivityMetrics.weeklyHours.toFixed(1)}h</span>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-700 mb-2">Time Breakdown</p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>🧠 Focus Hours</span>
                    <span className="font-semibold">{data.productivityMetrics.focusHoursPerWeek.toFixed(1)}h</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>👥 Meeting Hours</span>
                    <span className="font-semibold">{data.productivityMetrics.meetingHoursPerWeek.toFixed(1)}h</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>📊 Ratio (Focus:Meeting)</span>
                    <span className="font-semibold">{data.productivityMetrics.focusToMeetingRatio.toFixed(2)}:1</span>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <p className="text-sm font-medium text-gray-700">Energy Alignment</p>
                <p className="text-2xl font-bold text-green-600 mt-1">
                  {data.productivityMetrics.optimalEnergyAlignment.toFixed(0)}%
                </p>
                <p className="text-xs text-gray-600 mt-1">Tasks scheduled during optimal energy times</p>
              </div>
            </div>

            {/* Productivity Insights */}
            {data.productivityMetrics.insights.length > 0 && (
              <div className="mt-4 space-y-2 border-t border-gray-200 pt-4">
                {data.productivityMetrics.insights.map((insight, idx) => (
                  <p key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                    <span className="text-purple-600 mt-0.5">💡</span>
                    {insight}
                  </p>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Task Distribution */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            📋 Task Distribution
          </h2>
          <div className="grid grid-cols-2 gap-8">
            {/* By Type */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">By Type</h3>
              <div className="space-y-3">
                {Object.entries(data.taskDistribution.byType).map(([type, stats]) => (
                  <div key={type}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700">
                        {type.replace(/_/g, ' ').charAt(0).toUpperCase() + type.replace(/_/g, ' ').slice(1)}
                      </span>
                      <span className="text-sm font-semibold">{stats.percentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-primary-600 h-full rounded-full"
                        style={{ width: `${Math.min(stats.percentage, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{stats.count} tasks • {stats.hours.toFixed(1)}h</p>
                  </div>
                ))}
              </div>
            </div>

            {/* By Priority */}
            <div>
              <h3 className="font-semibold text-gray-900 mb-4">By Priority</h3>
              <div className="space-y-3">
                {Object.entries(data.taskDistribution.byPriority).map(([priority, stats]) => (
                  <div key={priority}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-700 capitalize">{priority}</span>
                      <span className="text-sm font-semibold">{stats.percentage.toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-full rounded-full"
                        style={{ width: `${Math.min(stats.percentage, 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-gray-600 mt-1">{stats.count} tasks • {stats.hours.toFixed(1)}h</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Distribution Insights */}
          {data.taskDistribution.insights.length > 0 && (
            <div className="mt-6 space-y-2 border-t border-gray-200 pt-4">
              {data.taskDistribution.insights.map((insight, idx) => (
                <p key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-orange-600 mt-0.5">💡</span>
                  {insight}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Weekly Heatmap */}
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h2 className="text-xl font-bold text-gray-900 mb-6 flex items-center gap-2">
            🔥 Weekly Productivity Heatmap
          </h2>
          <div className="overflow-x-auto">
            <div className="inline-block min-w-full">
              {/* Hours Header */}
              <div className="flex gap-1 mb-1">
                <div className="w-20"></div>
                {HOURS.map(hour => (
                  <div key={hour} className="w-12 text-xs text-gray-600 text-center">
                    {hour}
                  </div>
                ))}
              </div>

              {/* Heatmap Grid */}
              {data.weeklyHeatmap.data.map((dayData, dayIdx) => (
                <div key={dayIdx} className="flex gap-1 mb-1">
                  <div className="w-20 flex items-center">
                    <p className="text-sm font-medium text-gray-700">{DAYS[dayIdx]}</p>
                  </div>
                  {dayData.map((score, hourIdx) => {
                    let bgColor = 'bg-gray-100';
                    if (score > 80) bgColor = 'bg-red-500';
                    else if (score > 60) bgColor = 'bg-orange-400';
                    else if (score > 40) bgColor = 'bg-yellow-300';
                    else if (score > 20) bgColor = 'bg-blue-300';
                    else if (score > 0) bgColor = 'bg-blue-100';

                    return (
                      <div
                        key={`${dayIdx}-${hourIdx}`}
                        className={`w-12 h-8 rounded ${bgColor} cursor-pointer hover:opacity-80 transition-opacity`}
                        title={`${DAYS[dayIdx]} ${HOURS[hourIdx]}: ${score}% productive`}
                      ></div>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>

          {/* Legend and Peak Hours */}
          <div className="mt-6 grid grid-cols-3 gap-4 border-t border-gray-200 pt-4">
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Legend</p>
              <div className="space-y-1 text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span>Peak (80%+)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-orange-400 rounded"></div>
                  <span>High (60-80%)</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-300 rounded"></div>
                  <span>Medium (40-60%)</span>
                </div>
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">🟢 Peak Hours</p>
              <div className="text-sm text-gray-600">
                {data.weeklyHeatmap.peakHours.length > 0
                  ? data.weeklyHeatmap.peakHours.join(', ')
                  : 'No peak hours yet'}
              </div>
            </div>

            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">⚪ Low Hours</p>
              <div className="text-sm text-gray-600">
                {data.weeklyHeatmap.lowHours.length > 0
                  ? data.weeklyHeatmap.lowHours.join(', ')
                  : 'No low hours yet'}
              </div>
            </div>
          </div>

          {/* Heatmap Insights */}
          {data.weeklyHeatmap.insights.length > 0 && (
            <div className="mt-4 space-y-2 border-t border-gray-200 pt-4">
              {data.weeklyHeatmap.insights.map((insight, idx) => (
                <p key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                  <span className="text-red-600 mt-0.5">🔥</span>
                  {insight}
                </p>
              ))}
            </div>
          )}
        </div>

        {/* Refresh Button */}
        <div className="flex justify-center">
          <button
            onClick={loadAnalytics}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
          >
            🔄 Refresh Analytics
          </button>
        </div>
      </div>
    </Layout>
  );
}
