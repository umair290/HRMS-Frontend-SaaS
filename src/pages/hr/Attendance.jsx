import { useState, useEffect } from 'react';
import { Badge, DataTable, Stat, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function Attendance() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);

  useEffect(() => {
    setLoading(true);
    api.get('/attendance/daily?date=' + date).then(r => setData(r.data.data || r.data || [])).finally(() => setLoading(false));
  }, [date]);

  const present = data.filter(d => d.status === 'present' || d.status === 'late').length;
  const absent = data.filter(d => d.status === 'absent').length;
  const late = data.filter(d => d.status === 'late').length;

  return (
    <div className="animate-up">
      <PageHeader title="Attendance" subtitle={date} actions={<input type="date" className="input-field w-44" value={date} onChange={e => setDate(e.target.value)} />} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="Total" value={data.length} icon="chart" />
        <Stat label="Present" value={present} icon="check" color="green" />
        <Stat label="Absent" value={absent} icon="x" color="red" />
        <Stat label="Late" value={late} icon="clock" color="amber" />
      </div>
      <DataTable loading={loading} columns={[
        { key: 'emp_code', label: 'Code', render: r => <code className="text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">{r.emp_code}</code> },
        { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
        { key: 'first_in', label: 'In', render: r => r.first_in ? new Date(r.first_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
        { key: 'last_out', label: 'Out', render: r => r.last_out ? new Date(r.last_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
        { key: 'total_hours', label: 'Hours', render: r => <span className="font-mono text-[12px]">{r.total_hours || 0}h</span> },
        { key: 'overtime_hours', label: 'OT', render: r => r.overtime_hours > 0 ? <span className="font-mono text-[12px] text-blue-600">{r.overtime_hours}h</span> : <span className="text-gray-300">—</span> },
        { key: 'late_minutes', label: 'Late', render: r => r.late_minutes > 0 ? <span className="text-amber-600 text-[12px] font-medium">{r.late_minutes}m</span> : <span className="text-gray-300">—</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
      ]} data={data} />
    </div>
  );
}
