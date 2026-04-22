import { useState, useEffect } from 'react';
import { Badge, DataTable, Stat, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Payroll() {
  const [records, setRecords] = useState([]);
  const [totals, setTotals] = useState({});
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [year, setYear] = useState(new Date().getFullYear());
  const [running, setRunning] = useState(false);

  const load = () => { setLoading(true); api.get(`/payroll/${month}/${year}`).then(r => { setRecords(r.data.data || []); setTotals(r.data.totals || {}); }).catch(() => {}).finally(() => setLoading(false)); };
  useEffect(load, [month, year]);

  const run = async () => { setRunning(true); try { const { data } = await api.post('/payroll/run', { month, year }); setToast({ message: data.message, type: 'success' }); load(); } catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); } finally { setRunning(false); } };
  const processAll = async () => { await api.post('/payroll/process-all', { month, year }); setToast({ message: 'Processed', type: 'success' }); load(); };
  const payOne = async id => { await api.patch('/payroll/' + id + '/pay'); setToast({ message: 'Paid', type: 'success' }); load(); };

  return (
    <div className="animate-up">
      <PageHeader title="Payroll" subtitle={`${new Date(year, month-1).toLocaleString('default',{month:'long'})} ${year}`} actions={
        <div className="flex gap-2">
          <select className="input-field w-32" value={month} onChange={e => setMonth(+e.target.value)}>{Array.from({length:12},(_,i)=><option key={i+1} value={i+1}>{new Date(2025,i).toLocaleString('default',{month:'long'})}</option>)}</select>
          <select className="input-field w-28" value={year} onChange={e => setYear(+e.target.value)}>{[2024,2025,2026].map(y=><option key={y} value={y}>{y}</option>)}</select>
          {records.length>0&&<button className="btn-secondary" onClick={processAll}>Process All</button>}
          <button className="btn-primary" onClick={run} disabled={running}>{running?'Running...':'Run Payroll'}</button>
        </div>}/>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <Stat label="Employees" value={records.length} icon="users" color="blue" />
        <Stat label="Total Gross" value={'₨'+Number(totals.total_gross||totals.total_basic||0).toLocaleString()} icon="cash" color="green" />
        <Stat label="Deductions" value={'₨'+Number(totals.total_deductions||0).toLocaleString()} icon="down" color="red" />
        <Stat label="Net Payable" value={'₨'+Number(totals.total_net||0).toLocaleString()} icon="cash" color="green" />
      </div>
      <DataTable loading={loading} empty="No payroll records — click 'Run Payroll'" columns={[
        {key:'emp_code',label:'Code',render:r=><code className="text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">{r.emp_code}</code>},
        {key:'employee_name',label:'Employee',render:r=><span className="font-medium">{r.employee_name}</span>},
        {key:'basic_salary',label:'Basic',render:r=><span className="font-mono text-[12px]">₨{Number(r.basic_salary).toLocaleString()}</span>},
        {key:'allowance_total',label:'Allow.',render:r=>r.allowance_total>0?<span className="font-mono text-[12px] text-blue-600">+₨{Number(r.allowance_total).toLocaleString()}</span>:<span className="text-gray-300">—</span>},
        {key:'overtime_pay',label:'OT',render:r=>r.overtime_pay>0?<span className="font-mono text-[12px]">+₨{Number(r.overtime_pay).toLocaleString()}</span>:<span className="text-gray-300">—</span>},
        {key:'commission_pay',label:'Comm.',render:r=>r.commission_pay>0?<span className="font-mono text-[12px]">+₨{Number(r.commission_pay).toLocaleString()}</span>:<span className="text-gray-300">—</span>},
        {key:'deductions',label:'Deduct.',render:r=>r.deductions>0?<span className="font-mono text-[12px] text-red-500">-₨{Number(r.deductions).toLocaleString()}</span>:<span className="text-gray-300">—</span>},
        {key:'net_salary',label:'Net',render:r=><span className="font-mono text-[13px] font-bold">Rs {Number(r.net_salary).toLocaleString()}</span>},
        {key:'status',label:'Status',render:r=><Badge status={r.status}/>},
        {key:'_',label:'',render:r=>(
          <div className="flex gap-1.5">
            <button className="btn-ghost btn-sm" onClick={()=>window.open((import.meta.env.VITE_API_URL||'')+'/api/payslip/'+r.id+'/html?token='+localStorage.getItem('hrms_token'),'_blank')}>Payslip</button>
            {r.status!=='paid'&&<button className="btn-primary btn-sm" onClick={()=>payOne(r.id)}>Pay</button>}
          </div>
        )},
      ]} data={records}/>
      <Toast message={toast?.message} type={toast?.type} onClose={()=>setToast(null)}/>
    </div>
  );
}
