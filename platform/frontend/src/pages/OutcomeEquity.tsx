import { useState } from 'react';
import { Loader2 } from 'lucide-react';

interface AuditResult {
  status: 'FAIR' | 'UNDERPAID' | 'OVERPAID';
  equityScore: number;
  valueGap: number;
  fairPay: number;
  recommendation: string;
}

const statusStyles = {
  FAIR: { border: 'border-t-success', badge: 'bg-success/10 text-success', label: '✅ FAIR' },
  UNDERPAID: { border: 'border-t-warning', badge: 'bg-warning/10 text-warning', label: '⚠️ UNDERPAID' },
  OVERPAID: { border: 'border-t-destructive', badge: 'bg-destructive/10 text-destructive', label: '🔴 OVERPAID' },
};

const OutcomeEquity = () => {
  const [jobTitle, setJobTitle] = useState('Software Engineer');
  const [department, setDepartment] = useState('Engineering');
  const [performance, setPerformance] = useState('5');
  const [seniority, setSeniority] = useState('3');
  const [salary, setSalary] = useState('85000');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AuditResult | null>(null);

  const runAudit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      const sal = parseFloat(salary);
      const perf = parseInt(performance);
      const sen = parseInt(seniority);
      const basePay = { 'Software Engineer': 95000, 'Data Scientist': 100000, Manager: 110000, IT: 80000, 'Financial Analyst': 90000 };
      const fair = (basePay[jobTitle as keyof typeof basePay] || 90000) * (1 + (perf - 3) * 0.05) * (1 + (sen - 3) * 0.03);
      const gap = sal - fair;
      const score = Math.max(0, Math.min(1, 1 - Math.abs(gap) / fair));
      const status: AuditResult['status'] = Math.abs(gap) < fair * 0.05 ? 'FAIR' : gap < 0 ? 'UNDERPAID' : 'OVERPAID';
      const recommendations = {
        FAIR: `Based on merit analysis, your compensation of $${sal.toLocaleString()} aligns well with the market benchmark of $${Math.round(fair).toLocaleString()} for a ${jobTitle} with performance score ${perf}/5 and seniority ${sen}/5. No immediate adjustment needed.`,
        UNDERPAID: `Our analysis indicates a compensation gap of $${Math.abs(Math.round(gap)).toLocaleString()}. For a ${jobTitle} in ${department} with your performance (${perf}/5) and seniority (${sen}/5), the fair market value is $${Math.round(fair).toLocaleString()}. We recommend discussing a salary review.`,
        OVERPAID: `Your current compensation exceeds the calculated fair value by $${Math.round(gap).toLocaleString()}. This may reflect additional responsibilities not captured in the merit model. Consider documenting additional value contributions.`,
      };
      setResult({ status, equityScore: parseFloat(score.toFixed(2)), valueGap: Math.round(gap), fairPay: Math.round(fair), recommendation: recommendations[status] });
      setLoading(false);
    }, 1200);
  };

  const st = result ? statusStyles[result.status] : null;

  return (
    <div className="max-w-3xl mx-auto px-4 md:px-6 py-8">
      <div className="animate-fade-in mb-8">
        <h1 className="text-3xl font-extrabold text-foreground mb-2">Outcome Fairness Audit</h1>
        <p className="text-muted-foreground">Detecting hidden bias through objective merit simulation for every employee group.</p>
      </div>

      <form onSubmit={runAudit} className="animate-slide-up p-6 md:p-8 rounded-2xl border border-border bg-card shadow-subtle space-y-5 mb-8">
        <h2 className="text-lg font-bold text-foreground">Step 1: Merit Metrics</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <select value={jobTitle} onChange={e => setJobTitle(e.target.value)} className="px-4 py-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30">
            <option>Software Engineer</option><option>Data Scientist</option><option>Manager</option><option>IT</option><option>Financial Analyst</option>
          </select>
          <select value={department} onChange={e => setDepartment(e.target.value)} className="px-4 py-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30">
            <option>Engineering</option><option>Sales</option><option>Management</option>
          </select>
          <input type="number" min={1} max={5} value={performance} onChange={e => setPerformance(e.target.value)} placeholder="Performance (1-5)" className="px-4 py-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
          <input type="number" min={1} max={5} value={seniority} onChange={e => setSeniority(e.target.value)} placeholder="Seniority (1-5)" className="px-4 py-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
          <input type="number" value={salary} onChange={e => setSalary(e.target.value)} placeholder="Current Salary ($)" className="md:col-span-2 px-4 py-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring/30" />
        </div>
        <button type="submit" disabled={loading} className="w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50">
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing...</> : 'Run Fairness Audit'}
        </button>
      </form>

      {result && st && (
        <div className={`animate-scale-in p-6 md:p-8 rounded-2xl border border-border ${st.border} border-t-4 bg-card shadow-subtle space-y-6`}>
          <div className="flex items-center justify-between">
            <span className={`px-3 py-1.5 rounded-full text-sm font-bold ${st.badge}`}>{st.label}</span>
            <div className="text-right">
              <p className="text-3xl font-extrabold text-foreground">{result.equityScore}</p>
              <p className="text-xs text-muted-foreground">Equity Score</p>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-muted border-l-4 border-primary">
            <p className="text-sm text-foreground leading-relaxed">{result.recommendation}</p>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <p className={`text-xl font-extrabold ${result.valueGap < 0 ? 'text-destructive' : 'text-success'}`}>
                ${result.valueGap > 0 ? '+' : ''}{result.valueGap.toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground mt-1">Value Gap</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-primary">${result.fairPay.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground mt-1">AI Fair Pay</p>
            </div>
            <div>
              <p className="text-xl font-extrabold text-foreground">{result.equityScore}</p>
              <p className="text-xs text-muted-foreground mt-1">Equity Score</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OutcomeEquity;

