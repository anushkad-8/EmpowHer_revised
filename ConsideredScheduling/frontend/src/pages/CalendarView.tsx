/**
 * Calendar View Page
 * Main calendar interface with FullCalendar integration
 * Includes AI optimization button and suggestions overlay
 */

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { api } from '../services/api';
import Layout from '../components/Layout';
import ConflictBanner, { Conflict } from '../components/ConflictBanner';
import { Sparkles, Loader2, AlertCircle } from 'lucide-react';
import AISuggestionsOverlay from '../components/AISuggestionsOverlay';
import { AISuggestion } from '../../../shared/types';

export default function CalendarView() {
  const [searchParams] = useSearchParams();
  const [events, setEvents] = useState<any[]>([]);
  const [optimizing, setOptimizing] = useState(false);
  const [suggestions, setSuggestions] = useState<AISuggestion | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [conflicts, setConflicts] = useState<Conflict[]>([]);
  const [showConflicts, setShowConflicts] = useState(false);

  useEffect(() => {
    loadSchedule();
    if (searchParams.get('optimize') === 'true') {
      handleOptimize();
    }
  }, []);

  const loadSchedule = async () => {
    try {
      const [schedulesResponse, tasksResponse] = await Promise.all([
        api.get('/schedules'),
        api.get('/tasks')
      ]);

      // Transform schedule slots to FullCalendar events
      const scheduleEvents = schedulesResponse.data.schedules.flatMap((schedule: any) =>
        (schedule.slots || []).map((slot: any) => ({
          id: slot.id || slot.taskId,
          title: slot.taskTitle || slot.taskId || 'Scheduled Task',
          start: slot.startTime,
          end: slot.endTime,
          backgroundColor: slot.isBuffer
            ? '#fbbf24'
            : slot.isRecovery
            ? '#10b981'
            : '#3b82f6',
          borderColor: slot.isBuffer
            ? '#f59e0b'
            : slot.isRecovery
            ? '#059669'
            : '#2563eb',
        }))
      );

      // Add fixed-time tasks to calendar
      const fixedTimeEvents = (tasksResponse.data.tasks || [])
        .filter((task: any) => task.isFixedTime && task.fixedStartTime && task.fixedEndTime)
        .map((task: any) => {
          // Parse HH:MM format and create Date objects for today
          const today = new Date();
          const [startHour, startMin] = task.fixedStartTime.split(':').map(Number);
          const [endHour, endMin] = task.fixedEndTime.split(':').map(Number);

          const startTime = new Date(today);
          startTime.setHours(startHour, startMin, 0, 0);

          const endTime = new Date(today);
          endTime.setHours(endHour, endMin, 0, 0);

          return {
            id: `fixed-${task.id}`,
            title: `🔒 ${task.title}`,
            start: startTime,
            end: endTime,
            backgroundColor: '#f97316', // Orange for fixed tasks
            borderColor: '#ea580c',
            display: 'block',
          };
        });

      setEvents([...scheduleEvents, ...fixedTimeEvents]);
    } catch (error) {
      console.error('Failed to load schedule:', error);
    }
  };

  const handleOptimize = async () => {
    setOptimizing(true);
    try {
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay() + 1); // Monday

      const response = await api.post('/ai/optimize', {
        weekStart: weekStart.toISOString(),
        enableBioSilent: true,
        enableCaregivingShock: true,
        preserveDeadlines: true,
      });

      setSuggestions(response.data.optimization);
      setShowSuggestions(true);
    } catch (error: any) {
      console.error('Optimization failed:', error);
      alert(error.response?.data?.error || 'Failed to optimize schedule');
    } finally {
      setOptimizing(false);
    }
  };

  const handleApplySuggestion = async () => {
    if (!suggestions) return;

    try {
      // Apply the AI suggestions with the changes data
      await api.post('/ai/apply-suggestion', {
        scheduleId: suggestions.scheduleId || 'auto',
        changes: suggestions.changes,
      });

      // Reload the schedule to show the new optimized slots
      await loadSchedule();
      setShowSuggestions(false);
      
      alert(`✓ Schedule optimized! ${suggestions.changes.length} tasks scheduled. Check the calendar to see your new schedule.`);
    } catch (error: any) {
      console.error('Failed to apply suggestion:', error);
      alert(error.response?.data?.error || 'Failed to apply optimization');
    }
  };

  const handleEventDrop = async (info: any) => {
    const event = info.event;
    try {
      // Get the task ID from the event
      const taskId = event.id;
      
      if (!taskId || taskId === 'undefined') {
        alert('Cannot reschedule this event - task ID missing');
        info.revert();
        return;
      }

      const startTime = event.start?.toISOString();
      if (!startTime) {
        alert('Cannot determine new task time');
        info.revert();
        return;
      }

      // Check for conflicts at the new time
      const conflictResponse = await api.post('/conflicts/check-task', {
        taskId,
        proposedStart: startTime,
      });

      if (conflictResponse.data.hasConflicts) {
        const mappedConflicts = conflictResponse.data.conflicts.map((c: any) => ({
          id: c.id || `${c.type}-${Math.random()}`,
          type: c.type,
          severity: c.severity,
          taskId: taskId,
          taskTitle: c.message || 'Task Conflict',
          description: c.message,
          suggestion: c.suggestion,
          affectedTasks: c.affectedTasks,
          autoResolvable: c.autoResolvable,
        }));
        setConflicts(mappedConflicts);
        setShowConflicts(true);
        info.revert();
        return;
      }

      // No conflicts, update the task time
      await api.patch(`/tasks/${taskId}`, {
        scheduledStart: event.start?.toISOString(),
        scheduledEnd: event.end?.toISOString(),
      });

      alert('✅ Task rescheduled successfully');
    } catch (error: any) {
      console.error('Failed to reschedule task:', error);
      alert(error.response?.data?.error || 'Failed to reschedule task');
      info.revert();
    }
  };

  const checkScheduleConflicts = async () => {
    try {
      const response = await api.get('/conflicts/detect');
      const detectedConflicts = response.data.conflicts || [];
      
      if (detectedConflicts.length > 0) {
        setConflicts(
          detectedConflicts.map((c: any) => ({
            id: c.id || `${c.type}-${Math.random()}`,
            type: c.type,
            severity: c.severity,
            taskId: c.taskId || '',
            taskTitle: c.taskTitle || 'Unknown Task',
            description: c.description,
            suggestion: c.suggestion,
            affectedTasks: c.affectedTasks,
            autoResolvable: c.autoResolvable,
          }))
        );
        setShowConflicts(true);
      }
    } catch (error) {
      console.error('Failed to check conflicts:', error);
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-gray-900">My Schedule</h1>
          <div className="flex gap-3">
            <button
              onClick={checkScheduleConflicts}
              className="bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500 focus:ring-offset-2 flex items-center gap-2"
            >
              <AlertCircle size={20} />
              Check Conflicts
            </button>
            <button
              onClick={handleOptimize}
              disabled={optimizing}
              className="bg-gradient-to-r from-purple-600 to-primary-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 shadow-lg"
            >
              {optimizing ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Optimizing...
                </>
              ) : (
                <>
                  <Sparkles size={20} />
                  Optimize My Week
                </>
              )}
            </button>
          </div>
        </div>

        {/* Conflict Banner */}
        {showConflicts && conflicts.length > 0 && (
          <ConflictBanner
            conflicts={conflicts}
            onDismiss={() => {
              setShowConflicts(false);
              setConflicts([]);
            }}
          />
        )}

        {/* Legend */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6 border border-gray-200">
          <p className="text-sm font-semibold text-gray-700 mb-3">📅 Calendar Legend:</p>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-600">Scheduled Tasks</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-400 rounded"></div>
              <span className="text-sm text-gray-600">Buffer Time</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-600">Recovery Time</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-orange-500 rounded"></div>
              <span className="text-sm text-gray-600">🔒 Fixed Time</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200 overflow-hidden">
          <div className="overflow-y-auto" style={{ maxHeight: 'calc(100vh - 300px)' }}>
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="timeGridWeek"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay',
              }}
              events={events}
              editable={true}
              selectable={true}
              eventDrop={handleEventDrop}
              height="auto"
              weekends={true}
              slotMinTime="06:00:00"
              slotMaxTime="23:30:00"
              slotLabelInterval="00:30:00"
              contentHeight="auto"
            />
          </div>
        </div>

        {showSuggestions && suggestions && (
          <AISuggestionsOverlay
            suggestion={suggestions}
            onApply={handleApplySuggestion}
            onReject={() => setShowSuggestions(false)}
            onEdit={() => {
              // Navigate to edit view or open edit modal
              console.log('Edit suggestion');
            }}
          />
        )}
      </div>
    </Layout>
  );
}
