import { useState, useEffect } from 'react';
import { PageHeader, Toast } from '../../components/ui';
import api from '../../utils/api';

export default function CompanySettings() {
  const [s, setS] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    api.get('/settings').then(r => setS(r.data)).catch(() => setS({})).finally(() => setLoading(false));
  }, []);

  const save = async () => {
    try { await api.put('/settings', s); setToast({ message: 'Settings saved', type: 'success' }); }
    catch { setToast({ message: 'Failed to save', type: 'error' }); }
  };

  if (loading || !s) return <div className="animate-pulse"><div className="skeleton h-8 w-48 mb-6" /><div className="skeleton h-60 w-full" /></div>;

  return (
    <div className="animate-up">
      <PageHeader title="Company Settings" subtitle="Configure payroll rules, attendance, and system preferences" actions={<button className="btn-primary" onClick={save}>Save Settings</button>} />

      <div className="grid lg:grid-cols-2 gap-6">
        <div className="card p-5 space-y-5">
          <h3 className="text-[13px] font-bold text-gray-800">Attendance Settings</h3>

          <label className="flex items-center justify-between p-3 bg-gray-50 rounded-lg cursor-pointer">
            <div>
              <p className="text-[13px] font-semibold text-gray-800">Auto-Attendance on Login</p>
              <p className="text-[11px] text-gray-400 mt-0.5">Mark employees present automatically when they log in</p>
            </div>
            <button onClick={() => setS({ ...s, auto_attendance_on_login: !s.auto_attendance_on_login })}
              className={`relative w-11 h-6 rounded-full transition-colors ${s.auto_attendance_on_login ? 'bg-emerald-500' : 'bg-gray-200'}`}>
              <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-all ${s.auto_attendance_on_login ? 'left-[22px]' : 'left-1'}`} />
            </button>
          </label>

          <div>
            <label className="label">Working Days Per Month</label>
            <input className="input-field w-32" type="number" value={s.working_days_per_month || 26} onChange={e => setS({ ...s, working_days_per_month: +e.target.value })} />
          </div>

          <div>
            <label className="label">Hours Per Day</label>
            <input className="input-field w-32" type="number" value={s.hours_per_day || 8} onChange={e => setS({ ...s, hours_per_day: +e.target.value })} />
          </div>
        </div>

        <div className="card p-5 space-y-5">
          <h3 className="text-[13px] font-bold text-gray-800">Payroll Settings</h3>

          <div>
            <label className="label">Late Penalty Amount (per incident)</label>
            <input className="input-field w-40" type="number" value={s.late_penalty_amount || 0} onChange={e => setS({ ...s, late_penalty_amount: +e.target.value })} />
            <p className="text-[11px] text-gray-400 mt-1">Deducted for each late arrival. Set to 0 to disable.</p>
          </div>

          <div>
            <label className="label">Overtime Multiplier</label>
            <input className="input-field w-32" type="number" step="0.5" value={s.ot_multiplier || 2.0} onChange={e => setS({ ...s, ot_multiplier: +e.target.value })} />
            <p className="text-[11px] text-gray-400 mt-1">OT Pay = (Basic / {s.working_days_per_month || 26} / {s.hours_per_day || 8}) x {s.ot_multiplier || 2} x OT Hours</p>
          </div>

          <div>
            <label className="label">Currency Symbol</label>
            <input className="input-field w-32" value={s.currency_symbol || 'Rs'} onChange={e => setS({ ...s, currency_symbol: e.target.value })} />
          </div>

          <div>
            <label className="label">Date Format</label>
            <select className="input-field w-44" value={s.date_format || 'DD/MM/YYYY'} onChange={e => setS({ ...s, date_format: e.target.value })}>
              <option value="DD/MM/YYYY">DD/MM/YYYY</option>
              <option value="MM/DD/YYYY">MM/DD/YYYY</option>
              <option value="YYYY-MM-DD">YYYY-MM-DD</option>
            </select>
          </div>
        </div>
      </div>

      <Toast message={toast?.message} type={toast?.type} onClose={() => setToast(null)} />
    </div>
  );
}
