import { useState, useEffect } from 'react';
import { Badge, DataTable, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function Reports() {
  const [tab, setTab] = useState('attendance');
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());

  useEffect(() => {
    setLoading(true);
    const ep = tab === 'attendance' ? 'attendance-summary' : tab === 'payroll' ? 'payroll-summary' : 'department-overview';
    api.get(`/reports/${ep}?month=${month}&year=${year}`)
      .then(r => {
        const d = r.data;
        setData(Array.isArray(d) ? d : d?.data || []);
      })
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [tab, month, year]);

  const tabs = [{key:'attendance',label:'Attendance'},{key:'payroll',label:'Payroll'},{key:'department',label:'Departments'}];

  return (
    <div className="animate-up">
      <PageHeader title="Reports" subtitle={`${new Date(year,month-1).toLocaleString('default',{month:'long'})} ${year}`} actions={
        <div className="flex gap-2">
          <select className="input-field w-32" value={month} onChange={e=>setMonth(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{new Date(2025,i).toLocaleString('default',{month:'short'})}</option>)}</select>
          <select className="input-field w-28" value={year} onChange={e=>setYear(+e.target.value)}>{[2024,2025,2026].map(y=><option key={y} value={y}>{y}</option>)}</select>
        </div>}/>
      <div className="flex gap-1 mb-6 bg-gray-100 p-1 rounded-lg w-fit">
        {tabs.map(t=><button key={t.key} onClick={()=>setTab(t.key)} className={`px-4 py-2 text-[13px] font-semibold rounded-md transition-all ${tab===t.key?'bg-white shadow-sm text-gray-900':'text-gray-500'}`}>{t.label}</button>)}
      </div>
      <DataTable loading={loading} empty="No data for this period" columns={
        tab==='attendance'?[
          {key:'employee_name',label:'Employee',render:r=><span className="font-medium">{r.employee_name||'—'}</span>},
          {key:'present',label:'Present',render:r=><span className="text-emerald-600 font-semibold">{r.present_days||r.present||0}</span>},
          {key:'absent',label:'Absent',render:r=><span className="text-red-500 font-semibold">{r.absent_days||r.absent||0}</span>},
          {key:'late',label:'Late',render:r=><span className="text-amber-600">{r.late_days||r.late||0}</span>},
        ]:tab==='payroll'?[
          {key:'employee_name',label:'Employee',render:r=><span className="font-medium">{r.employee_name||'—'}</span>},
          {key:'basic_salary',label:'Basic',render:r=><span className="font-mono text-[12px]">{Number(r.basic_salary||0).toLocaleString()}</span>},
          {key:'net_salary',label:'Net',render:r=><span className="font-mono text-[12px] font-bold">{Number(r.net_salary||0).toLocaleString()}</span>},
          {key:'status',label:'Status',render:r=><Badge status={r.status||'draft'}/>},
        ]:[
          {key:'name',label:'Department',render:r=><span className="font-semibold">{r.name||r.department_name||'—'}</span>},
          {key:'employee_count',label:'Employees',render:r=><span className="font-semibold">{r.employee_count||r.total||0}</span>},
        ]
      } data={data}/>
    </div>
  );
}
