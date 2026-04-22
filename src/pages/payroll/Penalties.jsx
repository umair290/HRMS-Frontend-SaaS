import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Penalties() {
  const [data, setData] = useState([]);
  const [emps, setEmps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({ employee_id: '', amount: '', penalty_type: 'manual', reason: '' });

  const load = () => { setLoading(true); api.get('/penalties').then(r => setData(r.data || [])).catch(() => setData([])).finally(() => setLoading(false)); };
  useEffect(() => { load(); api.get('/employees?limit=500').then(r => setEmps(r.data.data || [])).catch(() => {}); }, []);

  const create = async () => {
    if (!f.employee_id || !f.amount) return;
    try { await api.post('/penalties', f); setShow(false); setF({ employee_id: '', amount: '', penalty_type: 'manual', reason: '' }); setToast({ message: 'Penalty issued', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const action = async (id, status) => {
    try { await api.patch('/penalties/' + id, { status }); setToast({ message: status === 'approved' ? 'Penalty approved' : 'Penalty waived', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const total = data.filter(d => d.status === 'approved' || d.status === 'deducted').reduce((s, d) => s + parseFloat(d.amount), 0);

  return (
    <div className="animate-up">
      <PageHeader title="Penalties" subtitle={`${data.filter(d => d.status === 'pending').length} pending approval`} actions={<button className="btn-primary" onClick={() => setShow(true)}>+ Issue Penalty</button>} />

      <DataTable loading={loading} empty="No penalties recorded" columns={[
        { key: 'emp_code', label: 'Code', render: r => <code className="text-[11px] bg-gray-100 px-1.5 py-0.5 rounded">{r.emp_code}</code> },
        { key: 'employee_name', label: 'Employee', render: r => <span className="font-medium">{r.employee_name}</span> },
        { key: 'amount', label: 'Amount', render: r => <span className="font-mono text-[13px] text-red-600 font-semibold">-Rs {Number(r.amount).toLocaleString()}</span> },
        { key: 'penalty_type', label: 'Type', render: r => <span className="text-[12px] capitalize">{(r.penalty_type || '').replace(/_/g, ' ')}</span> },
        { key: 'reason', label: 'Reason', render: r => <span className="text-[12px] text-gray-500 truncate block max-w-[200px]">{r.reason || '—'}</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
        { key: '_', label: '', render: r => r.status === 'pending' ? (
          <div className="flex gap-1.5">
            <button className="btn-primary btn-sm" onClick={() => action(r.id, 'approved')}>Approve</button>
            <button className="btn-ghost btn-sm" onClick={() => action(r.id, 'waived')}>Waive</button>
          </div>
        ) : null },
      ]} data={data} />

      <Modal open={show} onClose={() => setShow(false)} title="Issue Penalty">
        <div className="space-y-4">
          <div><label className="label">Employee</label><select className="input-field" value={f.employee_id} onChange={e => setF({ ...f, employee_id: e.target.value })}>
            <option value="">Select...</option>{emps.map(e => <option key={e.id} value={e.id}>{e.emp_code} — {e.first_name} {e.last_name}</option>)}
          </select></div>
          <div><label className="label">Amount (Rs)</label><input className="input-field" type="number" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value })} /></div>
          <div><label className="label">Type</label><select className="input-field" value={f.penalty_type} onChange={e => setF({ ...f, penalty_type: e.target.value })}>
            <option value="manual">Manual</option><option value="late">Late Arrival</option><option value="absent">Unauthorized Absence</option><option value="policy_violation">Policy Violation</option>
          </select></div>
          <div><label className="label">Reason</label><textarea className="input-field" rows={2} value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })} /></div>
          <button className="btn-danger w-full" onClick={create}>Issue Penalty</button>
        </div>
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
