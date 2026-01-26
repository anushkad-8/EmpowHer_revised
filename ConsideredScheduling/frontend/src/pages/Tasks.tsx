/**
 * Tasks Page
 * Complete task management interface
 * - Create new tasks with full details
 * - View all tasks with filtering and sorting
 * - Edit and delete tasks
 * - Color-coded by priority and type
 */

import { useEffect, useState } from 'react';
import {
  Plus,
  Trash2,
  Edit2,
  Filter,
  AlertCircle,
  CheckCircle2,
  Clock,
  Target,
} from 'lucide-react';
import Layout from '../components/Layout';
import { api } from '../services/api';
import { Task } from '../../../shared/types';

type TaskFormData = {
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  type: 'deep_work' | 'meeting' | 'async' | 'admin' | 'creative';
  estimatedDuration: number;
  deadline: string;
  isFlexible: boolean;
  isFixedTime: boolean; // For tasks with fixed timing (family function, fixed meeting time, etc.)
  fixedStartTime?: string; // HH:MM format for fixed-time tasks
  fixedEndTime?: string; // HH:MM format for fixed-time tasks
  dependencies: Array<{ taskId: string; type: 'finish-to-start' | 'start-to-start' | 'finish-to-finish' | 'start-to-finish' }>;
  recurrence?: {
    pattern: 'daily' | 'weekly' | 'biweekly' | 'monthly';
    interval: number;
    daysOfWeek?: number[];
    endDate?: string;
    maxOccurrences?: number;
  };
};

const INITIAL_FORM: TaskFormData = {
  title: '',
  description: '',
  priority: 'medium',
  type: 'async',
  estimatedDuration: 1,
  deadline: '',
  isFlexible: true,
  isFixedTime: false,
  dependencies: [],
  recurrence: undefined,
};

