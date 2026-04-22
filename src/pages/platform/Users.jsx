import { useState, useEffect } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Users() {
  const { user: me } = useAuth();
  const isSuper = me?.role === 'super_admin';
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
  const [emps, setEmps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [reset, setReset] = useState(null);
  const [toast, setToast] = useState(null);
  const [filter, setFilter] = useState('');
  const [rpw, setRpw] = useState('');
  const [f, setF] = useState({ email: '', name: '', role: 'employee', tenant_id: '', employee_id: '', password: '' });

  const load = () => { setLoading(true); api.get('/users' + (filter ? '?tenant_id=' + filter : '')).then(r => setUsers(r.data)).finally(() => setLoading(false)); };
  useEffect(load, [filter]);
  useEffect(() => {
    if (isSuper) api.get('/tenants').then(r => setTenants(r.data)).catch(() => {});
    api.get('/employees?limit=500').then(r => setEmps(r.data.data || [])).catch(() => {});
  }, []);

  const create = async () => {
    if (!f.email || !f.role) return setToast({ message: 'Email and role required', type: 'error' });
    try {
      const p = { ...f }; if (!isSuper) delete p.tenant_id;
      const { data } = await api.post('/users', p);
      setShow(false); setF({ email: '', name: '', role: 'employee', tenant_id: '', employee_id: '', password: '' });
      setToast({ message: `Created ${data.email} — password: ${data.initial_password}`, type: 'success' }); load();
    } catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const doReset = async () => {
    try {
      const { data } = await api.post('/users/' + reset.id + '/reset-password', { new_password: rpw || undefined });
      setReset(null); setRpw('');
      setToast({ message: `Password reset to: ${data.new_password}`, type: 'success' }); load();
    } catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const toggleActive = async u => {
    if (u.role === 'super_admin') return;
    u.is_active ? await api.delete('/users/' + u.id) : await api.patch('/users/' + u.id, { is_active: true });
    setToast({ message: u.is_active ? 'Deactivated' : 'Activated', type: 'success' }); load();
  };

  return (
    <div className="animate-up">
      <PageHeader title="User Accounts" subtitle="Manage login credentials and access" actions={<button className="btn-primary" onClick={() => setShow(true)}>+ Create User</button>} />

      {isSuper && tenants.length > 0 && (
        <div className="mb-5"><select className="input-field w-64" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Companies</option>{tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
        </select></div>
      )}

      <DataTable loading={loading} columns={[
        { key: 'name', label: 'User', render: r => <div><p className="font-semibold text-[13px]">{r.name}</p><p className="text-[11px] text-gray-400">{r.email}</p></div> },
        { key: 'role', label: 'Role', render: r => <Badge status={r.role} /> },
        ...(isSuper ? [{ key: 'tenant_name', label: 'Company', render: r => <span className="text-[12px] text-gray-500">{r.tenant_name || 'Platform'}</span> }] : []),
        { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
        { key: 'must_change_password', label: 'PW Status', render: r => r.must_change_password ? <span className="text-[11px] text-amber-600 font-semibold">Must change</span> : <span className="text-[11px] text-gray-400">Set</span> },
        { key: 'login_count', label: 'Logins', render: r => <span className="font-mono text-[12px]">{r.login_count || 0}</span> },
        { key: 'last_login_at', label: 'Last Login', render: r => <span className="text-[12px] text-gray-400">{r.last_login_at ? new Date(r.last_login_at).toLocaleDateString() : 'Never'}</span> },
        { key: '_', label: '', render: r => r.role === 'super_admin' ? null : (
          <div className="flex gap-1.5">
            <button className="btn-secondary btn-sm" onClick={() => { setReset(r); setRpw(''); }}>Reset PW</button>
            <button className={`${r.is_active ? 'btn-ghost' : 'btn-primary'} btn-sm`} onClick={() => toggleActive(r)}>{r.is_active ? 'Disable' : 'Enable'}</button>
          </div>
        )},
      ]} data={users} />

      <Modal open={show} onClose={() => setShow(false)} title="Create User Account">
        <div className="space-y-4">
          {isSuper && <div><label className="label">Company</label><select className="input-field" value={f.tenant_id} onChange={e => setF({ ...f, tenant_id: e.target.value })}>
            <option value="">Platform Level</option>{tenants.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select></div>}
          <div><label className="label">Email *</label><input className="input-field" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} placeholder="user@company.com" /></div>
          <div><label className="label">Full Name</label><input className="input-field" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="John Smith" /></div>
          <div><label className="label">Role *</label><select className="input-field" value={f.role} onChange={e => setF({ ...f, role: e.target.value })}>
            {isSuper && <option value="super_admin">Super Admin</option>}
            <option value="company_admin">Company Admin</option><option value="hr">HR Manager</option>
            <option value="supervisor">Supervisor</option><option value="employee">Employee</option>
          </select></div>
          <div><label className="label">Link to Employee</label><select className="input-field" value={f.employee_id} onChange={e => setF({ ...f, employee_id: e.target.value })}>
            <option value="">None</option>{emps.map(e => <option key={e.id} value={e.id}>{e.emp_code} — {e.first_name} {e.last_name}</option>)}
          </select></div>
          <div><label className="label">Initial Password</label><input className="input-field" value={f.password} onChange={e => setF({ ...f, password: e.target.value })} placeholder="Default: ChangeMe@2025" /></div>
          <div className="bg-gray-50 rounded-lg p-3 text-[12px] text-gray-500">User will be <strong>forced to change password</strong> on first login.</div>
          <button className="btn-primary w-full" onClick={create}>Create Account</button>
        </div>
      </Modal>

      <Modal open={!!reset} onClose={() => setReset(null)} title={`Reset Password — ${reset?.name || ''}`}>
        <div className="space-y-4">
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 text-[13px] text-amber-800">This resets the password for <strong>{reset?.email}</strong>. They must set a new one on next login.</div>
          <div><label className="label">New Password</label><input className="input-field" value={rpw} onChange={e => setRpw(e.target.value)} placeholder="Default: ChangeMe@2025" /></div>
          <button className="btn-danger w-full" onClick={doReset}>Reset Password</button>
        </div>
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
