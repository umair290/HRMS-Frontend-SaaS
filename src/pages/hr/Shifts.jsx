import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Shifts() {
  const [shifts, setShifts] = useState([]);
  const [emps, setEmps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [edit, setEdit] = useState(null);
  const [assign, setAssign] = useState(null);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({ name: '', start_time: '09:00', end_time: '18:00', grace_minutes: 15 });
  const [ef, setEf] = useState({});
  const [selEmps, setSelEmps] = useState([]);
  const [effFrom, setEffFrom] = useState(new Date().toISOString().split('T')[0]);
  const [assignments, setAssignments] = useState([]);

  const load = () => { setLoading(true); api.get('/shifts').then(r => setShifts(r.data || [])).catch(() => setShifts([])).finally(() => setLoading(false)); };
  useEffect(() => { load(); api.get('/employees?limit=500').then(r => setEmps(r.data.data || [])).catch(() => {}); }, []);

  const add = async () => {
    if (!f.name) return;
    try { await api.post('/shifts', f); setShow(false); setF({ name: '', start_time: '09:00', end_time: '18:00', grace_minutes: 15 }); setToast({ message: 'Shift created', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const openEdit = (s) => { setEdit(s); setEf({ name: s.name, start_time: s.start_time, end_time: s.end_time, grace_minutes: s.grace_minutes, is_active: s.is_active }); };

  const saveEdit = async () => {
    try { await api.patch('/shifts/' + edit.id, ef); setEdit(null); setToast({ message: 'Shift updated', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const openAssign = async (s) => {
    setAssign(s); setSelEmps([]);
    try { const { data } = await api.get('/shifts/' + s.id + '/assignments'); setAssignments(data || []); } catch { setAssignments([]); }
  };

  const doAssign = async () => {
    if (!selEmps.length) return;
    try { await api.put('/shifts/' + assign.id + '/assign', { employee_ids: selEmps, effective_from: effFrom }); setToast({ message: selEmps.length + ' employees assigned', type: 'success' }); openAssign(assign); setSelEmps([]); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const toggleSel = id => setSelEmps(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);

  return (
    <div className="animate-up">
      <PageHeader title="Shifts" subtitle={`${shifts.length} configured`} actions={<button className="btn-primary" onClick={() => setShow(true)}>+ Add Shift</button>} />
      <DataTable loading={loading} columns={[
        { key: 'name', label: 'Shift', render: r => <span className="font-semibold">{r.name}</span> },
        { key: 'start_time', label: 'Start', render: r => <span className="font-mono text-[12px]">{r.start_time}</span> },
        { key: 'end_time', label: 'End', render: r => <span className="font-mono text-[12px]">{r.end_time}</span> },
        { key: 'grace_minutes', label: 'Grace', render: r => <span>{r.grace_minutes} min</span> },
        { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
        { key: '_', label: '', render: r => (
          <div className="flex gap-1.5">
            <button className="btn-ghost btn-sm" onClick={() => openEdit(r)}>Edit</button>
            <button className="btn-secondary btn-sm" onClick={() => openAssign(r)}>Assign</button>
          </div>
        )},
      ]} data={shifts} />

      {/* Add */}
      <Modal open={show} onClose={() => setShow(false)} title="Add Shift">
        <div className="space-y-4">
          <div><label className="label">Shift Name</label><input className="input-field" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Morning" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Start Time</label><input className="input-field" type="time" value={f.start_time} onChange={e => setF({ ...f, start_time: e.target.value })} /></div>
            <div><label className="label">End Time</label><input className="input-field" type="time" value={f.end_time} onChange={e => setF({ ...f, end_time: e.target.value })} /></div>
          </div>
          <div><label className="label">Grace Minutes</label><input className="input-field w-32" type="number" value={f.grace_minutes} onChange={e => setF({ ...f, grace_minutes: +e.target.value })} /></div>
          <button className="btn-primary w-full" onClick={add}>Create Shift</button>
        </div>
      </Modal>

      {/* Edit */}
      <Modal open={!!edit} onClose={() => setEdit(null)} title={`Edit — ${edit?.name}`}>
        {edit && <div className="space-y-4">
          <div><label className="label">Name</label><input className="input-field" value={ef.name} onChange={e => setEf({ ...ef, name: e.target.value })} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="label">Start</label><input className="input-field" type="time" value={ef.start_time} onChange={e => setEf({ ...ef, start_time: e.target.value })} /></div>
            <div><label className="label">End</label><input className="input-field" type="time" value={ef.end_time} onChange={e => setEf({ ...ef, end_time: e.target.value })} /></div>
          </div>
          <div><label className="label">Grace</label><input className="input-field w-32" type="number" value={ef.grace_minutes} onChange={e => setEf({ ...ef, grace_minutes: +e.target.value })} /></div>
          <label className="flex items-center gap-2 text-[13px] cursor-pointer">
            <button onClick={() => setEf({ ...ef, is_active: !ef.is_active })} className={`relative w-10 h-[22px] rounded-full transition-colors ${ef.is_active ? 'bg-emerald-500' : 'bg-gray-200'}`}>
              <span className={`absolute top-[3px] w-4 h-4 bg-white rounded-full shadow transition-all ${ef.is_active ? 'left-[22px]' : 'left-[3px]'}`} />
            </button>
            Active
          </label>
          <button className="btn-primary w-full" onClick={saveEdit}>Save Changes</button>
        </div>}
      </Modal>

      {/* Assign Employees */}
      <Modal open={!!assign} onClose={() => setAssign(null)} title={`Assign Employees — ${assign?.name}`} wide>
        {assign && <div className="space-y-4">
          {assignments.length > 0 && <div>
            <p className="text-[12px] font-bold text-gray-400 uppercase mb-2">Currently Assigned</p>
            <div className="card overflow-hidden">
              {assignments.map(a => <div key={a.id} className="flex items-center justify-between px-4 py-2.5 border-b border-gray-50 text-[13px]">
                <span className="font-medium">{a.employee_name} <code className="text-[10px] bg-gray-100 px-1 py-0.5 rounded ml-1">{a.emp_code}</code></span>
                <span className="text-gray-400 text-[11px]">From {a.effective_from}</span>
              </div>)}
            </div>
          </div>}
          <div><label className="label">Effective From</label><input className="input-field w-44" type="date" value={effFrom} onChange={e => setEffFrom(e.target.value)} /></div>
          <p className="text-[12px] text-gray-500">{selEmps.length} selected</p>
          <div className="max-h-60 overflow-y-auto card">
            {emps.map(e => (
              <label key={e.id} className="flex items-center gap-3 px-4 py-2.5 border-b border-gray-50 cursor-pointer hover:bg-gray-50">
                <input type="checkbox" checked={selEmps.includes(e.id)} onChange={() => toggleSel(e.id)} className="w-4 h-4 accent-blue-600" />
                <span className="text-[13px] flex-1">{e.emp_code} — {e.first_name} {e.last_name}</span>
              </label>
            ))}
          </div>
          <button className="btn-primary w-full" onClick={doAssign} disabled={!selEmps.length}>Assign {selEmps.length} Employees</button>
        </div>}
      </Modal>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
