/**
 * Settings Page
 * Configure energy preferences and constraints
 */

import { useState, useEffect } from 'react';
import { api } from '../services/api';
import Layout from '../components/Layout';
import { EnergyPreference, Constraint } from '../../../shared/types';
import { Plus, Trash2, AlertCircle } from 'lucide-react';

export default function Settings() {
  const [energyPrefs, setEnergyPrefs] = useState<EnergyPreference[]>([]);
  const [constraints, setConstraints] = useState<Constraint[]>([]);
  const [loadingPrefs, setLoadingPrefs] = useState(false);
  const [loadingConstraints, setLoadingConstraints] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Energy pref form
  const [prefForm, setPrefForm] = useState({
    dayOfWeek: 0,
    timeSlot: '09:00-11:00',
    preferredEnergyLevel: 'high' as const,
    label: '',
  });

  // Constraint form
  const [constraintForm, setConstraintForm] = useState({
    type: 'personal' as const,
    description: '',
    isRecurring: false,
    startDate: new Date().toISOString().split('T')[0],
    startTime: '09:00',
    endTime: '10:00',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [prefsRes, constraintsRes] = await Promise.all([
        api.get('/energy-preferences').catch(() => ({ data: { energyPreferences: [] } })),
        api.get('/constraints').catch(() => ({ data: { constraints: [] } })),
      ]);
      setEnergyPrefs(prefsRes.data.energyPreferences || []);
      setConstraints(constraintsRes.data.constraints || []);
      setErrorMessage('');
    } catch (error) {
      console.error('Failed to load settings:', error);
      setErrorMessage('Failed to load settings');
    }
  };

  const addEnergyPreference = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingPrefs(true);
    try {
      const response = await api.post('/energy-preferences', {
        dayOfWeek: parseInt(prefForm.dayOfWeek.toString()),
        timeSlot: prefForm.timeSlot,
        preferredEnergyLevel: prefForm.preferredEnergyLevel,
        label: prefForm.label || undefined,
      });
      setEnergyPrefs([...energyPrefs, response.data.energyPreference]);
      setPrefForm({
        dayOfWeek: 0,
        timeSlot: '09:00-11:00',
        preferredEnergyLevel: 'high',
        label: '',
      });
      setErrorMessage('');
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Failed to add energy preference';
      setErrorMessage(msg);
      console.error('Failed to add energy preference:', error);
    } finally {
      setLoadingPrefs(false);
    }
  };

  const addConstraint = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoadingConstraints(true);
    try {
      const startDateTime = new Date(`${constraintForm.startDate}T${constraintForm.startTime}`);
      const endDateTime = new Date(`${constraintForm.startDate}T${constraintForm.endTime}`);

      if (endDateTime <= startDateTime) {
        setErrorMessage('End time must be after start time');
        setLoadingConstraints(false);
        return;
      }

      const response = await api.post('/constraints', {
        type: constraintForm.type,
        startTime: startDateTime.toISOString(),
        endTime: endDateTime.toISOString(),
        description: constraintForm.description || undefined,
        isRecurring: constraintForm.isRecurring,
      });
      setConstraints([...constraints, response.data.constraint]);
      setConstraintForm({
        type: 'personal',
        description: '',
        isRecurring: false,
        startDate: new Date().toISOString().split('T')[0],
        startTime: '09:00',
        endTime: '10:00',
      });
      setErrorMessage('');
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Failed to add constraint';
      setErrorMessage(msg);
      console.error('Failed to add constraint:', error);
    } finally {
      setLoadingConstraints(false);
    }
  };

  const deleteEnergyPref = async (id: string) => {
    try {
      await api.delete(`/energy-preferences/${id}`);
      setEnergyPrefs(energyPrefs.filter((p) => p.id !== id));
      setErrorMessage('');
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Failed to delete preference';
      setErrorMessage(msg);
      console.error('Failed to delete preference:', error);
    }
  };

  const deleteConstraint = async (id: string) => {
    try {
      await api.delete(`/constraints/${id}`);
      setConstraints(constraints.filter((c) => c.id !== id));
      setErrorMessage('');
    } catch (error: any) {
      const msg = error.response?.data?.error || 'Failed to delete constraint';
      setErrorMessage(msg);
      console.error('Failed to delete constraint:', error);
    }
  };

  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  return (
    <Layout>
      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-8">Settings</h1>

        {errorMessage && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg flex items-center gap-2">
            <AlertCircle size={18} />
            {errorMessage}
          </div>
        )}

        <div className="space-y-8">
          {/* Energy Preferences */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Energy Preferences</h2>
            <p className="text-gray-600 mb-4 text-sm">
              Set your preferred energy levels for different times. This helps AI optimize your schedule.
            </p>

            {/* Form */}
            <form onSubmit={addEnergyPreference} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Day</label>
                  <select
                    value={prefForm.dayOfWeek}
                    onChange={(e) => setPrefForm({ ...prefForm, dayOfWeek: parseInt(e.target.value) })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    {days.map((day, idx) => (
                      <option key={idx} value={idx}>
                        {day}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Time Slot</label>
                  <input
                    type="text"
                    placeholder="09:00-11:00"
                    value={prefForm.timeSlot}
                    onChange={(e) => setPrefForm({ ...prefForm, timeSlot: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Energy Level</label>
                  <select
                    value={prefForm.preferredEnergyLevel}
                    onChange={(e) => setPrefForm({ ...prefForm, preferredEnergyLevel: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                    <option value="variable">Variable</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Label (optional)</label>
                  <input
                    type="text"
                    placeholder="Deep work time"
                    value={prefForm.label}
                    onChange={(e) => setPrefForm({ ...prefForm, label: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingPrefs}
                className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                {loadingPrefs ? 'Adding...' : 'Add Energy Preference'}
              </button>
            </form>

            {/* List */}
            {energyPrefs.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No energy preferences set. Add one to get started.
              </p>
            ) : (
              <div className="space-y-2">
                {energyPrefs.map((pref) => (
                  <div
                    key={pref.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div>
                      <span className="font-medium">{days[pref.dayOfWeek]} - {pref.timeSlot}</span>
                      <span className="text-sm text-gray-600 ml-2">
                        Energy: {pref.preferredEnergyLevel}
                      </span>
                      {pref.label && <span className="text-sm text-gray-500 ml-2">({pref.label})</span>}
                    </div>
                    <button
                      onClick={() => deleteEnergyPref(pref.id)}
                      className="text-red-600 hover:text-red-700 p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Constraints */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Constraints</h2>
            <p className="text-gray-600 mb-4 text-sm">
              Mark times when you're unavailable. The system will work around these constraints.
            </p>

            {/* Form */}
            <form onSubmit={addConstraint} className="mb-6 p-4 bg-gray-50 rounded-lg space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                  <select
                    value={constraintForm.type}
                    onChange={(e) => setConstraintForm({ ...constraintForm, type: e.target.value as any })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  >
                    <option value="caregiving">Caregiving</option>
                    <option value="personal">Personal</option>
                    <option value="medical">Medical</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                  <input
                    type="date"
                    value={constraintForm.startDate}
                    onChange={(e) => setConstraintForm({ ...constraintForm, startDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <input
                    type="text"
                    placeholder="e.g., Daycare pickup"
                    value={constraintForm.description}
                    onChange={(e) => setConstraintForm({ ...constraintForm, description: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Start Time</label>
                  <input
                    type="time"
                    value={constraintForm.startTime}
                    onChange={(e) => setConstraintForm({ ...constraintForm, startTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">End Time</label>
                  <input
                    type="time"
                    value={constraintForm.endTime}
                    onChange={(e) => setConstraintForm({ ...constraintForm, endTime: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500"
                  />
                </div>

                <div className="flex items-end">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={constraintForm.isRecurring}
                      onChange={(e) => setConstraintForm({ ...constraintForm, isRecurring: e.target.checked })}
                      className="w-4 h-4 border border-gray-300 rounded"
                    />
                    <span className="text-sm font-medium text-gray-700">Recurring weekly</span>
                  </label>
                </div>
              </div>

              <button
                type="submit"
                disabled={loadingConstraints}
                className="w-full bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Plus size={18} />
                {loadingConstraints ? 'Adding...' : 'Add Constraint'}
              </button>
            </form>

            {/* List */}
            {constraints.length === 0 ? (
              <p className="text-gray-400 text-center py-8">
                No constraints set. Add one to mark unavailable times.
              </p>
            ) : (
              <div className="space-y-2">
                {constraints.map((constraint) => (
                  <div
                    key={constraint.id}
                    className="flex justify-between items-center p-3 bg-gray-50 rounded-lg"
                  >
                    <div className="flex-1">
                      <span className="font-medium capitalize">{constraint.type}</span>
                      {constraint.description && (
                        <span className="text-sm text-gray-600 ml-2">— {constraint.description}</span>
                      )}
                      <div className="text-sm text-gray-500 mt-1">
                        {new Date(constraint.startTime).toLocaleString()} to{' '}
                        {new Date(constraint.endTime).toLocaleString()}
                        {constraint.isRecurring && <span className="ml-2 text-primary-600">(Weekly)</span>}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteConstraint(constraint.id)}
                      className="text-red-600 hover:text-red-700 p-2"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
