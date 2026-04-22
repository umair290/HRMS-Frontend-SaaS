import { useState, useEffect } from 'react';
import { Badge, DataTable, Modal, PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function Companies() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [show, setShow] = useState(false);
  const [toast, setToast] = useState(null);
  const [f, setF] = useState({ name: '', slug: '', subscription_plan: 'starter' });

  const load = () => { setLoading(true); api.get('/tenants').then(r => setData(r.data)).finally(() => setLoading(false)); };
  useEffect(load, []);

  const create = async () => {
    if (!f.name || !f.slug) return;
    try { await api.post('/tenants', f); setShow(false); setF({ name: '', slug: '', subscription_plan: 'starter' }); setToast({ message: 'Company created', type: 'success' }); load(); }
    catch (e) { setToast({ message: e.response?.data?.error || 'Failed', type: 'error' }); }
  };

  const toggle = async (id, active) => {
    await api.patch('/tenants/' + id, { is_active: !active });
    setToast({ message: active ? 'Deactivated' : 'Activated', type: 'success' }); load();
  };

  return (
    <div className="animate-up">
      <PageHeader title="Companies" subtitle={`${data.length} registered`} actions={<button className="btn-primary" onClick={() => setShow(true)}>+ New Company</button>} />
      <DataTable loading={loading} columns={[
        { key: 'name', label: 'Company', render: r => <div><p className="font-semibold">{r.name}</p><p className="text-[11px] text-gray-400 font-mono">{r.slug}</p></div> },
        { key: 'subscription_plan', label: 'Plan', render: r => <Badge status={r.subscription_plan} /> },
        { key: 'is_active', label: 'Status', render: r => <Badge status={r.is_active ? 'active' : 'inactive'} /> },
        { key: 'created_at', label: 'Created', render: r => <span className="text-[12px] text-gray-400">{new Date(r.created_at).toLocaleDateString()}</span> },
        { key: '_', label: '', render: r => <button className={`${r.is_active ? 'btn-danger' : 'btn-primary'} btn-sm`} onClick={() => toggle(r.id, r.is_active)}>{r.is_active ? 'Deactivate' : 'Activate'}</button> },
      ]} data={data} />
      <Modal open={show} onClose={() => setShow(false)} title="Create Company">
        <div className="space-y-4">
          <div><label className="label">Company Name</label><input className="input-field" value={f.name} onChange={e => setF({ ...f, name: e.target.value })} placeholder="Acme Corp" /></div>
          <div><label className="label">URL Slug</label><input className="input-field" value={f.slug} onChange={e => setF({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') })} placeholder="acme" /></div>
          <div><label className="label">Plan</label><select className="input-field" value={f.subscription_plan} onChange={e => setF({ ...f, subscription_plan: e.target.value })}><option value="free">Free</option><option value="starter">Starter</option><option value="pro">Pro</option><option value="enterprise">Enterprise</option></select></div>
          <button className="btn-primary w-full" onClick={create}>Create</button>
        </div>
      </Modal>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
