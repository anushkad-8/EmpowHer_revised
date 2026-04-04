import { useState } from 'react';

const SchedulingSettings = () => {
  const [morningPerson, setMorningPerson] = useState(7);
  const [afternoonDip, setAfternoonDip] = useState(4);
  const [maxMeetings, setMaxMeetings] = useState(5);
  const [workDays, setWorkDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [startTime, setStartTime] = useState('09:00');
  const [endTime, setEndTime] = useState('17:00');
  const [emailReminders, setEmailReminders] = useState(true);
  const [conflictAlerts, setConflictAlerts] = useState(true);
  const [saved, setSaved] = useState(false);

  const allDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const toggleDay = (d: string) => setWorkDays(prev => prev.includes(d) ? prev.filter(x => x !== d) : [...prev, d]);

  const save = () => { setSaved(true); setTimeout(() => setSaved(false), 2000); };

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8">
      <h1 className="text-2xl font-bold text-foreground mb-2 animate-fade-in">Scheduling Settings</h1>
      <p className="text-muted-foreground mb-8 animate-fade-in">Configure your energy preferences and constraints</p>

      <div className="space-y-8 animate-slide-up">
        {/* Energy */}
        <section className="p-6 rounded-xl border border-border bg-card space-y-5">
          <h2 className="font-bold text-foreground">Energy Preferences</h2>
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Morning person? ({morningPerson}/10)</label>
            <input type="range" min={1} max={10} value={morningPerson} onChange={e => setMorningPerson(+e.target.value)} className="w-full accent-primary" />
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Afternoon dip severity ({afternoonDip}/10)</label>
            <input type="range" min={1} max={10} value={afternoonDip} onChange={e => setAfternoonDip(+e.target.value)} className="w-full accent-primary" />
          </div>
        </section>

        {/* Work constraints */}
        <section className="p-6 rounded-xl border border-border bg-card space-y-5">
          <h2 className="font-bold text-foreground">Work Constraints</h2>
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Available Days</label>
            <div className="flex flex-wrap gap-2">
              {allDays.map(d => (
                <button key={d} onClick={() => toggleDay(d)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${workDays.includes(d) ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}`}>
                  {d}
                </button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">Start Time</label>
              <input type="time" value={startTime} onChange={e => setStartTime(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
            </div>
            <div>
              <label className="text-sm text-muted-foreground mb-2 block">End Time</label>
              <input type="time" value={endTime} onChange={e => setEndTime(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
            </div>
          </div>
          <div>
            <label className="text-sm text-muted-foreground mb-2 block">Max meetings/day ({maxMeetings})</label>
            <input type="range" min={1} max={10} value={maxMeetings} onChange={e => setMaxMeetings(+e.target.value)} className="w-full accent-primary" />
          </div>
        </section>

        {/* Notifications */}
        <section className="p-6 rounded-xl border border-border bg-card space-y-4">
          <h2 className="font-bold text-foreground">Notifications</h2>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-foreground">Email reminders for upcoming tasks</span>
            <button onClick={() => setEmailReminders(!emailReminders)} className={`w-11 h-6 rounded-full transition-colors ${emailReminders ? 'bg-primary' : 'bg-muted'}`}>
              <div className={`w-5 h-5 rounded-full bg-card shadow-sm transition-transform ${emailReminders ? 'translate-x-5.5' : 'translate-x-0.5'}`} style={{ transform: `translateX(${emailReminders ? 22 : 2}px)` }} />
            </button>
          </label>
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-sm text-foreground">Calendar conflict alerts</span>
            <button onClick={() => setConflictAlerts(!conflictAlerts)} className={`w-11 h-6 rounded-full transition-colors ${conflictAlerts ? 'bg-primary' : 'bg-muted'}`}>
              <div className={`w-5 h-5 rounded-full bg-card shadow-sm`} style={{ transform: `translateX(${conflictAlerts ? 22 : 2}px)`, transition: 'transform 0.2s' }} />
            </button>
          </label>
        </section>

        <div className="flex gap-3">
          <button onClick={save} className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity">
            {saved ? '✓ Saved!' : 'Save Settings'}
          </button>
          <button className="px-6 py-3 rounded-lg border border-border text-sm font-medium text-muted-foreground hover:bg-muted transition-colors">
            Reset to Defaults
          </button>
        </div>
      </div>
    </div>
  );
};

export default SchedulingSettings;

