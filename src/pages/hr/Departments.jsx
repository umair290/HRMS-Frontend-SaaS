import { useState, useEffect } from 'react';
import { DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Departments() {
  const [depts, setDepts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [toast, setToast] = useState(null);
  const [name, setName] = useState('');

  const load = () => { setLoading(true); api.get('/departments').then(r => setDepts(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const add = async () => {
    if (!name) return;
    await api.post('/departments', { name }); setName(''); setShow(false);
    setToast({ message: 'Department created', type: 'success' }); load();
  };

  return (
    <div className="animate-up">
      <PageHeader title="Departments" subtitle={`${depts.length} departments`} actions={<button className="btn-primary" onClick={() => setShow(true)}>+ Add Department</button>} />
      <DataTable loading={loading} columns={[
        { key: 'name', label: 'Department', render: r => <span className="font-semibold">{r.name}</span> },
        { key: 'employee_count', label: 'Employees', render: r => <span className="font-mono text-[12px]">{r.employee_count || 0}</span> },
        { key: 'created_at', label: 'Created', render: r => <span className="text-[12px] text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span> },
      ]} data={depts} />
      <Modal open={show} onClose={() => setShow(false)} title="Add Department">
        <div className="space-y-4">
          <div><label className="label">Department Name</label><input className="input-field" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Engineering" /></div>
          <button className="btn-primary w-full" onClick={add}>Create</button>
        </div>
      </Modal>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
