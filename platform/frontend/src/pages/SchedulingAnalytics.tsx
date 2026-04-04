import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';

const energyData = [
  { day: 'Mon', energy: 8 }, { day: 'Tue', energy: 7 }, { day: 'Wed', energy: 6 },
  { day: 'Thu', energy: 5 }, { day: 'Fri', energy: 7 },
];

const taskDist = [
  { name: 'High Priority', value: 35, color: 'hsl(0, 84%, 60%)' },
  { name: 'Medium Priority', value: 45, color: 'hsl(237, 83%, 60%)' },
  { name: 'Low Priority', value: 20, color: 'hsl(160, 84%, 39%)' },
];

const impactData = [
  { metric: 'Focus Time', before: 3, after: 5 },
  { metric: 'Meetings', before: 8, after: 5 },
  { metric: 'Deep Work', before: 2, after: 4 },
  { metric: 'Break Time', before: 0.5, after: 1.5 },
];

const stats = [
  { label: 'Avg Focus Time', value: '4.2h/day' },
  { label: 'Meetings/Week', value: '5' },
  { label: 'Deep Work Hours', value: '16h' },
  { label: 'Break Time', value: '1.5h/day' },
];

const SchedulingAnalytics = () => (
  <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
    <h1 className="text-2xl font-bold text-foreground mb-2 animate-fade-in">Scheduling Analytics</h1>
    <p className="text-muted-foreground mb-8 animate-fade-in">Insights about your work patterns and optimization effectiveness</p>

    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8 animate-slide-up">
      {stats.map(s => (
        <div key={s.label} className="p-4 rounded-xl border border-border bg-card text-center">
          <p className="text-xl font-extrabold text-foreground">{s.value}</p>
          <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
        </div>
      ))}
    </div>

    <div className="grid lg:grid-cols-2 gap-6">
      <div className="p-6 rounded-xl border border-border bg-card animate-slide-up">
        <h3 className="font-bold text-foreground mb-4">Energy Levels Over Week</h3>
        <ResponsiveContainer width="100%" height={220}>
          <LineChart data={energyData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" />
            <XAxis dataKey="day" tick={{ fontSize: 12 }} />
            <YAxis domain={[0, 10]} tick={{ fontSize: 12 }} />
            <Tooltip />
            <Line type="monotone" dataKey="energy" stroke="hsl(237,83%,60%)" strokeWidth={2.5} dot={{ fill: 'hsl(237,83%,60%)', r: 4 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>

      <div className="p-6 rounded-xl border border-border bg-card animate-slide-up">
        <h3 className="font-bold text-foreground mb-4">Task Distribution</h3>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie data={taskDist} dataKey="value" cx="50%" cy="50%" outerRadius={80} label={({ name, value }) => `${name}: ${value}%`}>
              {taskDist.map((d, i) => <Cell key={i} fill={d.color} />)}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>

      <div className="p-6 rounded-xl border border-border bg-card lg:col-span-2 animate-slide-up">
        <h3 className="font-bold text-foreground mb-4">Optimization Impact (Before vs After)</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={impactData}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(220,13%,91%)" />
            <XAxis dataKey="metric" tick={{ fontSize: 12 }} />
            <YAxis tick={{ fontSize: 12 }} />
            <Tooltip />
            <Bar dataKey="before" fill="hsl(4,76%,68%)" radius={[4, 4, 0, 0]} name="Before" />
            <Bar dataKey="after" fill="hsl(237,83%,60%)" radius={[4, 4, 0, 0]} name="After" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  </div>
);

export default SchedulingAnalytics;

