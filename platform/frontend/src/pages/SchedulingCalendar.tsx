import { useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const hours = Array.from({ length: 10 }, (_, i) => i + 8); // 8am - 5pm

const events = [
  { day: 0, start: 9, duration: 1.5, title: 'Team Standup', priority: 'Medium' as const },
  { day: 0, start: 14, duration: 2, title: 'Deep Work: Feature Dev', priority: 'High' as const },
  { day: 1, start: 10, duration: 1, title: '1:1 with Manager', priority: 'High' as const },
  { day: 1, start: 13, duration: 1.5, title: 'Code Review', priority: 'Medium' as const },
  { day: 2, start: 9, duration: 2, title: 'Sprint Planning', priority: 'High' as const },
  { day: 2, start: 15, duration: 1, title: 'Documentation', priority: 'Low' as const },
  { day: 3, start: 11, duration: 1, title: 'Design Review', priority: 'Medium' as const },
  { day: 3, start: 14, duration: 2, title: 'Deep Work: Bug Fixes', priority: 'High' as const },
  { day: 4, start: 9, duration: 1, title: 'Retrospective', priority: 'Medium' as const },
  { day: 4, start: 13, duration: 1.5, title: 'Learning Time', priority: 'Low' as const },
];

const priorityColors = {
  High: 'bg-destructive/15 border-destructive/30 text-destructive',
  Medium: 'bg-primary/10 border-primary/30 text-primary',
  Low: 'bg-success/10 border-success/30 text-success',
};

const SchedulingCalendar = () => {
  const [weekOffset] = useState(0);

  return (
    <div className="max-w-6xl mx-auto px-4 md:px-6 py-8">
      <div className="flex items-center justify-between mb-6 animate-fade-in">
        <h1 className="text-2xl font-bold text-foreground">Weekly Calendar</h1>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-muted transition-colors"><ChevronLeft className="w-4 h-4" /></button>
          <span className="text-sm font-medium text-muted-foreground px-3">Apr 7 – Apr 11, 2026</span>
          <button className="p-2 rounded-lg hover:bg-muted transition-colors"><ChevronRight className="w-4 h-4" /></button>
        </div>
      </div>

      <div className="rounded-xl border border-border bg-card overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="grid grid-cols-[60px_repeat(5,1fr)] border-b border-border">
          <div className="p-3" />
          {days.map(d => (
            <div key={d} className="p-3 text-center text-sm font-semibold text-foreground border-l border-border">{d}</div>
          ))}
        </div>
        {/* Time grid */}
        <div className="relative grid grid-cols-[60px_repeat(5,1fr)]">
          {hours.map(h => (
            <div key={h} className="contents">
              <div className="h-16 px-2 py-1 text-xs text-muted-foreground text-right border-t border-border">
                {h > 12 ? h - 12 : h}{h >= 12 ? 'pm' : 'am'}
              </div>
              {days.map((_, di) => (
                <div key={`${h}-${di}`} className="h-16 border-l border-t border-border relative" />
              ))}
            </div>
          ))}

          {/* Events */}
          {events.map((ev, i) => {
            const top = (ev.start - 8) * 64; // 64px per hour slot
            const height = ev.duration * 64 - 4;
            const left = `calc(60px + ${ev.day} * ((100% - 60px) / 5) + 4px)`;
            const width = `calc((100% - 60px) / 5 - 8px)`;
            return (
              <div
                key={i}
                className={`absolute rounded-lg border px-2 py-1.5 text-xs font-medium cursor-pointer hover:opacity-80 transition-opacity overflow-hidden ${priorityColors[ev.priority]}`}
                style={{ top: `${top}px`, height: `${height}px`, left, width }}
              >
                <p className="font-semibold truncate">{ev.title}</p>
                <p className="opacity-70">{ev.duration}h</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default SchedulingCalendar;

