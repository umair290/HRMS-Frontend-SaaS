import { useState, useEffect } from 'react';
import { Badge, DataTable, Stat, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function MyAttendance() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setLoading(true);
    api.get(`/ess/attendance?month=${month}&year=${year}`)
      .then(r => setData(Array.isArray(r.data) ? r.data : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [month, year]);

  const present = data.filter(d => d.status === 'present' || d.status === 'late').length;
  const absent = data.filter(d => d.status === 'absent').length;
  const late = data.filter(d => d.status === 'late').length;
  const ot = data.reduce((s, d) => s + parseFloat(d.overtime_hours || 0), 0);

  return (
    <div className="animate-up">
      <PageHeader title="My Attendance" subtitle={`${new Date(year, month-1).toLocaleString('default', { month: 'long' })} ${year}`} actions={
        <div className="flex gap-2">
          <select className="input-field w-32" value={month} onChange={e => setMonth(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{new Date(2025,i).toLocaleString('default',{month:'long'})}</option>)}</select>
          <select className="input-field w-28" value={year} onChange={e => setYear(+e.target.value)}>{[2024,2025,2026].map(y=><option key={y} value={y}>{y}</option>)}</select>
        </div>} />
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="Present" value={present} icon="check" color="green" />
        <Stat label="Absent" value={absent} icon="x" color="red" />
        <Stat label="Late" value={late} icon="clock" color="amber" />
        <Stat label="OT Hours" value={ot.toFixed(1)} icon="bolt" color="blue" />
      </div>
      <DataTable loading={loading} empty="No attendance records" columns={[
        { key: 'date', label: 'Date' },
        { key: 'first_in', label: 'In', render: r => r.first_in ? new Date(r.first_in).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
        { key: 'last_out', label: 'Out', render: r => r.last_out ? new Date(r.last_out).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '—' },
        { key: 'total_hours', label: 'Hours', render: r => <span className="font-mono text-[12px]">{r.total_hours || 0}h</span> },
        { key: 'overtime_hours', label: 'OT', render: r => parseFloat(r.overtime_hours) > 0 ? <span className="font-mono text-[12px] text-blue-600">{r.overtime_hours}h</span> : <span className="text-gray-300">—</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
      ]} data={data} />
    </div>
  );
}
