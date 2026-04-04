import { useState } from 'react';
import { Plus, Trash2, CheckCircle2, Circle, Search } from 'lucide-react';

interface Task {
  id: number;
  title: string;
  duration: number;
  priority: 'High' | 'Medium' | 'Low';
  deadline: string;
  completed: boolean;
}

const initialTasks: Task[] = [
  { id: 1, title: 'Review Q2 performance reports', duration: 2, priority: 'High', deadline: '2026-04-07', completed: false },
  { id: 2, title: 'Prepare sprint planning slides', duration: 1.5, priority: 'Medium', deadline: '2026-04-08', completed: false },
  { id: 3, title: 'Update team documentation', duration: 1, priority: 'Low', deadline: '2026-04-10', completed: true },
  { id: 4, title: '1:1 with manager prep', duration: 0.5, priority: 'High', deadline: '2026-04-06', completed: false },
];

const priorityColors = {
  High: 'bg-destructive/10 text-destructive',
  Medium: 'bg-warning/10 text-warning',
  Low: 'bg-success/10 text-success',
};

const SchedulingTasks = () => {
  const [tasks, setTasks] = useState<Task[]>(initialTasks);
  const [search, setSearch] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDuration, setNewDuration] = useState('1');
  const [newPriority, setNewPriority] = useState<Task['priority']>('Medium');
  const [newDeadline, setNewDeadline] = useState('');

  const filtered = tasks.filter(t => t.title.toLowerCase().includes(search.toLowerCase()));

  const addTask = () => {
    if (!newTitle.trim()) return;
    setTasks(prev => [...prev, { id: Date.now(), title: newTitle, duration: parseFloat(newDuration) || 1, priority: newPriority, deadline: newDeadline, completed: false }]);
    setNewTitle(''); setNewDuration('1'); setNewPriority('Medium'); setNewDeadline(''); setShowAdd(false);
  };

  const toggleComplete = (id: number) => setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  const deleteTask = (id: number) => setTasks(prev => prev.filter(t => t.id !== id));

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8">
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Tasks</h1>
        <button onClick={() => setShowAdd(!showAdd)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
          <Plus className="w-4 h-4" /> Add Task
        </button>
      </div>

      {showAdd && (
        <div className="animate-scale-in mb-6 p-5 rounded-xl border border-border bg-card space-y-3">
          <input type="text" placeholder="Task title" value={newTitle} onChange={e => setNewTitle(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
          <div className="grid grid-cols-3 gap-3">
            <input type="number" placeholder="Hours" value={newDuration} onChange={e => setNewDuration(e.target.value)} className="px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
            <select value={newPriority} onChange={e => setNewPriority(e.target.value as Task['priority'])} className="px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30">
              <option>High</option><option>Medium</option><option>Low</option>
            </select>
            <input type="date" value={newDeadline} onChange={e => setNewDeadline(e.target.value)} className="px-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
          </div>
          <div className="flex gap-2 justify-end">
            <button onClick={() => setShowAdd(false)} className="px-4 py-2 rounded-lg text-sm text-muted-foreground hover:bg-muted transition-colors">Cancel</button>
            <button onClick={addTask} className="px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">Save</button>
          </div>
        </div>
      )}

      <div className="relative mb-6">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <input type="text" placeholder="Search tasks..." value={search} onChange={e => setSearch(e.target.value)} className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
      </div>

      <div className="grid gap-3">
        {filtered.map(t => (
          <div key={t.id} className={`flex items-center gap-4 p-4 rounded-xl border border-border bg-card card-hover ${t.completed ? 'opacity-60' : ''}`}>
            <button onClick={() => toggleComplete(t.id)}>
              {t.completed ? <CheckCircle2 className="w-5 h-5 text-success" /> : <Circle className="w-5 h-5 text-muted-foreground" />}
            </button>
            <div className="flex-1 min-w-0">
              <p className={`font-medium text-foreground ${t.completed ? 'line-through' : ''}`}>{t.title}</p>
              <div className="flex items-center gap-3 text-xs text-muted-foreground mt-1">
                <span>{t.duration}h</span>
                <span>{t.deadline}</span>
              </div>
            </div>
            <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${priorityColors[t.priority]}`}>{t.priority}</span>
            <button onClick={() => deleteTask(t.id)} className="p-1.5 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors">
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default SchedulingTasks;

