import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Increments() {
  const [data, setData] = useState([]);
  const [emps, setEmps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({ employee_id: '', new_salary: '', reason: '', type: 'manual', effective_date: new Date().toISOString().split('T')[0] });
  const [bulk, setBulk] = useState({ percentage: 5, reason: 'Annual increment', effective_date: new Date().toISOString().split('T')[0], selected: [] });

  const load = () => { setLoading(true); api.get('/increments').then(r => setData(r.data || [])).catch(() => setData([])).finally(() => setLoading(false)); };
  useEffect(() => { load(); api.get('/employees?limit=500').then(r => setEmps(r.data.data || [])).catch(() => {}); }, []);

  const create = async () => {
    if (!f.employee_id || !f.new_salary) return;
    try { await api.post('/increments', f); setShow(false); setToast({ message: 'Increment created', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const approve = async (id, status) => {
    try { await api.patch(`/increments/${id}/approve`, { status }); setToast({ message: status === 'approved' ? 'Applied to salary' : 'Rejected', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const runBulk = async () => {
    if (!bulk.selected.length || !bulk.percentage) return;
    try { const { data } = await api.post('/increments/bulk', { employee_ids: bulk.selected, percentage: bulk.percentage, reason: bulk.reason, effective_date: bulk.effective_date }); setShowBulk(false); setToast({ message: data.message, type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const toggleBulkSelect = (id) => setBulk(prev => ({ ...prev, selected: prev.selected.includes(id) ? prev.selected.filter(x => x !== id) : [...prev.selected, id] }));
  const selectAll = () => setBulk(prev => ({ ...prev, selected: prev.selected.length === emps.length ? [] : emps.map(e => e.id) }));

  const selectedEmp = emps.find(e => e.id === f.employee_id);

  return (
    <div className="animate-up">
      <PageHeader title="Salary Increments" subtitle="Manage salary changes and promotions" actions={
        <div className="flex gap-2">
          <button className="btn-secondary" onClick={() => setShowBulk(true)}>Bulk Increment</button>
          <button className="btn-primary" onClick={() => setShow(true)}>+ New Increment</button>
        </div>} />

      <DataTable loading={loading} empty="No increment records" columns={[
        { key: 'emp_code', label: 'Code', render: r => <code className="text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">{r.emp_code}</code> },
        { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
        { key: 'previous_salary', label: 'Previous', render: r => <span className="font-mono text-[12px] text-gray-500">Rs {Number(r.previous_salary).toLocaleString()}</span> },
        { key: 'new_salary', label: 'New', render: r => <span className="font-mono text-[12px] font-bold">Rs {Number(r.new_salary).toLocaleString()}</span> },
        { key: 'increment_amount', label: 'Change', render: r => <span className={`font-mono text-[12px] font-semibold ${r.increment_amount >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>{r.increment_amount >= 0 ? '+' : ''}Rs {Number(r.increment_amount).toLocaleString()} ({r.increment_percentage}%)</span> },
        { key: 'type', label: 'Type', render: r => <span className="text-[12px] capitalize">{r.type}</span> },
        { key: 'effective_date', label: 'Effective' },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
        { key: '_', label: '', render: r => r.status === 'pending' ? (
          <div className="flex gap-1.5">
            <button className="btn-primary btn-sm" onClick={() => approve(r.id, 'approved')}>Apply</button>
            <button className="btn-ghost btn-sm text-red-500" onClick={() => approve(r.id, 'rejected')}>Reject</button>
          </div>
        ) : null },
      ]} data={data} />

      {/* Single Increment */}
      <Modal open={show} onClose={() => setShow(false)} title="New Salary Increment">
        <div className="space-y-4">
          <div><label className="label">Employee</label><select className="input-field" value={f.employee_id} onChange={e => setF({ ...f, employee_id: e.target.value })}>
            <option value="">Select...</option>{emps.map(e => <option key={e.id} value={e.id}>{e.emp_code} — {e.first_name} {e.last_name} (Rs {Number(e.basic_salary).toLocaleString()})</option>)}
          </select></div>
          {selectedEmp && <div className="bg-gray-50 rounded-lg p-3 text-[13px]">Current salary: <strong className="font-mono">Rs {Number(selectedEmp.basic_salary).toLocaleString()}</strong></div>}
          <div><label className="label">New Salary</label><input className="input-field" type="number" value={f.new_salary} onChange={e => setF({ ...f, new_salary: e.target.value })} /></div>
          <div><label className="label">Type</label><select className="input-field" value={f.type} onChange={e => setF({ ...f, type: e.target.value })}>
            <option value="manual">Manual</option><option value="annual">Annual</option><option value="promotion">Promotion</option><option value="performance">Performance</option><option value="adjustment">Adjustment</option>
          </select></div>
          <div><label className="label">Effective Date</label><input className="input-field" type="date" value={f.effective_date} onChange={e => setF({ ...f, effective_date: e.target.value })} /></div>
          <div><label className="label">Reason</label><textarea className="input-field" rows={2} value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })} /></div>
          <button className="btn-primary w-full" onClick={create}>Create Increment</button>
        </div>
      </Modal>

      {/* Bulk Increment */}
      <Modal open={showBulk} onClose={() => setShowBulk(false)} title="Bulk Salary Increment" wide>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Percentage (%)</label><input className="input-field" type="number" step="0.5" value={bulk.percentage} onChange={e => setBulk({ ...bulk, percentage: +e.target.value })} /></div>
            <div><label className="label">Effective Date</label><input className="input-field" type="date" value={bulk.effective_date} onChange={e => setBulk({ ...bulk, effective_date: e.target.value })} /></div>
            <div><label className="label">Reason</label><input className="input-field" value={bulk.reason} onChange={e => setBulk({ ...bulk, reason: e.target.value })} /></div>
          </div>
          <div className="flex justify-between items-center"><p className="text-[13px] text-gray-500">{bulk.selected.length} of {emps.length} selected</p><button className="btn-ghost btn-sm" onClick={selectAll}>{bulk.selected.length === emps.length ? 'Deselect All' : 'Select All'}</button></div>
          <div className="max-h-60 overflow-y-auto card">
            {emps.map(e => (
              <label key={e.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-50 cursor-pointer hover:bg-gray-50">
                <input type="checkbox" checked={bulk.selected.includes(e.id)} onChange={() => toggleBulkSelect(e.id)} className="w-4 h-4 accent-blue-600" />
                <span className="text-[13px] font-medium flex-1">{e.emp_code} — {e.first_name} {e.last_name}</span>
                <span className="font-mono text-[12px] text-gray-500">Rs {Number(e.basic_salary).toLocaleString()}</span>
                <span className="font-mono text-[12px] text-emerald-600">+{bulk.percentage}% = Rs {Math.round(parseFloat(e.basic_salary) * (1 + bulk.percentage / 100)).toLocaleString()}</span>
              </label>
            ))}
          </div>
          <button className="btn-primary w-full" onClick={runBulk}>Apply {bulk.percentage}% to {bulk.selected.length} employees</button>
        </div>
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
