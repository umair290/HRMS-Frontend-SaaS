import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

const LEVELS = ['intern','junior','mid','senior','lead','manager','senior_manager','director','vp','c_level','owner'];
const blank = { first_name: '', last_name: '', email: '', phone: '', department_id: '', designation: '', basic_salary: 50000, supervisor_id: '', pay_type: 'salaried', commission_rate: 0, commission_target: 0, commission_structure: 'flat', employee_level: 'mid', badge_number: '', national_id: '', date_of_birth: '', gender: '', bank_name: '', bank_account: '' };

export default function Employees() {
  const [emps, setEmps] = useState([]);
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [showAllowance, setShowAllowance] = useState(null);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState(blank);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('active');

  // Allowance state
  const [alTypes, setAlTypes] = useState([]);
  const [empAllowances, setEmpAllowances] = useState([]);
  const [newAl, setNewAl] = useState({ allowance_type_id: '', amount: '' });

  const load = () => { setLoading(true); api.get(`/employees?status=${statusFilter}&search=${search}&limit=200`).then(r => setEmps(r.data.data || [])).finally(() => setLoading(false)); };
  useEffect(load, [search, statusFilter]);
  useEffect(() => { api.get('/departments').then(r => setDepts(r.data)).catch(() => {}); }, []);

  const add = async () => {
    if (!f.first_name || !f.last_name) return;
    try { await api.post('/employees', f); setShow(false); setF(blank); setToast({ message: 'Employee added', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const openAllowances = async (emp) => {
    setShowAllowance(emp);
    try { const [types, assigned] = await Promise.all([api.get('/allowances/types'), api.get('/allowances/employee/' + emp.id)]);
      setAlTypes(types.data); setEmpAllowances(assigned.data);
    } catch { setAlTypes([]); setEmpAllowances([]); }
  };

  const addAllowance = async () => {
    if (!newAl.allowance_type_id || !newAl.amount) return;
    await api.post('/allowances/employee/' + showAllowance.id, newAl);
    setNewAl({ allowance_type_id: '', amount: '' });
    const { data } = await api.get('/allowances/employee/' + showAllowance.id);
    setEmpAllowances(data);
    setToast({ message: 'Allowance added', type: 'success' });
  };

  const removeAllowance = async (id) => {
    await api.delete('/allowances/' + id);
    setEmpAllowances(prev => prev.filter(a => a.id !== id));
  };

  const [editEmp, setEditEmp] = useState(null);
  const [editForm, setEditForm] = useState({});

  const openEdit = (emp) => {
    setEditEmp(emp);
    setEditForm({ first_name: emp.first_name, last_name: emp.last_name, email: emp.email || '', phone: emp.phone || '', department_id: emp.department_id || '', designation: emp.designation || '', basic_salary: emp.basic_salary, supervisor_id: emp.supervisor_id || '', pay_type: emp.pay_type || 'salaried', commission_rate: emp.commission_rate || 0, commission_target: emp.commission_target || 0, employee_level: emp.employee_level || 'mid', status: emp.status, badge_number: emp.badge_number || '', national_id: emp.national_id || '', bank_name: emp.bank_name || '', bank_account: emp.bank_account || '', emergency_contact_name: emp.emergency_contact_name || '', emergency_contact_phone: emp.emergency_contact_phone || '' });
  };

  const saveEdit = async () => {
    try { await api.patch('/employees/' + editEmp.id, editForm); setEditEmp(null); setToast({ message: 'Employee updated', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const total = emps.length;

  return (
    <div className="animate-up">
      <PageHeader title="Employees" subtitle={`${total} records`} actions={<button className="btn-primary" onClick={() => setShow(true)}>+ Add Employee</button>} />

      <div className="flex gap-3 mb-5">
        <input className="input-field w-72" placeholder="Search by name, code, email..." value={search} onChange={e => setSearch(e.target.value)} />
        <select className="input-field w-40" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="active">Active</option><option value="inactive">Inactive</option><option value="terminated">Terminated</option>
        </select>
      </div>

      <DataTable loading={loading} columns={[
        { key: 'emp_code', label: 'Code', render: r => <code className="text-[11px] bg-gray-100 px-1.5 py-0.5 rounded font-semibold">{r.emp_code}</code> },
        { key: 'name', label: 'Employee', render: r => <div><p className="font-semibold">{r.first_name} {r.last_name}</p><p className="text-[11px] text-gray-400">{r.email}</p></div> },
        { key: 'designation', label: 'Role' },
        { key: 'employee_level', label: 'Level', render: r => <span className="text-[12px] capitalize">{(r.employee_level || 'mid').replace(/_/g, ' ')}</span> },
        { key: 'department_name', label: 'Dept', render: r => <span className="text-[12px]">{r.department_name || '—'}</span> },
        { key: 'pay_type', label: 'Pay Type', render: r => <Badge status={r.pay_type || 'salaried'} /> },
        { key: 'basic_salary', label: 'Basic', render: r => <span className="font-mono text-[12px]">Rs {Number(r.basic_salary).toLocaleString()}</span> },
        { key: 'status', label: 'Status', render: r => <Badge status={r.status} /> },
        { key: '_', label: '', render: r => (
          <div className="flex gap-1.5">
            <button className="btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); openEdit(r); }}>Edit</button>
            <button className="btn-ghost btn-sm" onClick={(e) => { e.stopPropagation(); openAllowances(r); }}>Allowances</button>
          </div>
        )},
      ]} data={emps} />

      {/* Add Employee Modal */}
      <Modal open={show} onClose={() => setShow(false)} title="Add Employee" wide>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">First Name *</label><input className="input-field" value={f.first_name} onChange={e => setF({ ...f, first_name: e.target.value })} /></div>
            <div><label className="label">Last Name *</label><input className="input-field" value={f.last_name} onChange={e => setF({ ...f, last_name: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Email</label><input className="input-field" type="email" value={f.email} onChange={e => setF({ ...f, email: e.target.value })} /></div>
            <div><label className="label">Phone</label><input className="input-field" value={f.phone} onChange={e => setF({ ...f, phone: e.target.value })} /></div>
          </div>
          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">Department</label><select className="input-field" value={f.department_id} onChange={e => setF({ ...f, department_id: e.target.value })}>
              <option value="">Select...</option>{depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select></div>
            <div><label className="label">Designation</label><input className="input-field" value={f.designation} onChange={e => setF({ ...f, designation: e.target.value })} /></div>
            <div><label className="label">Level</label><select className="input-field" value={f.employee_level} onChange={e => setF({ ...f, employee_level: e.target.value })}>
              {LEVELS.map(l => <option key={l} value={l}>{l.replace(/_/g, ' ')}</option>)}
            </select></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Basic Salary (₨)</label><input className="input-field" type="number" value={f.basic_salary} onChange={e => setF({ ...f, basic_salary: Number(e.target.value) })} /></div>
            <div><label className="label">Reports To</label><select className="input-field" value={f.supervisor_id} onChange={e => setF({ ...f, supervisor_id: e.target.value })}>
              <option value="">None (Top Level)</option>{emps.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select></div>
          </div>

          {/* Pay Type */}
          <div><label className="label">Pay Type</label><select className="input-field" value={f.pay_type} onChange={e => setF({ ...f, pay_type: e.target.value })}>
            <option value="salaried">Salaried (Non-Commission)</option><option value="commissioned">Commission Only</option><option value="salaried_plus_commission">Salary + Commission</option>
          </select></div>

          {(f.pay_type === 'commissioned' || f.pay_type === 'salaried_plus_commission') && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 space-y-3">
              <p className="text-[12px] font-bold text-amber-800 uppercase tracking-wide">Commission Settings</p>
              <div className="grid grid-cols-3 gap-3">
                <div><label className="text-[11px] font-semibold text-amber-700">Rate (%)</label><input className="input-field" type="number" step="0.5" value={f.commission_rate} onChange={e => setF({ ...f, commission_rate: Number(e.target.value) })} /></div>
                <div><label className="text-[11px] font-semibold text-amber-700">Target (₨)</label><input className="input-field" type="number" value={f.commission_target} onChange={e => setF({ ...f, commission_target: Number(e.target.value) })} /></div>
                <div><label className="text-[11px] font-semibold text-amber-700">Structure</label><select className="input-field" value={f.commission_structure} onChange={e => setF({ ...f, commission_structure: e.target.value })}>
                  <option value="flat">Flat</option><option value="tiered">Tiered</option><option value="accelerated">Accelerated</option>
                </select></div>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-3">
            <div><label className="label">National ID</label><input className="input-field" value={f.national_id} onChange={e => setF({ ...f, national_id: e.target.value })} /></div>
            <div><label className="label">Date of Birth</label><input className="input-field" type="date" value={f.date_of_birth} onChange={e => setF({ ...f, date_of_birth: e.target.value })} /></div>
            <div><label className="label">Badge Number</label><input className="input-field" value={f.badge_number} onChange={e => setF({ ...f, badge_number: e.target.value })} placeholder="For biometric" /></div>
          </div>

          <button className="btn-primary w-full" onClick={add}>Add Employee</button>
        </div>
      </Modal>

      {/* Allowances Modal */}
      <Modal open={!!showAllowance} onClose={() => setShowAllowance(null)} title={`Allowances — ${showAllowance?.first_name} ${showAllowance?.last_name}`} wide>
        <p className="text-[12px] text-gray-500 mb-4">Each employee can have multiple allowances. These are included in monthly payroll automatically.</p>

        {empAllowances.length > 0 && (
          <div className="card overflow-hidden mb-4">
            <table className="w-full text-[13px]">
              <thead><tr className="border-b border-gray-100 bg-gray-50/50">
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">Type</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">Amount</th>
                <th className="text-left px-4 py-2.5 text-[11px] font-bold text-gray-400 uppercase">Frequency</th>
                <th className="px-4 py-2.5"></th>
              </tr></thead>
              <tbody>{empAllowances.map(a => (
                <tr key={a.id} className="border-b border-gray-50">
                  <td className="px-4 py-2.5 font-medium">{a.allowance_name}</td>
                  <td className="px-4 py-2.5 font-mono">₨{Number(a.amount).toLocaleString()}</td>
                  <td className="px-4 py-2.5 capitalize text-gray-500">{a.frequency}</td>
                  <td className="px-4 py-2.5"><button className="text-red-500 text-[12px] font-medium hover:underline" onClick={() => removeAllowance(a.id)}>Remove</button></td>
                </tr>
              ))}</tbody>
            </table>
            <div className="px-4 py-2.5 border-t border-gray-100 bg-gray-50/50 text-[12px] font-semibold text-gray-600">
              Monthly Total: ₨{empAllowances.filter(a => a.frequency === 'monthly').reduce((s, a) => s + parseFloat(a.amount), 0).toLocaleString()}
            </div>
          </div>
        )}

        <div className="flex gap-3 items-end">
          <div className="flex-1"><label className="label">Allowance Type</label><select className="input-field" value={newAl.allowance_type_id} onChange={e => setNewAl({ ...newAl, allowance_type_id: e.target.value })}>
            <option value="">Select type...</option>{alTypes.map(t => <option key={t.id} value={t.id}>{t.name}</option>)}
          </select></div>
          <div className="w-40"><label className="label">Amount (₨)</label><input className="input-field" type="number" value={newAl.amount} onChange={e => setNewAl({ ...newAl, amount: e.target.value })} /></div>
          <button className="btn-primary" onClick={addAllowance}>+ Add</button>
        </div>

        {alTypes.length === 0 && <p className="text-[12px] text-amber-600 mt-3">No allowance types defined yet. Go to Payroll &rarr; Allowances to create types first.</p>}
      </Modal>

      {/* Edit Employee Modal */}
      <Modal open={!!editEmp} onClose={() => setEditEmp(null)} title={editEmp ? `Edit — ${editEmp.first_name} ${editEmp.last_name} (${editEmp.emp_code})` : ''} wide>
        {editEmp && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">First Name</label><input className="input-field" value={editForm.first_name} onChange={e => setEditForm({ ...editForm, first_name: e.target.value })} /></div>
              <div><label className="label">Last Name</label><input className="input-field" value={editForm.last_name} onChange={e => setEditForm({ ...editForm, last_name: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Email</label><input className="input-field" value={editForm.email} onChange={e => setEditForm({ ...editForm, email: e.target.value })} /></div>
              <div><label className="label">Phone</label><input className="input-field" value={editForm.phone} onChange={e => setEditForm({ ...editForm, phone: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label">Department</label><select className="input-field" value={editForm.department_id} onChange={e => setEditForm({ ...editForm, department_id: e.target.value })}><option value="">Select...</option>{depts.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}</select></div>
              <div><label className="label">Designation</label><input className="input-field" value={editForm.designation} onChange={e => setEditForm({ ...editForm, designation: e.target.value })} /></div>
              <div><label className="label">Level</label><select className="input-field" value={editForm.employee_level} onChange={e => setEditForm({ ...editForm, employee_level: e.target.value })}>{LEVELS.map(l => <option key={l} value={l}>{l.replace(/_/g,' ')}</option>)}</select></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label">Basic Salary</label><input className="input-field" type="number" value={editForm.basic_salary} onChange={e => setEditForm({ ...editForm, basic_salary: +e.target.value })} /></div>
              <div><label className="label">Status</label><select className="input-field" value={editForm.status} onChange={e => setEditForm({ ...editForm, status: e.target.value })}><option value="active">Active</option><option value="inactive">Inactive</option><option value="terminated">Terminated</option></select></div>
              <div><label className="label">Badge Number</label><input className="input-field" value={editForm.badge_number} onChange={e => setEditForm({ ...editForm, badge_number: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div><label className="label">National ID</label><input className="input-field" value={editForm.national_id} onChange={e => setEditForm({ ...editForm, national_id: e.target.value })} /></div>
              <div><label className="label">Bank Name</label><input className="input-field" value={editForm.bank_name} onChange={e => setEditForm({ ...editForm, bank_name: e.target.value })} /></div>
              <div><label className="label">Bank Account</label><input className="input-field" value={editForm.bank_account} onChange={e => setEditForm({ ...editForm, bank_account: e.target.value })} /></div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label">Emergency Contact</label><input className="input-field" value={editForm.emergency_contact_name} onChange={e => setEditForm({ ...editForm, emergency_contact_name: e.target.value })} /></div>
              <div><label className="label">Emergency Phone</label><input className="input-field" value={editForm.emergency_contact_phone} onChange={e => setEditForm({ ...editForm, emergency_contact_phone: e.target.value })} /></div>
            </div>
            <button className="btn-primary w-full" onClick={saveEdit}>Save Changes</button>
          </div>
        )}
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
