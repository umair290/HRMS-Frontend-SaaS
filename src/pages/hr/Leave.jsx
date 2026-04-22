import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Leave() {
  const { user, isMinRole } = useAuth();
  const canManage = isMinRole('supervisor');
  const canApplyForOthers = isMinRole('hr');
  const [data, setData] = useState([]);
  const [emps, setEmps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('');
  const [f, setF] = useState({ employee_id: '', leave_type: 'casual', start_date: '', end_date: '', reason: '' });

  const load = () => {
    setLoading(true);
    api.get('/leave/requests' + (filter ? '?status=' + filter : ''))
      .then(r => setData(Array.isArray(r.data) ? r.data : []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  };

  useEffect(load, [filter]);
  useEffect(() => {
    if (canApplyForOthers) api.get('/employees?limit=500').then(r => setEmps(r.data.data || [])).catch(() => {});
  }, []);

  const apply = async () => {
    if (!f.start_date || !f.end_date || !f.leave_type) {
      return setToast({ message: 'Please fill all required fields', type: 'error' });
    }
    try {
      const payload = { leave_type: f.leave_type, start_date: f.start_date, end_date: f.end_date, reason: f.reason };
      // Only HR+ sends employee_id for others
      if (canApplyForOthers && f.employee_id) payload.employee_id = f.employee_id;
      await api.post('/leave/apply', payload);
      setShow(false);
      setF({ employee_id: '', leave_type: 'casual', start_date: '', end_date: '', reason: '' });
      setToast({ message: 'Leave request submitted', type: 'success' });
      load();
    } catch (e) {
      setToast({ message: e.response?.data?.error || 'Failed to submit', type: 'error' });
    }
  };

  const action = async (id, status) => {
    try {
      await api.patch('/leave/' + id + '/approve', { status });
      setToast({ message: 'Leave ' + status, type: 'success' });
      load();
    } catch (e) {
      setToast({ message: e.response?.data?.error || 'Failed', type: 'error' });
    }
  };

  const pending = data.filter(d => d.status === 'pending').length;

  return (
    <div className="animate-up">
      <PageHeader title="Leave Management"
        subtitle={pending > 0 ? `${pending} pending approval` : 'All requests up to date'}
        actions={<button className="btn-primary" onClick={() => setShow(true)}>+ Apply for Leave</button>} />

      <div className="flex gap-3 mb-5">
        <select className="input-field w-44" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Requests</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      <DataTable loading={loading} empty="No leave requests" columns={[
        { key: 'employee_name', label: 'Employee', render: r => (
          <div>
            <p className="font-medium">{r.employee_name || '—'}</p>
            {r.emp_code && <p className="text-[11px] text-gray-400">{r.emp_code}</p>}
          </div>
        )},
        { key: 'leave_type', label: 'Type', render: r => <span className="capitalize font-medium">{r.leave_type}</span> },
        { key: 'start_date', label: 'From' },
        { key: 'end_date', label: 'To' },
        { key: 'reason', label: 'Reason', render: r => <span className="text-[12px] text-gray-500 truncate block max-w-[200px]">{r.reason || '—'}</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
        ...(canManage ? [{ key: '_', label: '', render: r => r.status === 'pending' ? (
          <div className="flex gap-1.5">
            <button className="btn-primary btn-sm" onClick={() => action(r.id, 'approved')}>Approve</button>
            <button className="btn-danger btn-sm" onClick={() => action(r.id, 'rejected')}>Reject</button>
          </div>
        ) : null }] : []),
      ]} data={data} />

      {/* Apply Modal */}
      <Modal open={show} onClose={() => setShow(false)} title="Apply for Leave">
        <div className="space-y-4">
          {canApplyForOthers && (
            <div>
              <label className="label">Employee (leave blank to apply for yourself)</label>
              <select className="input-field" value={f.employee_id} onChange={e => setF({ ...f, employee_id: e.target.value })}>
                <option value="">Myself</option>
                {emps.map(e => <option key={e.id} value={e.id}>{e.emp_code} — {e.first_name} {e.last_name}</option>)}
              </select>
            </div>
          )}
          <div>
            <label className="label">Leave Type</label>
            <select className="input-field" value={f.leave_type} onChange={e => setF({ ...f, leave_type: e.target.value })}>
              <option value="casual">Casual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="earned">Earned Leave</option>
              <option value="unpaid">Unpaid Leave</option>
              <option value="maternity">Maternity Leave</option>
              <option value="paternity">Paternity Leave</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">From Date</label><input className="input-field" type="date" value={f.start_date} onChange={e => setF({ ...f, start_date: e.target.value })} /></div>
            <div><label className="label">To Date</label><input className="input-field" type="date" value={f.end_date} onChange={e => setF({ ...f, end_date: e.target.value })} /></div>
          </div>
          <div>
            <label className="label">Reason</label>
            <textarea className="input-field" rows={3} value={f.reason} onChange={e => setF({ ...f, reason: e.target.value })} placeholder="Briefly describe the reason..." />
          </div>
          <button className="btn-primary w-full" onClick={apply}>Submit Request</button>
        </div>
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
