import { useState, useEffect } from 'react';
import { Badge, DataTable, PageHeader } from '../../components/ui';
import api from '../../utils/api';

export default function AuditLog() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('');

  useEffect(() => {
    setLoading(true);
    api.get('/audit' + (filter ? '?entity_type=' + filter : ''))
      .then(r => setData(r.data || []))
      .catch(() => setData([]))
      .finally(() => setLoading(false));
  }, [filter]);

  const actions = { create: 'text-emerald-600', update: 'text-blue-600', delete: 'text-red-600', login: 'text-violet-600', export: 'text-amber-600' };

  return (
    <div className="animate-up">
      <PageHeader title="Audit Log" subtitle="Track all system activities" actions={
        <select className="input-field w-44" value={filter} onChange={e => setFilter(e.target.value)}>
          <option value="">All Activities</option>
          {['employee', 'department', 'payroll', 'leave', 'attendance', 'user', 'branding'].map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
        </select>
      } />

      <DataTable loading={loading} empty="No audit entries yet" columns={[
        { key: 'created_at', label: 'When', render: r => <span className="text-[12px] text-gray-400">{new Date(r.created_at).toLocaleString()}</span> },
        { key: 'user_email', label: 'User', render: r => <span className="text-[12px] font-medium">{r.user_email || '—'}</span> },
        { key: 'action', label: 'Action', render: r => <span className={`text-[12px] font-bold uppercase ${actions[r.action] || 'text-gray-500'}`}>{r.action}</span> },
        { key: 'entity_type', label: 'Entity', render: r => <span className="text-[12px] capitalize">{r.entity_type || '—'}</span> },
        { key: 'description', label: 'Details', render: r => <span className="text-[12px] text-gray-600 truncate block max-w-[300px]">{r.description || '—'}</span> },
        { key: 'ip_address', label: 'IP', render: r => <span className="font-mono text-[11px] text-gray-400">{r.ip_address || '—'}</span> },
      ]} data={data} />
    </div>
  );
}
