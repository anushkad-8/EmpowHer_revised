import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { ChevronLeft, ChevronRight, Lightbulb, CheckCircle2 } from 'lucide-react';

const phases = ['Pre-Leave', 'On Leave', 'Return', 'Ramp-Up', 'Stabilized'];

const screens = [
  {
    phase: 2,
    type: 'decision',
    heading: 'How ready do you feel to dive back in?',
    options: [
      { label: "I'm ready to go full speed", desc: 'Fast ramp-up plan with full workload within 2 weeks' },
      { label: 'Gradual pace works better', desc: 'Structured 8-week ramp-up with increasing intensity' },
      { label: 'Not sure yet, show me guidance', desc: 'AI-powered recommendations based on your profile' },
    ],
  },
  {
    phase: 2,
    type: 'guidance',
    heading: "It's completely normal to feel uncertain",
    message: "Many people find that starting with 1-2 low-pressure projects helps rebuild confidence. We'll create a personalized plan that adapts to your pace.",
  },
  {
    phase: 3,
    type: 'plan',
    heading: 'Your Personalized Ramp-Up Plan',
    weeks: [
      { week: 1, load: 40, focus: ['Orientation & catch-up', 'Review project updates'], meetings: 3 },
      { week: 2, load: 50, focus: ['Shadow team standups', 'Pair-program on features'], meetings: 4 },
      { week: 3, load: 60, focus: ['Lead small feature tasks', 'Join planning sessions'], meetings: 5 },
      { week: 4, load: 70, focus: ['Own sprint deliverables', 'Mentor check-in'], meetings: 6 },
      { week: 5, load: 80, focus: ['Full sprint participation', 'Cross-team collaboration'], meetings: 7 },
      { week: 6, load: 90, focus: ['Lead team standup', 'Drive feature decisions'], meetings: 8 },
    ],
  },
];

const ReturnToWork = () => {
  const { user } = useAuth();
  const [currentScreen, setCurrentScreen] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);

  const screen = screens[currentScreen];
  const progress = ((currentScreen + 1) / screens.length) * 100;

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-6 py-8">
      {/* Phase indicator */}
      <div className="animate-fade-in mb-8">
        <div className="flex items-center justify-between mb-3">
          {phases.map((p, i) => (
            <div key={p} className="flex items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors ${
                i <= (screen.phase ?? 0) ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'
              }`}>
                {i < (screen.phase ?? 0) ? <CheckCircle2 className="w-4 h-4" /> : i + 1}
              </div>
              {i < phases.length - 1 && (
                <div className={`hidden sm:block w-12 lg:w-20 h-0.5 mx-1 ${i < (screen.phase ?? 0) ? 'bg-primary' : 'bg-muted'}`} />
              )}
            </div>
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-muted-foreground">
          <span>Phase: {phases[screen.phase ?? 0]}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <div className="h-1.5 rounded-full bg-muted mt-2 overflow-hidden">
          <div className="h-full rounded-full bg-primary transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
      </div>

      {/* Screen content */}
      <div className="animate-slide-up">
        {screen.type === 'decision' && (
          <div className="space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">{screen.heading}</h2>
            <div className="grid gap-4">
              {screen.options?.map((opt, i) => (
                <button
                  key={i}
                  onClick={() => setSelectedOption(i)}
                  className={`text-left p-5 rounded-xl border-2 transition-all ${
                    selectedOption === i ? 'border-primary bg-accent' : 'border-border bg-card hover:border-primary/40'
                  }`}
                >
                  <p className="font-semibold text-foreground">{opt.label}</p>
                  <p className="text-sm text-muted-foreground mt-1">{opt.desc}</p>
                </button>
              ))}
            </div>
          </div>
        )}

        {screen.type === 'guidance' && (
          <div className="space-y-6 max-w-2xl">
            <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <Lightbulb className="w-8 h-8 text-primary" />
            </div>
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">{screen.heading}</h2>
            <p className="text-lg text-muted-foreground leading-relaxed">{screen.message}</p>
            <button
              onClick={() => setCurrentScreen(c => Math.min(c + 1, screens.length - 1))}
              className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity"
            >
              I understand, let's continue
            </button>
          </div>
        )}

        {screen.type === 'plan' && (
          <div className="space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold text-foreground">{screen.heading}</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {screen.weeks?.map((w) => (
                <div key={w.week} className="p-5 rounded-xl border border-border bg-card card-hover">
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-foreground">Week {w.week}</span>
                    <span className="px-2 py-0.5 rounded-full bg-primary/10 text-primary text-xs font-bold">{w.load}%</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted mb-3 overflow-hidden">
                    <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${w.load}%` }} />
                  </div>
                  <ul className="space-y-1.5">
                    {w.focus.map((f) => (
                      <li key={f} className="text-sm text-muted-foreground flex items-start gap-1.5">
                        <span className="text-primary mt-0.5">•</span> {f}
                      </li>
                    ))}
                  </ul>
                  <p className="text-xs text-muted-foreground mt-3">≤ {w.meetings} meetings/week</p>
                </div>
              ))}
            </div>
            <button className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity">
              Save Plan
            </button>
          </div>
        )}
      </div>

      {/* Navigation */}
      <div className="flex items-center justify-between mt-10 pt-6 border-t border-border">
        <button
          onClick={() => { setCurrentScreen(c => Math.max(c - 1, 0)); setSelectedOption(null); }}
          disabled={currentScreen === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground disabled:opacity-30 transition-colors"
        >
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <button
          onClick={() => { setCurrentScreen(c => Math.min(c + 1, screens.length - 1)); setSelectedOption(null); }}
          disabled={currentScreen === screens.length - 1 || (screen.type === 'decision' && selectedOption === null)}
          className="flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 disabled:opacity-30 transition-opacity"
        >
          Next <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default ReturnToWork;

