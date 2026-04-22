import { useState, useEffect } from 'react';
import { PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

const MODS = [
  { key: 'employees', label: 'Employees', desc: 'Employee records & profiles' },
  { key: 'attendance', label: 'Attendance', desc: 'Daily attendance tracking' },
  { key: 'shifts', label: 'Shifts', desc: 'Shift scheduling' },
  { key: 'payroll', label: 'Payroll', desc: 'Salary processing' },
  { key: 'leave', label: 'Leave', desc: 'Leave management' },
  { key: 'overtime', label: 'Overtime', desc: 'OT tracking' },
  { key: 'reports', label: 'Reports', desc: 'Analytics & reports' },
  { key: 'notifications', label: 'Notifications', desc: 'Alerts' },
];

export default function ModuleConfig() {
  const [tenants, setTenants] = useState([]);
  const [map, setMap] = useState({});
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/tenants').then(async r => {
      setTenants(r.data);
      const m = {};
      for (const t of r.data) {
        try { const { data } = await api.get('/tenants/' + t.id + '/modules'); m[t.id] = {}; data.forEach(x => { m[t.id][x.key] = x.is_enabled; }); } catch {}
      }
      setMap(m);
    });
  }, []);

  const toggle = async (tid, key) => {
    const v = !(map[tid]?.[key]);
    setMap(p => ({ ...p, [tid]: { ...p[tid], [key]: v } }));
    await api.put('/tenants/' + tid + '/modules', { modules: { [key]: v } });
    setToast({ message: `${key} ${v ? 'enabled' : 'disabled'}`, type: 'success' });
  };

  return (
    <div className="animate-up">
      <PageHeader title="Module Configuration" subtitle="Toggle features per company" />
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead><tr className="border-b border-gray-100 bg-gray-50/50">
              <th className="text-left px-5 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 w-52">Module</th>
              {tenants.map(t => <th key={t.id} className="text-center px-4 py-3 text-[11px] font-bold uppercase tracking-wider text-gray-400 min-w-[100px]">{t.name}</th>)}
            </tr></thead>
            <tbody>{MODS.map(m => (
              <tr key={m.key} className="border-b border-gray-50 hover:bg-gray-50/30">
                <td className="px-5 py-3.5"><p className="font-semibold text-[13px] text-gray-800">{m.label}</p><p className="text-[11px] text-gray-400">{m.desc}</p></td>
                {tenants.map(t => (
                  <td key={t.id} className="text-center px-4 py-3.5">
                    <button onClick={() => toggle(t.id, m.key)} className={`relative w-10 h-[22px] rounded-full transition-colors ${map[t.id]?.[m.key] ? 'bg-emerald-500' : 'bg-gray-200'}`}>
                      <span className={`absolute top-[3px] w-4 h-4 bg-white rounded-full shadow transition-all ${map[t.id]?.[m.key] ? 'left-[22px]' : 'left-[3px]'}`} />
                    </button>
                  </td>
                ))}
              </tr>
            ))}</tbody>
          </table>
        </div>
      </div>
      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