export default function Tasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<TaskFormData>(INITIAL_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [filterType, setFilterType] = useState<string>('all');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    loadTasks();
  }, []);

  const loadTasks = async () => {
    try {
      setLoading(true);
      const response = await api.get('/tasks');
      setTasks(response.data.tasks || []);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setError(null);

      if (!formData.title.trim()) {
        setError('Task title is required');
        return;
      }

      if (editingId) {
        // Update task
        await api.patch(`/tasks/${editingId}`, formData);
        setSuccess('Task updated successfully');
      } else {
        // Create new task
        await api.post('/tasks', formData);
        setSuccess('Task created successfully');
      }

      setFormData(INITIAL_FORM);
      setEditingId(null);
      setShowForm(false);
      loadTasks();

      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to save task');
    }
  };

  const handleEdit = (task: Task) => {
    // Convert deadline to string format for input field
    let deadlineStr = '';
    if (task.deadline) {
      const deadlineDate = task.deadline instanceof Date ? task.deadline : new Date(task.deadline);
      deadlineStr = deadlineDate.toISOString().split('T')[0];
    }
    
    let endDateStr = '';
    if (task.recurrence?.endDate) {
      const endDate = task.recurrence.endDate instanceof Date ? task.recurrence.endDate : new Date(task.recurrence.endDate);
      endDateStr = endDate.toISOString().split('T')[0];
    }
    
    setFormData({
      title: task.title,
      description: task.description || '',
      priority: task.priority,
      type: task.type,
      estimatedDuration: task.estimatedDuration,
      deadline: deadlineStr,
      isFlexible: task.isFlexible,
      isFixedTime: (task as any).isFixedTime || false,
      fixedStartTime: (task as any).fixedStartTime,
      fixedEndTime: (task as any).fixedEndTime,
      dependencies: task.dependencies || [],
      recurrence: task.recurrence ? {
        pattern: task.recurrence.pattern as any,
        interval: task.recurrence.interval,
        daysOfWeek: task.recurrence.daysOfWeek,
        endDate: endDateStr,
        maxOccurrences: task.recurrence.maxOccurrences,
      } : undefined,
    });
    setEditingId(task.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return;
    try {
      await api.delete(`/tasks/${id}`);
      setSuccess('Task deleted successfully');
      loadTasks();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to delete task');
    }
  };

  const handleCancel = () => {
    setFormData(INITIAL_FORM);
    setEditingId(null);
    setShowForm(false);
    setError(null);
  };

  const filteredTasks =
    filterType === 'all'
      ? tasks
      : tasks.filter((t) => t.type === filterType);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-100 text-red-800 border-red-300';
      case 'high':
        return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-300';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'deep_work':
        return '🧠';
      case 'meeting':
        return '👥';
      case 'async':
        return '📧';
      case 'admin':
        return '📋';
      case 'creative':
        return '🎨';
      default:
        return '📝';
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Tasks</h1>
            <p className="text-gray-600 mt-1">
              Create and manage your tasks for AI-powered scheduling
            </p>
          </div>
          <button
            onClick={() => {
              setFormData(INITIAL_FORM);
              setEditingId(null);
              setShowForm(true);
            }}
            className="bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg flex items-center gap-2 transition-colors"
          >
            <Plus size={20} />
            Add Task
          </button>
        </div>

        {/* Alerts */}
        {error && (
          <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg flex items-gap-2">
            <AlertCircle size={20} className="text-red-600 flex-shrink-0" />
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {success && (
          <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg flex items-center gap-2">
            <CheckCircle2 size={20} className="text-green-600 flex-shrink-0" />
            <p className="text-green-800">{success}</p>
          </div>
        )}

        {/* Form Modal */}
        {showForm && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="sticky top-0 bg-white border-b border-gray-200 p-6 flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">
                  {editingId ? 'Edit Task' : 'Create New Task'}
                </h2>
                <button
                  onClick={handleCancel}
                  className="text-gray-500 hover:text-gray-700 text-2xl"
                >
                  ×
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-6 space-y-4">
                {/* Task Title */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Task Title *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="e.g., Review Q1 project proposal"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Add details about this task..."
                    rows={3}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                {/* Priority and Type - Side by side */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Priority *
                    </label>
                    <select
                      value={formData.priority}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          priority: e.target.value as any,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Type *
                    </label>
                    <select
                      value={formData.type}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          type: e.target.value as any,
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    >
                      <option value="deep_work">🧠 Deep Work</option>
                      <option value="meeting">👥 Meeting</option>
                      <option value="async">📧 Async</option>
                      <option value="admin">📋 Admin</option>
                      <option value="creative">🎨 Creative</option>
                    </select>
                  </div>
                </div>

                {/* Duration and Deadline - Side by side */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Duration (hours) *
                    </label>
                    <input
                      type="number"
                      min="0.5"
                      step="0.5"
                      value={formData.estimatedDuration}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          estimatedDuration: parseFloat(e.target.value),
                        })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Deadline (Optional)
                    </label>
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) =>
                        setFormData({ ...formData, deadline: e.target.value })
                      }
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>
                </div>

                {/* Flexibility & Fixed Time */}
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="flexible"
                      checked={formData.isFlexible}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isFlexible: e.target.checked,
                          isFixedTime: false, // Can't be both flexible and fixed
                        })
                      }
                      className="w-4 h-4 text-primary-600 rounded"
                    />
                    <label
                      htmlFor="flexible"
                      className="text-sm font-medium text-gray-700"
                    >
                      This task is flexible and can be rescheduled
                    </label>
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      id="fixedTime"
                      checked={formData.isFixedTime}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isFixedTime: e.target.checked,
                          isFlexible: false, // Can't be both flexible and fixed
                        })
                      }
                      className="w-4 h-4 text-orange-600 rounded"
                    />
                    <label
                      htmlFor="fixedTime"
                      className="text-sm font-medium text-gray-700"
                    >
                      🔒 This task has a fixed time (e.g., family function, fixed meeting)
                    </label>
                  </div>

                  {formData.isFixedTime && (
                    <div className="ml-7 space-y-2 bg-orange-50 p-3 rounded-lg border border-orange-200">
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Fixed Start Time
                          </label>
                          <input
                            type="time"
                            value={formData.fixedStartTime || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                fixedStartTime: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 border border-orange-300 rounded-lg text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-gray-700 mb-1">
                            Fixed End Time
                          </label>
                          <input
                            type="time"
                            value={formData.fixedEndTime || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                fixedEndTime: e.target.value,
                              })
                            }
                            className="w-full px-3 py-2 border border-orange-300 rounded-lg text-sm"
                          />
                        </div>
                      </div>
                      <p className="text-xs text-orange-700 italic">
                        This time slot will be blocked and cannot be scheduled with other tasks.
                      </p>
                    </div>
                  )}
                </div>

                {/* Dependencies */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <label className="block text-sm font-semibold text-gray-700 mb-3">
                    🔗 Dependencies - Tasks that must complete first
                  </label>
                  <div className="space-y-3">
                    {tasks
                      .filter(t => t.id !== editingId) // Exclude current task
                      .map(task => (
                        <div key={task.id} className="flex items-center justify-between bg-gray-50 p-3 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{task.title}</p>
                            <p className="text-xs text-gray-600">{getTypeIcon(task.type)} {task.type}</p>
                          </div>
                          <input
                            type="checkbox"
                            checked={formData.dependencies?.some(d => d.taskId === task.id) || false}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormData({
                                  ...formData,
                                  dependencies: [
                                    ...(formData.dependencies || []),
                                    { taskId: task.id, type: 'finish-to-start' }
                                  ]
                                });
                              } else {
                                setFormData({
                                  ...formData,
                                  dependencies: (formData.dependencies || []).filter(d => d.taskId !== task.id)
                                });
                              }
                            }}
                            className="w-4 h-4 text-primary-600 rounded"
                          />
                        </div>
                      ))}
                    {tasks.filter(t => t.id !== editingId).length === 0 && (
                      <p className="text-sm text-gray-500 italic">No other tasks to add as dependencies</p>
                    )}
                  </div>
                </div>

                {/* Recurrence */}
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <div className="flex items-center gap-3 mb-3">
                    <input
                      type="checkbox"
                      id="recurring"
                      checked={!!formData.recurrence}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          recurrence: e.target.checked
                            ? { pattern: 'weekly', interval: 1 }
                            : undefined,
                        })
                      }
                      className="w-4 h-4 text-primary-600 rounded"
                    />
                    <label
                      htmlFor="recurring"
                      className="text-sm font-semibold text-gray-700"
                    >
                      🔄 Make this task recurring
                    </label>
                  </div>

                  {formData.recurrence && (
                    <div className="space-y-3 bg-blue-50 p-4 rounded-lg border border-blue-200">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Pattern
                          </label>
                          <select
                            value={formData.recurrence.pattern}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                recurrence: {
                                  ...formData.recurrence!,
                                  pattern: e.target.value as any,
                                }
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          >
                            <option value="daily">Daily</option>
                            <option value="weekly">Weekly</option>
                            <option value="biweekly">Biweekly</option>
                            <option value="monthly">Monthly</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Interval
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={formData.recurrence.interval}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                recurrence: {
                                  ...formData.recurrence!,
                                  interval: parseInt(e.target.value),
                                }
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>

                      {(formData.recurrence.pattern === 'weekly' || formData.recurrence.pattern === 'biweekly') && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Days of Week
                          </label>
                          <div className="flex gap-2">
                            {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((day, idx) => (
                              <button
                                key={idx}
                                type="button"
                                onClick={() => {
                                  const daysOfWeek = formData.recurrence?.daysOfWeek || [];
                                  if (daysOfWeek.includes(idx)) {
                                    setFormData({
                                      ...formData,
                                      recurrence: {
                                        ...formData.recurrence!,
                                        daysOfWeek: daysOfWeek.filter(d => d !== idx),
                                      }
                                    });
                                  } else {
                                    setFormData({
                                      ...formData,
                                      recurrence: {
                                        ...formData.recurrence!,
                                        daysOfWeek: [...daysOfWeek, idx],
                                      }
                                    });
                                  }
                                }}
                                className={`px-3 py-2 rounded font-medium text-sm transition-colors ${
                                  (formData.recurrence?.daysOfWeek || []).includes(idx)
                                    ? 'bg-primary-600 text-white'
                                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                                }`}
                              >
                                {day}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            End Date (Optional)
                          </label>
                          <input
                            type="date"
                            value={formData.recurrence.endDate || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                recurrence: {
                                  ...formData.recurrence!,
                                  endDate: e.target.value,
                                }
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-2">
                            Max Occurrences (Optional)
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={formData.recurrence.maxOccurrences || ''}
                            onChange={(e) =>
                              setFormData({
                                ...formData,
                                recurrence: {
                                  ...formData.recurrence!,
                                  maxOccurrences: e.target.value ? parseInt(e.target.value) : undefined,
                                }
                              })
                            }
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Buttons */}
                <div className="flex gap-4 pt-4 border-t border-gray-200">
                  <button
                    type="submit"
                    className="flex-1 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    {editingId ? 'Update Task' : 'Create Task'}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Filter and Stats */}
        <div className="flex justify-between items-center mb-6">
          <div className="flex items-center gap-2">
            <Filter size={20} className="text-gray-600" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="all">All Tasks ({tasks.length})</option>
              <option value="deep_work">
                Deep Work (
                {tasks.filter((t) => t.type === 'deep_work').length})
              </option>
              <option value="meeting">
                Meetings ({tasks.filter((t) => t.type === 'meeting').length})
              </option>
              <option value="async">
                Async ({tasks.filter((t) => t.type === 'async').length})
              </option>
              <option value="admin">
                Admin ({tasks.filter((t) => t.type === 'admin').length})
              </option>
              <option value="creative">
                Creative (
                {tasks.filter((t) => t.type === 'creative').length})
              </option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Total duration:{' '}
            <span className="font-semibold">
              {filteredTasks
                .reduce((sum, t) => sum + t.estimatedDuration, 0)
                .toFixed(1)}{' '}
              hours
            </span>
          </div>
        </div>

        {/* Tasks List */}
        {loading ? (
          <div className="text-center py-12">
            <div className="inline-block animate-spin">⏳</div>
            <p className="text-gray-600 mt-2">Loading tasks...</p>
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200">
            <Target size={48} className="mx-auto text-gray-400 mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No tasks yet
            </h3>
            <p className="text-gray-600 mb-6">
              Create your first task to get started with AI-powered scheduling
            </p>
            <button
              onClick={() => {
                setFormData(INITIAL_FORM);
                setEditingId(null);
                setShowForm(true);
              }}
              className="inline-flex items-center gap-2 bg-primary-600 hover:bg-primary-700 text-white font-semibold py-2 px-6 rounded-lg transition-colors"
            >
              <Plus size={20} />
              Create First Task
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredTasks.map((task) => (
              <div
                key={task.id}
                className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow flex justify-between items-start"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">
                      {getTypeIcon(task.type)}
                    </span>
                    <h3 className="font-semibold text-gray-900 text-lg">
                      {task.title}
                    </h3>
                    <span
                      className={`text-xs font-semibold px-2 py-1 rounded border ${getPriorityColor(
                        task.priority
                      )}`}
                    >
                      {task.priority.charAt(0).toUpperCase() +
                        task.priority.slice(1)}
                    </span>
                  </div>

                  {task.description && (
                    <p className="text-gray-600 text-sm mb-2">
                      {task.description}
                    </p>
                  )}

                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock size={16} />
                      {task.estimatedDuration}h
                    </span>

                    {task.deadline && (
                      <span className="flex items-center gap-1">
                        📅 {new Date(task.deadline).toLocaleDateString()}
                      </span>
                    )}

                    {task.isFlexible && (
                      <span className="text-primary-600 font-semibold">
                        Flexible
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(task)}
                    className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit task"
                  >
                    <Edit2 size={18} />
                  </button>
                  <button
                    onClick={() => handleDelete(task.id)}
                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete task"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
