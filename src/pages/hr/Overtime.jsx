import { useState, useEffect } from 'react';
import { DataTable, Stat, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function Overtime() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setLoading(true);
    api.get(`/reports/overtime?month=${month}&year=${year}`)
      .then(r => setData(Array.isArray(r.data) ? r.data : r.data?.data || []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [month, year]);

  const totalHrs = data.reduce((s, r) => s + parseFloat(r.total_ot_hours || r.overtime_hours || 0), 0);

  return (
    <div className="animate-up">
      <PageHeader title="Overtime" subtitle={`${new Date(year,month-1).toLocaleString('default',{month:'long'})} ${year}`} actions={
        <div className="flex gap-2">
          <select className="input-field w-32" value={month} onChange={e => setMonth(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{new Date(2025,i).toLocaleString('default',{month:'long'})}</option>)}</select>
          <select className="input-field w-28" value={year} onChange={e => setYear(+e.target.value)}>{[2024,2025,2026].map(y=><option key={y} value={y}>{y}</option>)}</select>
        </div>}/>
      <div className="grid grid-cols-3 gap-4 mb-6">
        <Stat label="Employees with OT" value={data.length} icon="users" color="blue" />
        <Stat label="Total OT Hours" value={totalHrs.toFixed(1)} icon="clock" color="amber" />
        <Stat label="OT Formula" value="Basic/208 x2" icon="calc" color="gray" sub="Per employee's own basic salary" />
      </div>
      <DataTable loading={loading} empty="No overtime data for this period" columns={[
        {key:'emp_code',label:'Code',render:r=><code className="text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">{r.emp_code}</code>},
        {key:'employee_name',label:'Employee',render:r=><span className="font-medium">{r.employee_name}</span>},
        {key:'ot',label:'OT Hours',render:r=><span className="font-mono text-blue-600 font-semibold">{parseFloat(r.total_ot_hours||r.overtime_hours||0).toFixed(1)}h</span>},
      ]} data={data}/>
    </div>
  );
}
