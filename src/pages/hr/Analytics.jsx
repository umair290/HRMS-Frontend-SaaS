import { useState, useEffect } from 'react';
import { Stat, PageHeader } from '../../components/ui';
import api from '../../utils/api';

// Simple SVG bar chart component (no external deps)
function BarChart({ data, labelKey, valueKey, color = '#3b82f6', height = 200 }) {
  if (!data?.length) return <div className="text-center text-gray-300 py-8 text-sm">No data</div>;
  const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
  return (
    <div className="flex items-end gap-1 justify-between" style={{ height }}>
      {data.map((d, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-1">
          <span className="text-[9px] text-gray-400 font-mono">{d[valueKey]}</span>
          <div className="w-full rounded-t" style={{ height: Math.max(4, (d[valueKey] / max) * (height - 30)), background: color, minWidth: 8, opacity: 0.85 }} />
          <span className="text-[9px] text-gray-500 truncate w-full text-center">{d[labelKey]}</span>
        </div>
      ))}
    </div>
  );
}

// Horizontal bar chart
function HBarChart({ data, labelKey, valueKey, color = '#3b82f6' }) {
  if (!data?.length) return <div className="text-center text-gray-300 py-4 text-sm">No data</div>;
  const max = Math.max(...data.map(d => d[valueKey] || 0), 1);
  return (
    <div className="space-y-2">
      {data.map((d, i) => (
        <div key={i} className="flex items-center gap-3">
          <span className="text-[12px] text-gray-600 w-28 truncate text-right">{d[labelKey]}</span>
          <div className="flex-1 bg-gray-100 rounded-full h-5 overflow-hidden">
            <div className="h-full rounded-full flex items-center px-2" style={{ width: Math.max(8, (d[valueKey] / max) * 100) + '%', background: color }}>
              <span className="text-[10px] text-white font-bold">{d[valueKey]}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

// Attendance heatmap (GitHub style)
function Heatmap({ data }) {
  if (!data || !Object.keys(data).length) return <div className="text-center text-gray-300 py-8 text-sm">No heatmap data</div>;
  const colors = { present: '#10b981', late: '#f59e0b', absent: '#ef4444', half_day: '#3b82f6', leave: '#8b5cf6', weekly_off: '#d1d5db' };
  // Build 52 weeks x 7 days grid
  const today = new Date();
  const cells = [];
  for (let i = 364; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split('T')[0];
    const entry = data[key];
    cells.push({ date: key, status: entry?.status || null, hours: entry?.hours || 0, day: d.getDay() });
  }
  // Group into weeks
  const weeks = [];
  let week = [];
  cells.forEach(c => {
    week.push(c);
    if (c.day === 6) { weeks.push(week); week = []; }
  });
  if (week.length) weeks.push(week);

  return (
    <div className="overflow-x-auto">
      <div className="flex gap-[3px]">
        {weeks.map((w, wi) => (
          <div key={wi} className="flex flex-col gap-[3px]">
            {w.map((c, ci) => (
              <div key={ci} title={`${c.date}: ${c.status || 'No data'} ${c.hours ? '(' + c.hours + 'h)' : ''}`}
                className="w-[11px] h-[11px] rounded-[2px]"
                style={{ background: c.status ? colors[c.status] || '#e2e8f0' : '#f1f5f9' }} />
            ))}
          </div>
        ))}
      </div>
      <div className="flex gap-3 mt-3">
        {Object.entries(colors).map(([k, v]) => (
          <div key={k} className="flex items-center gap-1">
            <div className="w-[10px] h-[10px] rounded-[2px]" style={{ background: v }} />
            <span className="text-[10px] text-gray-400 capitalize">{k.replace('_', ' ')}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Analytics() {
  const [attTrend, setAttTrend] = useState([]);
  const [depts, setDepts] = useState([]);
  const [leaves, setLeaves] = useState([]);
  const [payTrend, setPayTrend] = useState([]);
  const [heatmap, setHeatmap] = useState({});
  const [emps, setEmps] = useState([]);
  const [selEmp, setSelEmp] = useState('');
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/analytics/attendance-trend?days=30').catch(() => ({ data: [] })),
      api.get('/analytics/department-breakdown').catch(() => ({ data: [] })),
      api.get('/analytics/leave-distribution').catch(() => ({ data: [] })),
      api.get('/analytics/payroll-trend').catch(() => ({ data: [] })),
      api.get('/analytics/summary').catch(() => ({ data: {} })),
      api.get('/employees?limit=500').catch(() => ({ data: { data: [] } })),
    ]).then(([a, d, l, p, s, e]) => {
      setAttTrend(a.data || []); setDepts(d.data || []); setLeaves(l.data || []);
      setPayTrend(p.data || []); setSummary(s.data || {}); setEmps(e.data.data || []);
    }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (selEmp) api.get('/analytics/heatmap/' + selEmp).then(r => setHeatmap(r.data || {})).catch(() => setHeatmap({}));
  }, [selEmp]);

  const chartColors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

  return (
    <div className="animate-up">
      <PageHeader title="Analytics" subtitle="Workforce insights and trends" />

      {/* Summary stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="Total Employees" value={summary.total_employees || 0} icon="users" color="blue" />
        <Stat label="Active" value={summary.active_employees || 0} icon="check" color="green" />
        <Stat label="Departments" value={summary.departments || 0} icon="building" color="violet" />
        <Stat label="Today Attendance" value={summary.today_attendance || 0} icon="clock" color="amber" />
      </div>

      {/* Charts grid */}
      <div className="grid lg:grid-cols-2 gap-5 mb-6">
        {/* Attendance Trend */}
        <div className="card p-5">
          <h3 className="text-[13px] font-bold text-gray-800 mb-4">Attendance Trend (30 days)</h3>
          <BarChart data={attTrend.slice(-20).map(d => ({ ...d, label: new Date(d.date).toLocaleDateString('en', { day: 'numeric', month: 'short' }) }))} labelKey="label" valueKey="present" color="#10b981" height={160} />
        </div>

        {/* Department Breakdown */}
        <div className="card p-5">
          <h3 className="text-[13px] font-bold text-gray-800 mb-4">Employees by Department</h3>
          <HBarChart data={depts} labelKey="department" valueKey="count" color="#3b82f6" />
        </div>

        {/* Payroll Trend */}
        <div className="card p-5">
          <h3 className="text-[13px] font-bold text-gray-800 mb-4">Payroll Trend ({new Date().getFullYear()})</h3>
          <BarChart data={payTrend} labelKey="month" valueKey="net" color="#8b5cf6" height={160} />
        </div>

        {/* Leave Distribution */}
        <div className="card p-5">
          <h3 className="text-[13px] font-bold text-gray-800 mb-4">Leave Distribution</h3>
          <HBarChart data={leaves} labelKey="type" valueKey="count" color="#f59e0b" />
        </div>
      </div>

      {/* Attendance Heatmap */}
      <div className="card p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-[13px] font-bold text-gray-800">Attendance Heatmap (365 days)</h3>
          <select className="input-field w-64" value={selEmp} onChange={e => setSelEmp(e.target.value)}>
            <option value="">Select employee...</option>
            {emps.map(e => <option key={e.id} value={e.id}>{e.emp_code} — {e.first_name} {e.last_name}</option>)}
          </select>
        </div>
        {selEmp ? <Heatmap data={heatmap} /> : <div className="text-center text-gray-300 py-8 text-sm">Select an employee to view their attendance heatmap</div>}
      </div>
    </div>
  );
}
